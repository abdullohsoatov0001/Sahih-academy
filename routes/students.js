const express = require('express');
const db = require('../database/db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', (req, res) => {
  const { search = '', status = '' } = req.query;
  let query = `SELECT s.*,
    COUNT(DISTINCT e.id) as course_count,
    MAX(e.created_at) as last_enrollment
    FROM students s
    LEFT JOIN enrollments e ON e.student_id = s.id AND e.status='active'
    WHERE 1=1`;
  const params = [];
  if (search) { query += ` AND (s.full_name LIKE ? OR s.phone LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
  if (status) { query += ` AND s.status=?`; params.push(status); }
  query += ` GROUP BY s.id ORDER BY s.created_at DESC`;
  res.json(db.prepare(query).all(...params));
});

router.get('/:id', (req, res) => {
  const student = db.prepare(`SELECT * FROM students WHERE id=?`).get(req.params.id);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  const enrollments = db.prepare(`
    SELECT e.*, c.name as course_name, c.subject, c.schedule, c.price_monthly,
    u.name as teacher_name
    FROM enrollments e
    JOIN courses c ON c.id=e.course_id
    LEFT JOIN users u ON u.id=c.teacher_id
    WHERE e.student_id=? ORDER BY e.created_at DESC
  `).all(req.params.id);
  const payments = db.prepare(`
    SELECT p.*, c.name as course_name FROM payments p
    JOIN courses c ON c.id=p.course_id
    WHERE p.student_id=? ORDER BY p.month DESC LIMIT 12
  `).all(req.params.id);
  res.json({ ...student, enrollments, payments });
});

router.post('/', requireRole('admin','teacher'), (req, res) => {
  const { full_name, phone, email, parent_name, parent_phone, date_of_birth, address } = req.body;
  if (!full_name || !phone) return res.status(400).json({ error: 'Name and phone required' });
  const r = db.prepare(`
    INSERT INTO students (full_name,phone,email,parent_name,parent_phone,date_of_birth,address) VALUES (?,?,?,?,?,?,?)
  `).run(full_name, phone, email||null, parent_name||null, parent_phone||null, date_of_birth||null, address||null);
  res.status(201).json({ id: r.lastInsertRowid, full_name, phone });
});

router.put('/:id', requireRole('admin','teacher'), (req, res) => {
  const { full_name, phone, email, parent_name, parent_phone, date_of_birth, address, status } = req.body;
  db.prepare(`
    UPDATE students SET full_name=?,phone=?,email=?,parent_name=?,parent_phone=?,date_of_birth=?,address=?,status=? WHERE id=?
  `).run(full_name, phone, email||null, parent_name||null, parent_phone||null, date_of_birth||null, address||null, status||'active', req.params.id);
  res.json({ success: true });
});

router.delete('/:id', requireRole('admin'), (req, res) => {
  db.prepare(`UPDATE students SET status='inactive' WHERE id=?`).run(req.params.id);
  res.json({ success: true });
});

router.post('/:id/enroll', requireRole('admin','teacher'), (req, res) => {
  const { course_id, start_date } = req.body;
  if (!course_id) return res.status(400).json({ error: 'course_id required' });
  try {
    const r = db.prepare(`
      INSERT INTO enrollments (student_id,course_id,start_date) VALUES (?,?,?)
    `).run(req.params.id, course_id, start_date || new Date().toISOString().split('T')[0]);
    res.status(201).json({ id: r.lastInsertRowid });
  } catch {
    res.status(409).json({ error: 'Already enrolled in this course' });
  }
});

router.get('/:id/attendance', (req, res) => {
  const { month } = req.query;
  let query = `SELECT a.*, c.name as course_name FROM attendance a
    JOIN courses c ON c.id=a.course_id
    WHERE a.student_id=?`;
  const params = [req.params.id];
  if (month) { query += ` AND a.date LIKE ?`; params.push(`${month}%`); }
  query += ` ORDER BY a.date DESC`;
  res.json(db.prepare(query).all(...params));
});

module.exports = router;
