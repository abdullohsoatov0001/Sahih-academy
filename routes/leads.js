const express = require('express');
const db = require('../database/db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', (req, res) => {
  const { full_name, phone, email, course_interest, message, trial_requested } = req.body;
  if (!full_name || !phone) return res.status(400).json({ error: 'Name and phone required' });
  const r = db.prepare(`
    INSERT INTO leads (full_name,phone,email,course_interest,message,trial_requested) VALUES (?,?,?,?,?,?)
  `).run(full_name, phone, email||null, course_interest||null, message||null, trial_requested?1:0);
  res.status(201).json({ id: r.lastInsertRowid, message: 'Application submitted successfully!' });
});

router.get('/', authenticate, requireRole('admin'), (req, res) => {
  const { status } = req.query;
  let query = `SELECT * FROM leads WHERE 1=1`;
  const params = [];
  if (status) { query += ` AND status=?`; params.push(status); }
  query += ` ORDER BY created_at DESC`;
  res.json(db.prepare(query).all(...params));
});

router.put('/:id', authenticate, requireRole('admin'), (req, res) => {
  const { status } = req.body;
  db.prepare(`UPDATE leads SET status=? WHERE id=?`).run(status, req.params.id);
  res.json({ success: true });
});

module.exports = router;
