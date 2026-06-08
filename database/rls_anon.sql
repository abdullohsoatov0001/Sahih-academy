-- Разрешаем anon доступ для демо-режима
-- (в продакшене заменить на auth-based политики)

CREATE POLICY anon_read_students ON students FOR SELECT TO anon USING (true);
CREATE POLICY anon_insert_students ON students FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY anon_update_students ON students FOR UPDATE TO anon USING (true);

CREATE POLICY anon_read_courses ON courses FOR SELECT TO anon USING (true);

CREATE POLICY anon_read_payments ON payments FOR SELECT TO anon USING (true);
CREATE POLICY anon_update_payments ON payments FOR UPDATE TO anon USING (true);

CREATE POLICY anon_read_grades ON grades FOR SELECT TO anon USING (true);

CREATE POLICY anon_read_attendance ON attendance FOR SELECT TO anon USING (true);
CREATE POLICY anon_insert_attendance ON attendance FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY anon_update_attendance ON attendance FOR UPDATE TO anon USING (true);

-- leads таблица (RLS не включён в schema, но на всякий случай)
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY anon_all_leads ON leads FOR ALL TO anon USING (true) WITH CHECK (true);
