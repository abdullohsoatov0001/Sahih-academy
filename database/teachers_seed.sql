-- Добавляем поле full_name в teachers
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS avatar_color TEXT;

-- RLS для teachers
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
CREATE POLICY anon_read_teachers ON teachers FOR SELECT TO anon USING (true);
CREATE POLICY anon_insert_teachers ON teachers FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY anon_update_teachers ON teachers FOR UPDATE TO anon USING (true);

-- Seed: 4 учителя
INSERT INTO teachers (full_name, phone, subjects, bio, experience_years, rating, is_active, avatar_color) VALUES
  ('Murod Aliyev',     '+998901001001', '{english}',     'IELTS 8.0 sertifikati. Britaniya universiteti bitiruvchisi. 8 yillik tajriba.', 8, 4.9, true, 'bg-blue-500'),
  ('Jasur Toshmatov',  '+998902002002', '{arabic}',      'Al-Azhar universiteti (Misr) bitiruvchisi. Tajvid va arab tili mutaxassisi.', 6, 4.8, true, 'bg-green-600'),
  ('Dilnoza Karimova', '+998903003003', '{russian}',     'MDU (Moskva) bitiruvchisi. 6 yillik rus tili o''qitish tajribasi.', 6, 4.7, true, 'bg-purple-500'),
  ('Nodira Yusupova',  '+998904004004', '{mathematics}', 'ToshDTU bitiruvchisi. DTM tayyorgarlik bo''yicha mutaxassis. 5 yil tajriba.', 5, 4.8, true, 'bg-orange-500');
