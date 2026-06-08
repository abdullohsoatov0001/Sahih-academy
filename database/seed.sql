-- ============================================================
-- SAHIH Academy — Seed Data
-- ============================================================

-- ── COURSES ───────────────────────────────────────────────
INSERT INTO courses (id, name, subject, description, schedule, level, duration_months, price_monthly, max_students, room, is_active) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'Ingliz tili — Boshlang''ich', 'english', 'A1 dan B1 gacha. Grammatika, suhbat, yozish', 'Du-Cho-Ju 09:00-10:30', 'beginner', 3, 450000, 12, '101-xona', true),
  ('c1000000-0000-0000-0000-000000000002', 'Ingliz tili — O''rta daraja', 'english', 'B1 dan B2 gacha. IELTS tayyorgarlik', 'Du-Cho-Ju 11:00-12:30', 'intermediate', 4, 550000, 12, '101-xona', true),
  ('c1000000-0000-0000-0000-000000000003', 'Arab tili — Qur''on', 'arabic', 'Tajvid va Qur''on o''qish kursi', 'Se-Pay-Sha 10:00-11:30', 'beginner', 6, 350000, 15, '202-xona', true),
  ('c1000000-0000-0000-0000-000000000004', 'Arab tili — Suhbat', 'arabic', 'Kundalik muloqot va grammatika', 'Du-Cho-Ju 14:00-15:30', 'intermediate', 4, 480000, 10, '202-xona', true),
  ('c1000000-0000-0000-0000-000000000005', 'Rus tili', 'russian', 'Kirill alifbosi, grammatika, suhbat', 'Se-Pay-Sha 16:00-17:30', 'beginner', 3, 400000, 12, '103-xona', true),
  ('c1000000-0000-0000-0000-000000000006', 'Matematika — Maktab', 'mathematics', '5-9 sinf o''quvchilari uchun', 'Du-Cho-Ju 16:00-17:30', 'beginner', 3, 380000, 15, '301-xona', true),
  ('c1000000-0000-0000-0000-000000000007', 'Matematika — DTM', 'mathematics', 'Oliy o''quv yurtiga tayyorgarlik', 'Se-Pay-Sha 09:00-10:30', 'advanced', 6, 500000, 12, '301-xona', true);

-- ── STUDENTS ──────────────────────────────────────────────
INSERT INTO students (id, full_name, phone, email, parent_name, parent_phone, status, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Abdulloh Toshmatov', '+998901234567', 'abdulloh@gmail.com', 'Bahodir Toshmatov', '+998901234500', 'active', NOW() - INTERVAL '45 days'),
  ('a1000000-0000-0000-0000-000000000002', 'Malika Yusupova', '+998902345678', 'malika@gmail.com', 'Dilnoza Yusupova', '+998902345600', 'active', NOW() - INTERVAL '40 days'),
  ('a1000000-0000-0000-0000-000000000003', 'Jasur Karimov', '+998903456789', null, 'Anvar Karimov', '+998903456700', 'active', NOW() - INTERVAL '38 days'),
  ('a1000000-0000-0000-0000-000000000004', 'Nilufar Rahimova', '+998904567890', 'nilufar@mail.ru', 'Sarvar Rahimov', '+998904567800', 'active', NOW() - INTERVAL '35 days'),
  ('a1000000-0000-0000-0000-000000000005', 'Sherzod Mirzayev', '+998905678901', null, 'Hamid Mirzayev', '+998905678900', 'active', NOW() - INTERVAL '32 days'),
  ('a1000000-0000-0000-0000-000000000006', 'Zulfiya Ergasheva', '+998906789012', 'zulfiya@gmail.com', 'Kamol Ergashev', '+998906789000', 'active', NOW() - INTERVAL '30 days'),
  ('a1000000-0000-0000-0000-000000000007', 'Bobur Nazarov', '+998907890123', null, 'Tohir Nazarov', '+998907890100', 'active', NOW() - INTERVAL '28 days'),
  ('a1000000-0000-0000-0000-000000000008', 'Dildora Xolmatova', '+998908901234', 'dildora@gmail.com', 'Farida Xolmatova', '+998908901200', 'active', NOW() - INTERVAL '25 days'),
  ('a1000000-0000-0000-0000-000000000009', 'Oybek Sultonov', '+998909012345', null, 'Rustam Sultonov', '+998909012300', 'active', NOW() - INTERVAL '22 days'),
  ('a1000000-0000-0000-0000-000000000010', 'Kamola Hasanova', '+998901122334', 'kamola@mail.ru', 'Aziz Hasanov', '+998901122300', 'active', NOW() - INTERVAL '20 days'),
  ('a1000000-0000-0000-0000-000000000011', 'Ulugbek Rashidov', '+998902233445', null, 'Ismoil Rashidov', '+998902233400', 'active', NOW() - INTERVAL '18 days'),
  ('a1000000-0000-0000-0000-000000000012', 'Feruza Normatova', '+998903344556', 'feruza@gmail.com', 'Nozima Normatova', '+998903344500', 'active', NOW() - INTERVAL '15 days'),
  ('a1000000-0000-0000-0000-000000000013', 'Sanjar Qodirov', '+998904455667', null, 'Alisher Qodirov', '+998904455600', 'inactive', NOW() - INTERVAL '60 days'),
  ('a1000000-0000-0000-0000-000000000014', 'Mohira Tursunova', '+998905566778', 'mohira@gmail.com', 'Gulnora Tursunova', '+998905566700', 'active', NOW() - INTERVAL '10 days'),
  ('a1000000-0000-0000-0000-000000000015', 'Eldor Ismoilov', '+998906677889', null, 'Jahongir Ismoilov', '+998906677800', 'active', NOW() - INTERVAL '5 days');

-- ── ENROLLMENTS ───────────────────────────────────────────
INSERT INTO enrollments (student_id, course_id, start_date, status) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', CURRENT_DATE - 45, 'active'),
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000006', CURRENT_DATE - 45, 'active'),
  ('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000002', CURRENT_DATE - 40, 'active'),
  ('a1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000003', CURRENT_DATE - 38, 'active'),
  ('a1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000001', CURRENT_DATE - 35, 'active'),
  ('a1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000005', CURRENT_DATE - 35, 'active'),
  ('a1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000007', CURRENT_DATE - 32, 'active'),
  ('a1000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000004', CURRENT_DATE - 30, 'active'),
  ('a1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000001', CURRENT_DATE - 28, 'active'),
  ('a1000000-0000-0000-0000-000000000008', 'c1000000-0000-0000-0000-000000000003', CURRENT_DATE - 25, 'active'),
  ('a1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000006', CURRENT_DATE - 22, 'active'),
  ('a1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000002', CURRENT_DATE - 20, 'active'),
  ('a1000000-0000-0000-0000-000000000011', 'c1000000-0000-0000-0000-000000000005', CURRENT_DATE - 18, 'active'),
  ('a1000000-0000-0000-0000-000000000012', 'c1000000-0000-0000-0000-000000000007', CURRENT_DATE - 15, 'active'),
  ('a1000000-0000-0000-0000-000000000014', 'c1000000-0000-0000-0000-000000000001', CURRENT_DATE - 10, 'active'),
  ('a1000000-0000-0000-0000-000000000015', 'c1000000-0000-0000-0000-000000000003', CURRENT_DATE - 5, 'active');

-- ── PAYMENTS ──────────────────────────────────────────────
INSERT INTO payments (student_id, course_id, amount, month, status, paid_at) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 450000, '2026-04', 'paid', NOW() - INTERVAL '40 days'),
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 450000, '2026-05', 'paid', NOW() - INTERVAL '10 days'),
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 450000, '2026-06', 'pending', null),
  ('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000002', 550000, '2026-04', 'paid', NOW() - INTERVAL '35 days'),
  ('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000002', 550000, '2026-05', 'paid', NOW() - INTERVAL '8 days'),
  ('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000002', 550000, '2026-06', 'pending', null),
  ('a1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000003', 350000, '2026-04', 'paid', NOW() - INTERVAL '30 days'),
  ('a1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000003', 350000, '2026-05', 'overdue', null),
  ('a1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000001', 450000, '2026-05', 'paid', NOW() - INTERVAL '12 days'),
  ('a1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000001', 450000, '2026-06', 'pending', null),
  ('a1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000007', 500000, '2026-05', 'paid', NOW() - INTERVAL '15 days'),
  ('a1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000007', 500000, '2026-06', 'pending', null),
  ('a1000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000004', 480000, '2026-05', 'paid', NOW() - INTERVAL '9 days'),
  ('a1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000001', 450000, '2026-05', 'overdue', null),
  ('a1000000-0000-0000-0000-000000000008', 'c1000000-0000-0000-0000-000000000003', 350000, '2026-05', 'paid', NOW() - INTERVAL '7 days'),
  ('a1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000006', 380000, '2026-06', 'pending', null),
  ('a1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000002', 550000, '2026-06', 'pending', null),
  ('a1000000-0000-0000-0000-000000000011', 'c1000000-0000-0000-0000-000000000005', 400000, '2026-06', 'pending', null),
  ('a1000000-0000-0000-0000-000000000012', 'c1000000-0000-0000-0000-000000000007', 500000, '2026-06', 'pending', null);

-- ── LEADS ─────────────────────────────────────────────────
INSERT INTO leads (full_name, phone, email, course_interest, message, trial_requested, status, source, created_at) VALUES
  ('Sardor Fattoyev', '+998901111111', null, 'english', 'IELTS uchun tayyorlanmoqchiman', true, 'new', 'website', NOW() - INTERVAL '1 day'),
  ('Gulbahor Nazarova', '+998902222222', 'gulbahor@gmail.com', 'arabic', 'Qur''on o''rganmoqchiman', true, 'new', 'social', NOW() - INTERVAL '2 days'),
  ('Timur Xoliqov', '+998903333333', null, 'mathematics', 'DTM ga kirmoqchiman', false, 'contacted', 'website', NOW() - INTERVAL '3 days'),
  ('Shahlo Umarova', '+998904444444', 'shahlo@mail.ru', 'english', null, true, 'trial_scheduled', 'referral', NOW() - INTERVAL '5 days'),
  ('Nodir Tojiboyev', '+998905555555', null, 'russian', 'Ish uchun rus tili kerak', false, 'trial_done', 'walk-in', NOW() - INTERVAL '7 days'),
  ('Barno Qosimova', '+998906666666', 'barno@gmail.com', 'arabic', null, true, 'enrolled', 'website', NOW() - INTERVAL '10 days'),
  ('Alisher Xasanov', '+998907777777', null, 'english', 'Boshlang''ich daraja', true, 'new', 'social', NOW() - INTERVAL '1 day'),
  ('Munira Sodiqova', '+998908888888', null, 'mathematics', '8-sinf o''quvchisi', false, 'contacted', 'website', NOW() - INTERVAL '4 days'),
  ('Bekzod Yo''ldoshev', '+998909999999', 'bekzod@gmail.com', 'english', 'B2 darajasiga etmoqchiman', true, 'trial_scheduled', 'referral', NOW() - INTERVAL '6 days'),
  ('Lobar Aminova', '+998901010101', null, 'arabic', null, true, 'rejected', 'website', NOW() - INTERVAL '14 days'),
  ('Mansur Rajabov', '+998902020202', null, 'mathematics', 'DTM tayyorgarlik', true, 'new', 'social', NOW()),
  ('Dilorom Xo''jayeva', '+998903030303', 'dilorom@mail.ru', 'russian', null, false, 'contacted', 'website', NOW() - INTERVAL '2 days');
