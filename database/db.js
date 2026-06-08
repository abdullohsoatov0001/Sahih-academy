const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'sahih.db');

let _db = null;
let _initialized = false;

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL,
    phone TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT,
    teacher_id INTEGER REFERENCES users(id),
    schedule TEXT,
    level TEXT DEFAULT 'beginner',
    duration_months INTEGER DEFAULT 3,
    price_monthly INTEGER NOT NULL,
    max_students INTEGER DEFAULT 15,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    parent_name TEXT,
    parent_phone TEXT,
    date_of_birth TEXT,
    address TEXT,
    status TEXT DEFAULT 'active',
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL REFERENCES students(id),
    course_id INTEGER NOT NULL REFERENCES courses(id),
    start_date TEXT NOT NULL,
    end_date TEXT,
    status TEXT DEFAULT 'active',
    created_at TEXT DEFAULT (datetime('now')),
    UNIQUE(student_id, course_id)
  );
  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL REFERENCES students(id),
    course_id INTEGER NOT NULL REFERENCES courses(id),
    date TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    UNIQUE(student_id, course_id, date)
  );
  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL REFERENCES students(id),
    course_id INTEGER NOT NULL REFERENCES courses(id),
    amount INTEGER NOT NULL,
    month TEXT NOT NULL,
    status TEXT DEFAULT 'paid',
    paid_at TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    course_interest TEXT,
    message TEXT,
    trial_requested INTEGER DEFAULT 0,
    status TEXT DEFAULT 'new',
    created_at TEXT DEFAULT (datetime('now'))
  );
`;

function saveDb() {
  if (_db) {
    const data = _db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }
}

// Save every 30 seconds automatically
setInterval(saveDb, 30000);
process.on('exit', saveDb);
process.on('SIGINT', () => { saveDb(); process.exit(); });

async function getDb() {
  if (_db && _initialized) return _db;
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    _db = new SQL.Database(fileBuffer);
  } else {
    _db = new SQL.Database();
  }
  _db.run('PRAGMA foreign_keys = ON;');
  _db.run(SCHEMA);
  saveDb();
  _initialized = true;
  return _db;
}

// Wrap sql.js into a better-sqlite3-compatible synchronous API
// We initialize eagerly at startup
let dbReady = null;

function ensureDb() {
  if (!dbReady) throw new Error('Database not initialized. Call initDb() first.');
  return dbReady;
}

function sqlGet(sql, params = []) {
  const db = ensureDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const result = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return result;
}

function sqlAll(sql, params = []) {
  const db = ensureDb();
  const results = [];
  const stmt = db.prepare(sql);
  stmt.bind(params);
  while (stmt.step()) results.push(stmt.getAsObject());
  stmt.free();
  return results;
}

function sqlRun(sql, params = []) {
  const db = ensureDb();
  db.run(sql, params);
  const lastId = sqlGet('SELECT last_insert_rowid() as id');
  const changes = sqlGet('SELECT changes() as n');
  saveDb();
  return { lastInsertRowid: lastId ? lastId.id : null, changes: changes ? changes.n : 0 };
}

// prepare() returns an object with .get(), .all(), .run()
function prepare(sql) {
  return {
    get: (...args) => {
      const params = args.flat();
      return sqlGet(sql, params);
    },
    all: (...args) => {
      const params = args.flat();
      return sqlAll(sql, params);
    },
    run: (...args) => {
      const params = args.flat();
      return sqlRun(sql, params);
    },
  };
}

function exec(sql) {
  const db = ensureDb();
  db.run(sql);
  saveDb();
}

async function initDb() {
  dbReady = await getDb();
  return { prepare, exec, run: sqlRun };
}

module.exports = { initDb, prepare, exec, run: sqlRun };
