const express = require('express');
const db = require('../database/db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/course/:courseId', (req, res) => {
  const { date } = req.query;
  let query = `SELECT a.*, s.full_name, s.phone FROM attendance a
    JOIN students s ON s.id=a.student_id WHERE a.course_id=?`;
  const params = [req.params.courseId];
  if (date) { query += ` AND a.date=?`; params.push(date); }
  query += ` ORDER BY s.full_name`;
  res.json(db.prepare(query).all(...params));
});

router.get('/course/:courseId/dates', (req, res) => {
  const { month } = req.query;
  let query = `SELECT DISTINCT date FROM attendance WHERE course_id=?`;
  const params = [req.params.courseId];
  if (month) { query += ` AND date LIKE ?`; params.push(`${month}%`); }
  query += ` ORDER BY date DESC`;
  res.json(db.prepare(query).all(...params));
});

router.post('/', requireRole('admin','teacher'), (req, res) => {
  const { records } = req.body;
  if (!Array.isArray(records) || !records.length) return res.status(400).json({ error: 'records array required' });
  const insert = db.prepare(`
    INSERT OR REPLACE INTO attendance (student_id,course_id,date,status,notes) VALUES (?,?,?,?,?)
  `);
  const insertMany = db.transaction((rows) => rows.forEach(r => insert.run(r.student_id, r.course_id, r.date, r.status, r.notes||null)));
  insertMany(records);
  res.json({ success: true, count: records.length });
});

router.get('/summary/:courseId', (req, res) => {
  const { month } = req.query;
  let query = `SELECT s.id, s.full_name,
    COUNT(CASE WHEN a.status='present' THEN 1 END) as present_count,
    COUNT(CASE WHEN a.status='absent' THEN 1 END) as absent_count,
    COUNT(CASE WHEN a.status='late' THEN 1 END) as late_count,
    COUNT(a.id) as total_lessons
    FROM students s
    JOIN enrollments e ON e.student_id=s.id AND e.course_id=?
    LEFT JOIN attendance a ON a.student_id=s.id AND a.course_id=?`;
  const params = [req.params.courseId, req.params.courseId];
  if (month) { query += ` AND a.date LIKE ?`; params.push(`${month}%`); }
  query += ` GROUP BY s.id ORDER BY s.full_name`;
  res.json(db.prepare(query).all(...params));
});

module.exports = router;
