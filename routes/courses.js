const express = require('express');
const db = require('../database/db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', (req, res) => {
  const courses = db.prepare(`
    SELECT c.*, u.name as teacher_name,
    COUNT(DISTINCT e.id) as enrolled_count
    FROM courses c
    LEFT JOIN users u ON u.id=c.teacher_id
    LEFT JOIN enrollments e ON e.course_id=c.id AND e.status='active'
    WHERE c.is_active=1
    GROUP BY c.id ORDER BY c.subject, c.name
  `).all();
  res.json(courses);
});

router.get('/:id', (req, res) => {
  const course = db.prepare(`
    SELECT c.*, u.name as teacher_name FROM courses c
    LEFT JOIN users u ON u.id=c.teacher_id WHERE c.id=?
  `).get(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const students = db.prepare(`
    SELECT s.*, e.start_date, e.status as enrollment_status FROM students s
    JOIN enrollments e ON e.student_id=s.id
    WHERE e.course_id=? AND e.status='active' ORDER BY s.full_name
  `).all(req.params.id);
  res.json({ ...course, students });
});

router.post('/', requireRole('admin'), (req, res) => {
  const { name, subject, description, teacher_id, schedule, level, duration_months, price_monthly, max_students } = req.body;
  if (!name || !subject || !price_monthly) return res.status(400).json({ error: 'name, subject, price_monthly required' });
  const r = db.prepare(`
    INSERT INTO courses (name,subject,description,teacher_id,schedule,level,duration_months,price_monthly,max_students) VALUES (?,?,?,?,?,?,?,?,?)
  `).run(name, subject, description||null, teacher_id||null, schedule||null, level||'beginner', duration_months||3, price_monthly, max_students||15);
  res.status(201).json({ id: r.lastInsertRowid });
});

router.put('/:id', requireRole('admin'), (req, res) => {
  const { name, subject, description, teacher_id, schedule, level, duration_months, price_monthly, max_students } = req.body;
  db.prepare(`
    UPDATE courses SET name=?,subject=?,description=?,teacher_id=?,schedule=?,level=?,duration_months=?,price_monthly=?,max_students=? WHERE id=?
  `).run(name, subject, description||null, teacher_id||null, schedule||null, level||'beginner', duration_months||3, price_monthly, max_students||15, req.params.id);
  res.json({ success: true });
});

router.delete('/:id', requireRole('admin'), (req, res) => {
  db.prepare(`UPDATE courses SET is_active=0 WHERE id=?`).run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
