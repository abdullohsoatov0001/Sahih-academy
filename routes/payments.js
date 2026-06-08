const express = require('express');
const db = require('../database/db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', requireRole('admin'), (req, res) => {
  const { month, status } = req.query;
  let query = `SELECT p.*, s.full_name, s.phone, c.name as course_name FROM payments p
    JOIN students s ON s.id=p.student_id
    JOIN courses c ON c.id=p.course_id WHERE 1=1`;
  const params = [];
  if (month) { query += ` AND p.month=?`; params.push(month); }
  if (status) { query += ` AND p.status=?`; params.push(status); }
  query += ` ORDER BY p.created_at DESC`;
  res.json(db.prepare(query).all(...params));
});

router.get('/student/:studentId', (req, res) => {
  const payments = db.prepare(`
    SELECT p.*, c.name as course_name FROM payments p
    JOIN courses c ON c.id=p.course_id
    WHERE p.student_id=? ORDER BY p.month DESC
  `).all(req.params.studentId);
  res.json(payments);
});

router.post('/', requireRole('admin'), (req, res) => {
  const { student_id, course_id, amount, month, status, notes } = req.body;
  if (!student_id || !course_id || !amount || !month) return res.status(400).json({ error: 'All fields required' });
  const r = db.prepare(`
    INSERT INTO payments (student_id,course_id,amount,month,status,paid_at,notes) VALUES (?,?,?,?,?,?,?)
  `).run(student_id, course_id, amount, month, status||'paid', status==='paid'?new Date().toISOString():null, notes||null);
  res.status(201).json({ id: r.lastInsertRowid });
});

router.put('/:id', requireRole('admin'), (req, res) => {
  const { status, notes } = req.body;
  db.prepare(`UPDATE payments SET status=?,notes=?,paid_at=? WHERE id=?`)
    .run(status, notes||null, status==='paid'?new Date().toISOString():null, req.params.id);
  res.json({ success: true });
});

module.exports = router;
