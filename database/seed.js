const { initDb, prepare } = require('./db');
const bcrypt = require('bcryptjs');

const hash = (p) => bcrypt.hashSync(p, 10);

async function seed() {
  await initDb();
  console.log('Seeding database...');

  // Users
  const users = [
    { name: 'Admin SAHIH',     email: 'admin@sahih.uz',   password: 'admin123',   role: 'admin',   phone: '+998901234567' },
    { name: 'Murod Aliyev',    email: 'murod@sahih.uz',   password: 'teacher123', role: 'teacher', phone: '+998901234568' },
    { name: 'Dilnoza Karimova',email: 'dilnoza@sahih.uz', password: 'teacher123', role: 'teacher', phone: '+998901234569' },
    { name: 'Jasur Toshmatov', email: 'jasur@sahih.uz',   password: 'teacher123', role: 'teacher', phone: '+998901234570' },
    { name: 'Nodira Yusupova', email: 'nodira@sahih.uz',  password: 'teacher123', role: 'teacher', phone: '+998901234571' },
  ];
  users.forEach(u =>
    prepare(`INSERT OR IGNORE INTO users (name,email,password_hash,role,phone) VALUES (?,?,?,?,?)`).run(u.name, u.email, hash(u.password), u.role, u.phone)
  );

  const tMurod   = prepare(`SELECT id FROM users WHERE email='murod@sahih.uz'`).get();
  const tDilnoza = prepare(`SELECT id FROM users WHERE email='dilnoza@sahih.uz'`).get();
  const tJasur   = prepare(`SELECT id FROM users WHERE email='jasur@sahih.uz'`).get();
  const tNodira  = prepare(`SELECT id FROM users WHERE email='nodira@sahih.uz'`).get();

  // Courses
  const courses = [
    { name: "English Beginner A1",    subject: 'english',     teacher: tMurod.id,   schedule: 'Du,Chor,Juma | 09:00-10:30', level: 'beginner',     duration: 3, price: 450000, max: 15 },
    { name: "English Intermediate B1",subject: 'english',     teacher: tMurod.id,   schedule: 'Se,Pa,Shan | 11:00-12:30',  level: 'intermediate', duration: 4, price: 550000, max: 12 },
    { name: "Russian Language A1",    subject: 'russian',     teacher: tDilnoza.id, schedule: 'Du,Chor | 14:00-15:30',     level: 'beginner',     duration: 3, price: 400000, max: 15 },
    { name: "Arabic Quran Reading",   subject: 'arabic',      teacher: tJasur.id,   schedule: 'Du-Juma | 08:00-09:00',     level: 'beginner',     duration: 6, price: 350000, max: 20 },
    { name: "Arabic Conversation",    subject: 'arabic',      teacher: tJasur.id,   schedule: 'Se,Pa | 16:00-17:30',       level: 'intermediate', duration: 4, price: 480000, max: 10 },
    { name: "Mathematics Grade 5-7",  subject: 'mathematics', teacher: tNodira.id,  schedule: 'Du,Chor,Juma | 15:00-16:30',level: 'beginner',     duration: 3, price: 380000, max: 15 },
    { name: "Mathematics Grade 8-11", subject: 'mathematics', teacher: tNodira.id,  schedule: 'Se,Pa,Shan | 14:00-15:30', level: 'advanced',     duration: 6, price: 500000, max: 12 },
  ];
  courses.forEach(c =>
    prepare(`INSERT OR IGNORE INTO courses (name,subject,teacher_id,schedule,level,duration_months,price_monthly,max_students) VALUES (?,?,?,?,?,?,?,?)`).run(c.name, c.subject, c.teacher, c.schedule, c.level, c.duration, c.price, c.max)
  );

  // Students
  const studentsList = [
    ["Abdulloh Rahimov",    "+998901111001", "Behruz Rahimov",   "+998901111010", "2010-03-15", "Toshkent, Yunusobod"],
    ["Zulfiya Hasanova",    "+998901111002", "Kamola Hasanova",  "+998901111011", "2011-07-22", "Toshkent, Chilonzor"],
    ["Sherzod Mirzayev",    "+998901111003", "Otabek Mirzayev",  "+998901111012", "2009-11-05", "Toshkent, Mirzo Ulugbek"],
    ["Malika Qodirov",      "+998901111004", "Sarvar Qodirov",   "+998901111013", "2012-01-30", "Toshkent, Shayxontohur"],
    ["Islom Ergashev",      "+998901111005", "Dilshod Ergashev", "+998901111014", "2010-08-18", "Toshkent, Bektemir"],
    ["Nargiza Sultanova",   "+998901111006", "Farida Sultanova", "+998901111015", "2011-04-10", "Toshkent, Yashnobod"],
    ["Bobur Nazarov",       "+998901111007", "Hamid Nazarov",    "+998901111016", "2009-06-25", "Toshkent, Olmazor"],
    ["Feruza Yaxshiliqova", "+998901111008", "Mansur Yaxshiliqov","+998901111017","2012-09-12", "Toshkent, Uchtepa"],
    ["Jamshid Holiqov",     "+998901111009", "Baxtiyor Holiqov", "+998901111018", "2010-12-03", "Toshkent, Sergeli"],
    ["Umida Tursunova",     "+998901111010", "Gulnora Tursunova","+998901111019", "2011-02-28", "Toshkent, Yunusobod"],
    ["Sanjar Xolmatov",     "+998901111011", "Rustam Xolmatov",  "+998901111020", "2009-05-14", "Toshkent, Mirzo Ulugbek"],
    ["Dildora Askarova",    "+998901111012", "Ziyod Askarov",    "+998901111021", "2012-10-07", "Toshkent, Chilonzor"],
    ["Temur Razzaqov",      "+998901111013", "Alisher Razzaqov", "+998901111022", "2010-07-19", "Toshkent, Shayxontohur"],
    ["Mohira Usmonova",     "+998901111014", "Xasan Usmonov",    "+998901111023", "2011-11-23", "Toshkent, Olmazor"],
    ["Akbar Xasanov",       "+998901111015", "Lochinbek Xasanov","+998901111024", "2009-03-08", "Toshkent, Yashnobod"],
  ];
  studentsList.forEach(([name, phone, pname, pphone, dob, addr]) =>
    prepare(`INSERT OR IGNORE INTO students (full_name,phone,parent_name,parent_phone,date_of_birth,address) VALUES (?,?,?,?,?,?)`).run(name, phone, pname, pphone, dob, addr)
  );

  const allStudents = prepare(`SELECT id FROM students`).all();
  const allCourses  = prepare(`SELECT id FROM courses`).all();

  // Enrollments
  const pairs = [[0,0],[0,5],[1,0],[1,3],[2,1],[2,6],[3,3],[3,5],[4,0],[4,3],[5,2],[5,3],[6,1],[6,6],[7,3],[7,5],[8,0],[8,2],[9,3],[9,4],[10,1],[10,5],[11,3],[11,0],[12,6],[12,2],[13,3],[13,5],[14,0],[14,4]];
  pairs.forEach(([si, ci]) => {
    if (allStudents[si] && allCourses[ci])
      prepare(`INSERT OR IGNORE INTO enrollments (student_id,course_id,start_date) VALUES (?,?,?)`).run(allStudents[si].id, allCourses[ci].id, '2024-09-01');
  });

  // Attendance (last 30 weekdays)
  const enrollments = prepare(`SELECT student_id, course_id FROM enrollments`).all();
  const statuses = ['present','present','present','present','present','absent','late'];
  const today = new Date();
  for (let d = 29; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    const dateStr = date.toISOString().split('T')[0];
    enrollments.forEach(e => {
      if (Math.random() > 0.3) {
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        prepare(`INSERT OR IGNORE INTO attendance (student_id,course_id,date,status) VALUES (?,?,?,?)`).run(e.student_id, e.course_id, dateStr, status);
      }
    });
  }

  // Payments (last 3 months)
  const months = ['2024-09','2024-10','2024-11'];
  enrollments.forEach(e => {
    const course = prepare(`SELECT price_monthly FROM courses WHERE id=?`).get(e.course_id);
    months.forEach(month => {
      const isPaid = Math.random() > 0.1;
      prepare(`INSERT OR IGNORE INTO payments (student_id,course_id,amount,month,status,paid_at) VALUES (?,?,?,?,?,?)`).run(
        e.student_id, e.course_id, course.price_monthly, month,
        isPaid ? 'paid' : 'pending',
        isPaid ? `${month}-05` : null
      );
    });
  });

  // Leads
  const leadsData = [
    ['Sarvar Eshmatov',     '+998901112001', 'english',     'Ingliz tili kursiga yozilmoqchiman', 1, 'new'],
    ['Gulbahor Nazarova',   '+998901112002', 'arabic',      "Arab tili haqida ma'lumot",          0, 'contacted'],
    ['Firdavs Sultonov',    '+998901112003', 'mathematics', 'DTM ga tayyorlanish kerak',          1, 'new'],
    ['Barno Yusupova',      '+998901112004', 'russian',     'Rus tili darslari bormi?',           0, 'enrolled'],
    ['Ulugbek Kalandarov',  '+998901112005', 'english',     'IELTS tayyorgarlik',                 1, 'contacted'],
  ];
  leadsData.forEach(([name, phone, course, msg, trial, status]) =>
    prepare(`INSERT OR IGNORE INTO leads (full_name,phone,course_interest,message,trial_requested,status) VALUES (?,?,?,?,?,?)`).run(name, phone, course, msg, trial, status)
  );

  console.log('✅ Database seeded successfully!');
  console.log('   Admin:   admin@sahih.uz  /  admin123');
  console.log('   Teacher: murod@sahih.uz  /  teacher123');
  process.exit(0);
}

seed().catch(err => { console.error('Seed error:', err); process.exit(1); });
