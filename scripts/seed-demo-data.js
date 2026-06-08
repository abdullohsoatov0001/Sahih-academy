/* One-off seed script: generates a richer demo dataset so analytics charts have enough data to look good. */
const fs = require("fs");
const path = require("path");

const dataDir = path.join(__dirname, "..", "data");
const read  = (f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), "utf8"));
const write = (f, data) => fs.writeFileSync(path.join(dataDir, f), JSON.stringify(data, null, 2) + "\n");

const rand  = (n) => Math.floor(Math.random() * n);
const pick  = (arr) => arr[rand(arr.length)];
const uid   = () => Date.now().toString() + rand(9000 + 1000);

let accounts   = read("accounts.json");
let groups     = read("groups.json");
let grades     = read("grades.json");
let attendance = read("attendance.json");
let leads      = read("leads.json");

/* ── Name pools ─────────────────────────────────────────── */
const MALE_FIRST   = ["Aziz","Bekzod","Davron","Elyor","Farrux","G'olib","Husan","Ibrohim","Jasur","Komil","Lochin","Murodjon","Nodir","Olimjon","Po'lat","Qodirjon","Rustam","Sardor","Temur","Ulug'bek","Vohid","Xurshid","Yusuf","Zafar","Shoxrux","Abbos"];
const FEMALE_FIRST = ["Aziza","Barno","Charos","Dilnoza","Elina","Feruza","Gulnoza","Hilola","Iroda","Jasmina","Kamila","Laylo","Madina","Nilufar","Oydin","Parizoda","Rayhona","Sevinch","Tamila","Umida","Visola","Xushnuda","Yulduz","Zarina","Mahliyo","Sabina"];
const LAST_M = ["Aliyev","Karimov","Yusupov","Rashidov","Tursunov","Ergashev","Nazarov","Saidov","Xolmatov","Mirzayev","Abdullayev","Sodiqov","Qosimov","Rahimov","Yoldoshev","Nuriddinov","Shokirov","Jo'rayev"];
const LAST_F = ["Aliyeva","Karimova","Yusupova","Rashidova","Tursunova","Ergasheva","Nazarova","Saidova","Xolmatova","Mirzayeva","Abdullayeva","Sodiqova","Qosimova","Rahimova","Yoldosheva","Nuriddinova","Shokirova","Jo'rayeva"];
const ADDRESSES = ["Yunusobod","Chilonzor","Mirzo Ulug'bek","Shayxontohur","Bektemir","Yashnobod","Olmazor","Uchtepa","Sergeli","Yakkasaroy"];

const used = new Set(accounts.map(a => a.login));
function uniqueLogin(base) {
  let login = base, n = 1;
  while (used.has(login)) { login = `${base}${n}`; n++; }
  used.add(login);
  return login;
}
function randomName() {
  const female = Math.random() < 0.5;
  const first = pick(female ? FEMALE_FIRST : MALE_FIRST);
  const last  = pick(female ? LAST_F : LAST_M);
  return { name: `${first} ${last}`, female };
}

/* ── 1. New teachers ────────────────────────────────────── */
const NEW_TEACHERS = [
  { login: "dilnoza_t", name: "Dilnoza Karimova" },
  { login: "aziz_t",    name: "Aziz Yusupov" },
  { login: "gulnoza_t", name: "Gulnoza Rashidova" },
  { login: "sardor_t",  name: "Sardor Nazarov" },
  { login: "kamila_t",  name: "Kamila Saidova" },
  { login: "rustam_t",  name: "Rustam Tursunov" },
];
NEW_TEACHERS.forEach((t, i) => {
  accounts.push({
    id: `${Date.now()}${i}t`,
    login: t.login, password: "teacher123", role: "teacher",
    name: t.name, studentId: null,
    createdAt: `2026-0${1 + (i % 5)}-${String(5 + i * 2).padStart(2, "0")}`,
  });
  used.add(t.login);
});

/* ── 2. New students (spread createdAt over Jan→Jun for a growth curve) ── */
const MONTH_PLAN = [
  { month: "2026-01", count: 5 },
  { month: "2026-02", count: 7 },
  { month: "2026-03", count: 8 },
  { month: "2026-04", count: 10 },
  { month: "2026-05", count: 12 },
  { month: "2026-06", count: 6 },
];

const newStudentLogins = [];
let studentSeq = 200;
MONTH_PLAN.forEach(({ month, count }) => {
  for (let i = 0; i < count; i++) {
    const { name, female } = randomName();
    const first = name.split(" ")[0].toLowerCase().replace(/['’]/g, "");
    const login = uniqueLogin(first + (100 + studentSeq));
    const day = String(2 + rand(26)).padStart(2, "0");
    const sid = 200000 + studentSeq;
    studentSeq++;

    accounts.push({
      id: `${Date.now()}${studentSeq}`,
      login, password: "student123", role: "student",
      name, studentId: sid,
      createdAt: `${month}-${day}`,
    });
    newStudentLogins.push(login);

    // matching parent account (every other student gets one, keeps file size sane)
    if (i % 2 === 0) {
      const parentName = `${pick(female ? MALE_FIRST : FEMALE_FIRST)} ${pick(female ? LAST_M : LAST_F)}`;
      const parentLogin = uniqueLogin("ota_" + login);
      accounts.push({
        id: `${Date.now()}${studentSeq}p`,
        login: parentLogin, password: "parent123", role: "parent",
        name: parentName, phone: `+998 9${rand(9)} ${100 + rand(900)} ${10 + rand(90)} ${10 + rand(90)}`,
        studentId: sid, createdAt: `${month}-${day}`,
      });
    }
  }
});

/* ── 3. New groups across varied subjects ──────────────────── */
const ALL_STUDENT_LOGINS = accounts.filter(a => a.role === "student").map(a => a.login);
function sampleStudents(n) {
  const pool = [...ALL_STUDENT_LOGINS];
  const out = [];
  for (let i = 0; i < n && pool.length; i++) {
    out.push(pool.splice(rand(pool.length), 1)[0]);
  }
  return out;
}

const NEW_GROUPS = [
  { name: "Rus tili A1 - 1-guruh",       subject: "russian", teacherLogin: "dilnoza_t", schedule: "Du, Cho, Ju 10:00–11:30", room: "104", price: 420000 },
  { name: "Rus tili B1 - 2-guruh",       subject: "russian", teacherLogin: "kamila_t",  schedule: "Se, Pay 14:00–15:30",     room: "204", price: 470000 },
  { name: "Rus tili Boshlang'ich",       subject: "russian", teacherLogin: "dilnoza_t", schedule: "Sha, Ya 09:00–10:30",     room: "104", price: 400000 },
  { name: "Arab tili Boshlang'ich",      subject: "arabic",  teacherLogin: "aziz_t",    schedule: "Du, Cho, Ju 16:00–17:30", room: "301", price: 480000 },
  { name: "Arab tili O'rta daraja",      subject: "arabic",  teacherLogin: "aziz_t",    schedule: "Se, Pay, Sha 12:00–13:30",room: "301", price: 520000 },
  { name: "Matematika 5-sinf",           subject: "math",    teacherLogin: "gulnoza_t", schedule: "Du, Cho 15:00–16:30",     room: "205", price: 380000 },
  { name: "Matematika 8-sinf",           subject: "math",    teacherLogin: "sardor_t",  schedule: "Se, Pay 16:00–17:30",     room: "205", price: 420000 },
  { name: "Matematika Abituriyent",      subject: "math",    teacherLogin: "gulnoza_t", schedule: "Sha, Ya 10:00–13:00",     room: "206", price: 600000 },
  { name: "IT asoslari",                 subject: "other",   teacherLogin: "rustam_t",  schedule: "Du, Cho, Ju 18:00–19:30", room: "302", price: 550000 },
  { name: "Ingliz tili C1 - Pro",        subject: "english", teacherLogin: "murod",     schedule: "Se, Pay, Sha 16:00–17:30",room: "102", price: 650000 },
  { name: "Ingliz tili Speaking Club",   subject: "english", teacherLogin: "islom123",  schedule: "Ya 11:00–13:00",          room: "103", price: 350000 },
];

NEW_GROUPS.forEach((g, i) => {
  const studentCount = 6 + rand(8);
  groups.push({
    id: `gseed${Date.now()}${i}`,
    name: g.name, subject: g.subject, teacherLogin: g.teacherLogin,
    schedule: g.schedule, room: g.room,
    studentLogins: sampleStudents(studentCount),
    maxStudents: 15, priceMonthly: g.price,
    isActive: true, createdAt: "2026-02-01",
  });
});

// top up a few existing groups so they have a healthier roster too
groups.forEach(g => {
  if ((g.studentLogins || []).length < 5 && !g.id.startsWith("gseed")) {
    const extra = sampleStudents(5 - g.studentLogins.length);
    g.studentLogins = [...new Set([...(g.studentLogins || []), ...extra])];
  }
});

/* ── 4. Grades (test/quiz/homework/exam across groups & dates) ───────── */
const GRADE_TYPES = ["test", "quiz", "homework", "exam"];
const COMMENTS = ["", "", "Yaxshi ishladi", "Faollashish kerak", "A'lo natija!", "Uy vazifasini diqqat bilan bajarsin", "Davomiylikni oshirish kerak", "Zo'r progress"];
const RECENT_DATES = ["2026-05-26","2026-05-28","2026-05-30","2026-06-01","2026-06-02","2026-06-03","2026-06-04","2026-06-05","2026-06-06"];

groups.forEach(g => {
  if (!g.studentLogins?.length) return;
  const teacher = g.teacherLogin;
  const sample = g.studentLogins.slice(0, Math.min(g.studentLogins.length, 9));
  sample.forEach(login => {
    // 2-4 grades per student in this group
    const n = 2 + rand(3);
    for (let i = 0; i < n; i++) {
      const type = pick(GRADE_TYPES);
      const max = type === "exam" ? 100 : type === "test" ? 100 : type === "quiz" ? 50 : 20;
      const score = Math.round(max * (0.55 + Math.random() * 0.45));
      grades.push({
        id: uid() + rand(99),
        groupId: g.id, studentLogin: login, teacherLogin: teacher,
        type, score, maxScore: max,
        comment: pick(COMMENTS),
        date: pick(RECENT_DATES),
      });
    }
  });
});

/* ── 5. Attendance (last ~2 weeks, varied statuses) ─────────────────── */
const ATT_DATES = ["2026-05-25","2026-05-26","2026-05-28","2026-05-29","2026-06-01","2026-06-02","2026-06-03","2026-06-04","2026-06-05","2026-06-06"];
const STATUS_WEIGHTS = [
  ["present", 7], ["present", 7], ["present", 7],
  ["late", 1.5],
  ["absent", 1],
  ["excused", 0.5],
];
function weightedStatus() {
  const total = STATUS_WEIGHTS.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [status, w] of STATUS_WEIGHTS) { if ((r -= w) <= 0) return status; }
  return "present";
}

const accByLogin = Object.fromEntries(accounts.map(a => [a.login, a]));
groups.forEach(g => {
  if (!g.studentLogins?.length) return;
  const sample = g.studentLogins.slice(0, Math.min(g.studentLogins.length, 8));
  ATT_DATES.forEach(date => {
    if (Math.random() < 0.35) return; // not every group meets every date
    sample.forEach(login => {
      const acc = accByLogin[login];
      attendance.push({
        id: uid() + rand(999) + "s",
        teacherLogin: g.teacherLogin, groupId: g.id, courseName: g.name,
        studentLogin: login, studentId: acc?.studentId ?? null, studentName: acc?.name || login,
        status: weightedStatus(), date,
        called: true, // seeded historical data — already "handled", shouldn't spawn fake notifications
        savedAt: `${date}T0${5 + rand(4)}:${String(rand(60)).padStart(2,"0")}:00.000Z`,
      });
    });
  });
});

/* ── 6. A few extra leads to round out the funnel ───────────────────── */
const LEAD_NAMES = ["Madina Yusupova","Sherali Komilov","Robiya Saidova","Diyorbek Nazarov","Shahzoda Tillaboyeva","Jахongir Rustamov","Mehriniso Qodirova","Aziz Bekmurodov"];
const LEAD_COURSES = ["english","russian","arabic","math","other"];
// no "new" here on purpose — a fresh "new" lead should trigger a real notification,
// and these are synthetic historical records, not live incoming applications.
const LEAD_STAGES2 = ["contacted","trial_scheduled","trial_done","enrolled","rejected"];
LEAD_NAMES.forEach((name, i) => {
  const status = LEAD_STAGES2[i % LEAD_STAGES2.length];
  leads.push({
    id: `seed${i}`,
    full_name: name,
    phone: `+998 9${rand(9)} ${100 + rand(900)} ${10 + rand(90)} ${10 + rand(90)}`,
    email: null,
    course_interest: pick(LEAD_COURSES),
    message: null,
    trial_requested: Math.random() < 0.6,
    status,
    notes: status === "enrolled" ? "To'lov amalga oshirildi" : "",
    source: pick(["website","instagram","referral","telegram"]),
    created_at: `2026-0${2 + rand(4)}-${String(2 + rand(26)).padStart(2,"0")}T00:00:00.000Z`,
    updated_at: `2026-0${3 + rand(3)}-${String(2 + rand(26)).padStart(2,"0")}T00:00:00.000Z`,
  });
});

/* ── Write back ─────────────────────────────────────────── */
write("accounts.json", accounts);
write("groups.json", groups);
write("grades.json", grades);
write("attendance.json", attendance);
write("leads.json", leads);

console.log("Seed complete:");
console.log("  accounts:  ", accounts.length, "(students:", accounts.filter(a=>a.role==="student").length, ", teachers:", accounts.filter(a=>a.role==="teacher").length, ")");
console.log("  groups:    ", groups.length);
console.log("  grades:    ", grades.length);
console.log("  attendance:", attendance.length);
console.log("  leads:     ", leads.length);
