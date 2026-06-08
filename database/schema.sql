-- ============================================================
-- SAHIH Academy — PostgreSQL / Supabase Schema
-- Version 2.0 | 2024
-- ============================================================

-- ── EXTENSIONS ────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- for full-text search

-- ── ENUMS ─────────────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('admin','manager','teacher','parent','student');
CREATE TYPE subject_type AS ENUM ('english','russian','arabic','mathematics');
CREATE TYPE lead_status AS ENUM ('new','contacted','trial_scheduled','trial_done','enrolled','rejected');
CREATE TYPE student_status AS ENUM ('active','inactive','graduated','suspended');
CREATE TYPE payment_status AS ENUM ('paid','pending','overdue');
CREATE TYPE attendance_status AS ENUM ('present','absent','late','excused');
CREATE TYPE grade_type AS ENUM ('test','exam','homework','quiz','project');
CREATE TYPE level_type AS ENUM ('beginner','intermediate','advanced');
CREATE TYPE notification_type AS ENUM ('attendance','payment','homework','news','trial');

-- ── USERS ─────────────────────────────────────────────────
CREATE TABLE users (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role          user_role NOT NULL,
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE profiles (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  full_name     TEXT NOT NULL,
  phone         TEXT,
  avatar_url    TEXT,
  address       TEXT,
  date_of_birth DATE,
  telegram_id   BIGINT,
  telegram_chat_id BIGINT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── TEACHERS ──────────────────────────────────────────────
CREATE TABLE teachers (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  subjects      subject_type[] NOT NULL,
  bio           TEXT,
  experience_years SMALLINT DEFAULT 0,
  rating        DECIMAL(2,1) DEFAULT 5.0,
  is_active     BOOLEAN DEFAULT TRUE
);

-- ── COURSES ───────────────────────────────────────────────
CREATE TABLE courses (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name            TEXT NOT NULL,
  subject         subject_type NOT NULL,
  description     TEXT,
  teacher_id      UUID REFERENCES teachers(id),
  schedule        TEXT,
  level           level_type DEFAULT 'beginner',
  duration_months SMALLINT DEFAULT 3,
  price_monthly   INTEGER NOT NULL,
  max_students    SMALLINT DEFAULT 15,
  room            TEXT,
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── STUDENTS ──────────────────────────────────────────────
CREATE TABLE students (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
  full_name       TEXT NOT NULL,
  phone           TEXT NOT NULL,
  email           TEXT,
  parent_name     TEXT,
  parent_phone    TEXT,
  parent_user_id  UUID REFERENCES users(id) ON DELETE SET NULL,
  date_of_birth   DATE,
  address         TEXT,
  status          student_status DEFAULT 'active',
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_students_phone ON students(phone);
CREATE INDEX idx_students_status ON students(status);

-- ── ENROLLMENTS ───────────────────────────────────────────
CREATE TABLE enrollments (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id   UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  start_date  DATE NOT NULL,
  end_date    DATE,
  status      TEXT DEFAULT 'active' CHECK (status IN ('active','completed','dropped')),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, course_id)
);

-- ── ATTENDANCE ────────────────────────────────────────────
CREATE TABLE attendance (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id   UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  status      attendance_status NOT NULL,
  notes       TEXT,
  marked_by   UUID REFERENCES users(id),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, course_id, date)
);

CREATE INDEX idx_attendance_course_date ON attendance(course_id, date);
CREATE INDEX idx_attendance_student ON attendance(student_id);

-- ── GRADES ────────────────────────────────────────────────
CREATE TABLE grades (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id   UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  type        grade_type NOT NULL,
  score       SMALLINT NOT NULL,
  max_score   SMALLINT NOT NULL DEFAULT 100,
  date        DATE NOT NULL,
  comment     TEXT,
  added_by    UUID REFERENCES users(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── HOMEWORK ──────────────────────────────────────────────
CREATE TABLE homework (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  course_id   UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  due_date    DATE NOT NULL,
  file_url    TEXT,
  created_by  UUID REFERENCES users(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE homework_submissions (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  homework_id UUID NOT NULL REFERENCES homework(id) ON DELETE CASCADE,
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  file_url    TEXT,
  comment     TEXT,
  score       SMALLINT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(homework_id, student_id)
);

-- ── PAYMENTS ──────────────────────────────────────────────
CREATE TABLE payments (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id   UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  amount      INTEGER NOT NULL,
  month       CHAR(7) NOT NULL, -- YYYY-MM
  status      payment_status DEFAULT 'pending',
  paid_at     TIMESTAMPTZ,
  notes       TEXT,
  recorded_by UUID REFERENCES users(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_student ON payments(student_id);
CREATE INDEX idx_payments_month ON payments(month);
CREATE INDEX idx_payments_status ON payments(status);

-- ── LEADS (CRM) ───────────────────────────────────────────
CREATE TABLE leads (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  full_name       TEXT NOT NULL,
  phone           TEXT NOT NULL,
  email           TEXT,
  course_interest subject_type,
  message         TEXT,
  trial_requested BOOLEAN DEFAULT FALSE,
  status          lead_status DEFAULT 'new',
  assigned_to     UUID REFERENCES users(id),
  notes           TEXT,
  source          TEXT DEFAULT 'website', -- website, social, referral, walk-in
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE lead_interactions (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  lead_id     UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES users(id),
  type        TEXT NOT NULL, -- call, sms, whatsapp, email, meeting
  note        TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_created ON leads(created_at DESC);

-- ── NOTIFICATIONS ─────────────────────────────────────────
CREATE TABLE notifications (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  type        notification_type NOT NULL,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  is_read     BOOLEAN DEFAULT FALSE,
  metadata    JSONB DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE telegram_messages (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  telegram_chat_id BIGINT NOT NULL,
  message         TEXT NOT NULL,
  type            notification_type NOT NULL,
  status          TEXT DEFAULT 'pending', -- pending, sent, failed
  sent_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── AI CHAT LOGS ──────────────────────────────────────────
CREATE TABLE chat_logs (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id  TEXT NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('user','bot')),
  message     TEXT NOT NULL,
  lead_id     UUID REFERENCES leads(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── SETTINGS ──────────────────────────────────────────────
CREATE TABLE settings (
  key         TEXT PRIMARY KEY,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO settings (key, value) VALUES
  ('academy_name',    '"SAHIH Academy"'),
  ('telegram_bot',    '{"enabled": false, "notifications": {"attendance": true, "payment": true, "homework": true}}'),
  ('working_hours',   '{"weekday": "08:00-20:00", "saturday": "08:00-20:00", "sunday": "09:00-15:00"}');

-- ── FUNCTIONS & TRIGGERS ──────────────────────────────────

-- Auto update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER students_updated_at BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER leads_updated_at BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Calculate attendance rate for a student/course
CREATE OR REPLACE FUNCTION attendance_rate(p_student UUID, p_course UUID, p_month CHAR(7))
RETURNS DECIMAL AS $$
DECLARE
  total_count INT;
  present_count INT;
BEGIN
  SELECT COUNT(*), COUNT(CASE WHEN status IN ('present','late') THEN 1 END)
  INTO total_count, present_count
  FROM attendance
  WHERE student_id = p_student AND course_id = p_course
    AND TO_CHAR(date, 'YYYY-MM') = p_month;

  IF total_count = 0 THEN RETURN 0; END IF;
  RETURN ROUND((present_count::DECIMAL / total_count) * 100, 1);
END;
$$ LANGUAGE plpgsql;

-- ── ROW LEVEL SECURITY (Supabase) ─────────────────────────
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- Admin can do everything
CREATE POLICY admin_all ON students TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin','manager'))
  );

-- Teachers see their courses' students
CREATE POLICY teacher_students ON students TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM enrollments e
      JOIN courses c ON c.id = e.course_id
      JOIN teachers t ON t.id = c.teacher_id
      WHERE e.student_id = students.id AND t.user_id = auth.uid()
    )
  );

-- Parents see only their child
CREATE POLICY parent_own_child ON students TO authenticated
  USING (parent_user_id = auth.uid());

-- ── SEED DATA (demo) ──────────────────────────────────────
-- INSERT INTO users (email, password_hash, role) VALUES
--   ('admin@sahih.uz', '$2b$10$...', 'admin'),
--   ('murod@sahih.uz', '$2b$10$...', 'teacher');
-- (Run seed.js script for full demo data)

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================
CREATE INDEX idx_enrollments_student ON enrollments(student_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_grades_student_course ON grades(student_id, course_id);
CREATE INDEX idx_homework_course ON homework(course_id);
CREATE INDEX idx_chat_session ON chat_logs(session_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
