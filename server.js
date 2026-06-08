require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./database/db');

async function start() {
  await initDb();
  console.log('Database ready.');

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/students', require('./routes/students'));
  app.use('/api/courses', require('./routes/courses'));
  app.use('/api/attendance', require('./routes/attendance'));
  app.use('/api/payments', require('./routes/payments'));
  app.use('/api/leads', require('./routes/leads'));
  app.use('/api/analytics', require('./routes/analytics'));

  app.get('*', (req, res) => {
    const filePath = path.join(__dirname, 'public', req.path === '/' ? 'index.html' : req.path);
    res.sendFile(filePath, err => {
      if (err) res.sendFile(path.join(__dirname, 'public', 'index.html'));
    });
  });

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`\nSAHIH Academy running → http://localhost:${PORT}`);
    console.log(`Admin panel         → http://localhost:${PORT}/admin/dashboard.html`);
    console.log(`\nAdmin: admin@sahih.uz / admin123`);
  });
}

start().catch(err => { console.error('Startup error:', err); process.exit(1); });
