const express = require('express');
const db = require('../database/db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, requireRole('admin'));

router.get('/overview', (req, res) => {
  const thisMonth = new Date().toISOString().slice(0, 7);
  const lastMonth = new Date(new Date().setMonth(new Date().getMonth()-1)).toISOString().slice(0,7);

  const totalStudents = db.prepare(`SELECT COUNT(*) as count FROM students WHERE status='active'`).get();
  const newThisMonth = db.prepare(`SELECT COUNT(*) as count FROM students WHERE created_at LIKE ?`).get(`${thisMonth}%`);
  const revenueThisMonth = db.prepare(`SELECT COALESCE(SUM(amount),0) as total FROM payments WHERE month=? AND status='paid'`).get(thisMonth);
  const revenueLastMonth = db.prepare(`SELECT COALESCE(SUM(amount),0) as total FROM payments WHERE month=? AND status='paid'`).get(lastMonth);

  const totalLessons = db.prepare(`SELECT COUNT(*) as count FROM attendance WHERE date LIKE ?`).get(`${thisMonth}%`);
  const presentLessons = db.prepare(`SELECT COUNT(*) as count FROM attendance WHERE date LIKE ? AND status='present'`).get(`${thisMonth}%`);
  const attendanceRate = totalLessons.count > 0 ? Math.round((presentLessons.count / totalLessons.count) * 100) : 0;

  const pendingPayments = db.prepare(`SELECT COUNT(*) as count FROM payments WHERE status='pending'`).get();
  const newLeads = db.prepare(`SELECT COUNT(*) as count FROM leads WHERE status='new'`).get();

  res.json({
    totalStudents: totalStudents.count,
    newThisMonth: newThisMonth.count,
    revenueThisMonth: revenueThisMonth.total,
    revenueLastMonth: revenueLastMonth.total,
    attendanceRate,
    pendingPayments: pendingPayments.count,
    newLeads: newLeads.count,
  });
});

router.get('/student-growth', (req, res) => {
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push(d.toISOString().slice(0, 7));
  }
  const data = months.map(m => {
    const row = db.prepare(`SELECT COUNT(*) as count FROM students WHERE created_at <= ? || '-31'`).get(m);
    const label = new Date(m + '-01').toLocaleString('uz', { month: 'short', year: '2-digit' });
    return { month: m, label, count: row.count };
  });
  res.json(data);
});

router.get('/revenue', (req, res) => {
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push(d.toISOString().slice(0, 7));
  }
  const data = months.map(m => {
    const row = db.prepare(`SELECT COALESCE(SUM(amount),0) as total FROM payments WHERE month=? AND status='paid'`).get(m);
    const label = new Date(m + '-01').toLocaleString('ru', { month: 'short' });
    return { month: m, label, total: row.total };
  });
  res.json(data);
});

router.get('/course-popularity', (req, res) => {
  const data = db.prepare(`
    SELECT c.name, c.subject, COUNT(e.id) as enrolled
    FROM courses c
    LEFT JOIN enrollments e ON e.course_id=c.id AND e.status='active'
    WHERE c.is_active=1
    GROUP BY c.id ORDER BY enrolled DESC
  `).all();
  res.json(data);
});

router.get('/subject-distribution', (req, res) => {
  const data = db.prepare(`
    SELECT c.subject, COUNT(e.id) as enrolled
    FROM courses c
    LEFT JOIN enrollments e ON e.course_id=c.id AND e.status='active'
    WHERE c.is_active=1
    GROUP BY c.subject
  `).all();
  res.json(data);
});

router.get('/attendance-overview', (req, res) => {
  const thisMonth = new Date().toISOString().slice(0, 7);
  const data = db.prepare(`
    SELECT c.name, c.subject,
    COUNT(CASE WHEN a.status='present' THEN 1 END) as present,
    COUNT(CASE WHEN a.status='absent' THEN 1 END) as absent,
    COUNT(CASE WHEN a.status='late' THEN 1 END) as late,
    COUNT(a.id) as total
    FROM courses c
    LEFT JOIN attendance a ON a.course_id=c.id AND a.date LIKE ?
    WHERE c.is_active=1
    GROUP BY c.id
  `).all(`${thisMonth}%`);
  res.json(data);
});

module.exports = router;
