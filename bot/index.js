// SAHIH Academy Telegram Bot — с авторизацией
const { Telegraf, Markup } = require('telegraf');
const fs   = require('fs');
const path = require('path');
const http = require('http');

// Load .env.local
const envFile = path.join(__dirname, '../.env.local');
if (fs.existsSync(envFile)) {
  fs.readFileSync(envFile, 'utf8').split('\n').forEach(line => {
    const [k, ...rest] = line.trim().split('=');
    if (k && rest.length && !process.env[k]) process.env[k] = rest.join('=');
  });
}

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN || TOKEN === 'your_telegram_bot_token') {
  console.error('\n❌  TELEGRAM_BOT_TOKEN topilmadi! .env.local fayliga qo\'shing.\n');
  process.exit(1);
}

// ─── Storage ──────────────────────────────────────────────────────────────────
const SESSIONS_FILE = path.join(__dirname, 'sessions.json');
const CHATS_FILE    = path.join(__dirname, 'chats.json');
const HISTORY_FILE  = path.join(__dirname, 'history.json');

const readJSON  = (f, def) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return def; } };
const writeJSON = (f, d)   => { try { fs.writeFileSync(f, JSON.stringify(d, null, 2)); } catch {} };

const getSessions = ()              => readJSON(SESSIONS_FILE, {});
const getSession  = (id)            => getSessions()[String(id)] || { state: 'idle' };
const setSession  = (id, data)      => { const s = getSessions(); s[String(id)] = data; writeJSON(SESSIONS_FILE, s); };
const clearSession = (id)           => { const s = getSessions(); delete s[String(id)]; writeJSON(SESSIONS_FILE, s); };

const saveChat = (chatId, user) => {
  const chats = readJSON(CHATS_FILE, []);
  const idx = chats.findIndex(c => c.id === chatId);
  const entry = { id: chatId, firstName: user.firstName || '', username: user.username || '', login: user.login || '', role: user.role, name: user.name, joinedAt: new Date().toISOString() };
  if (idx >= 0) chats[idx] = { ...chats[idx], ...entry };
  else chats.push(entry);
  writeJSON(CHATS_FILE, chats);
};

// ─── Accounts (loaded from data/accounts.json) ───────────────────────────────
const ACCOUNTS_FILE = path.join(__dirname, '../data/accounts.json');
const getAccounts = () => readJSON(ACCOUNTS_FILE, []);

// ─── Student data ─────────────────────────────────────────────────────────────
const STUDENTS_FILE = path.join(__dirname, '../data/students.json');
const GROUPS_FILE   = path.join(__dirname, '../data/groups.json');
const GRADES_FILE   = path.join(__dirname, '../data/grades.json');

const TYPE_LABEL = { test: 'Test', quiz: 'Quiz', homework: 'Uy vazifasi', exam: 'Imtihon' };

const getGroups = () => readJSON(GROUPS_FILE, []);
const getAllGrades = () => readJSON(GRADES_FILE, []);

const ATTENDANCE = {
  1: [ { date: '2026-05-26', status: '✅' }, { date: '2026-05-27', status: '✅' }, { date: '2026-05-28', status: '❌' }, { date: '2026-06-02', status: '✅' }, { date: '2026-06-03', status: '⚠️' } ],
  3: [ { date: '2026-05-26', status: '✅' }, { date: '2026-05-27', status: '❌' }, { date: '2026-05-29', status: '✅' }, { date: '2026-06-02', status: '✅' }, { date: '2026-06-03', status: '✅' } ],
};

const PAYMENTS = {
  1: [ { month: 'Oktyabr 2025', amount: 830000, status: '✅ To\'landi' }, { month: 'Noyabr 2025', amount: 830000, status: '✅ To\'landi' }, { month: 'Dekabr 2025', amount: 830000, status: '⏳ Kutilmoqda' } ],
  3: [ { month: 'Oktyabr 2025', amount: 1050000, status: '✅ To\'landi' }, { month: 'Noyabr 2025', amount: 1050000, status: '✅ To\'landi' }, { month: 'Dekabr 2025', amount: 1050000, status: '⏳ Kutilmoqda' } ],
};

const SCHEDULE = {
  teacher: [
    { day: 'Dushanba',   time: '09:00–10:30', course: 'English A1',  room: '101' },
    { day: 'Dushanba',   time: '11:00–12:30', course: 'English B1',  room: '203' },
    { day: 'Seshanba',   time: '11:00–12:30', course: 'English B1',  room: '203' },
    { day: 'Chorshanba', time: '09:00–10:30', course: 'English A1',  room: '101' },
    { day: 'Chorshanba', time: '11:00–12:30', course: 'English B1',  room: '203' },
    { day: 'Juma',       time: '09:00–10:30', course: 'English A1',  room: '101' },
    { day: 'Juma',       time: '11:00–12:30', course: 'English B1',  room: '203' },
  ],
};

const TEACHER = { name: 'Murod Aliyev', subjects: "Ingliz tili", studentsCount: 22, phone: '+998901234568' };

// ─── Menus ────────────────────────────────────────────────────────────────────
const menus = {
  student: Markup.keyboard([
    ['📊 Davomat', '📝 Baholar'],
    ["💰 To'lovlar", '📅 Jadval'],
    ["👤 Profilim", '🚪 Chiqish'],
  ]).resize(),

  parent: Markup.keyboard([
    ['👦 Farzandim', '📊 Davomat'],
    ["📝 Baholar", "💰 To'lovlar"],
    ["👤 Profilim", '🚪 Chiqish'],
  ]).resize(),

  teacher: Markup.keyboard([
    ['👥 Guruhlarim', '📅 Jadvalim'],
    ['📊 Statistika', '👤 Profilim'],
    ['🚪 Chiqish'],
  ]).resize(),

  admin: Markup.keyboard([
    ['📊 Statistika', '📢 Broadcast'],
    ['🚪 Chiqish'],
  ]).resize(),
};

const fmt = (n) => new Intl.NumberFormat('ru').format(n);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getStudent = (session) => {
  const sid = Number(session.studentId);
  if (!sid) return null;

  // 1. data/students.json
  const fileStudents = readJSON(STUDENTS_FILE, []);
  const fSt = fileStudents.find(s => Number(s.id) === sid);
  if (fSt) {
    return {
      id: fSt.id,
      fullName: fSt.full_name,
      phone: fSt.phone || '—',
      parentName: fSt.parent_name || '—',
      parentPhone: fSt.parent_phone || '—',
      courses: (fSt.courses || []).map(cid => COURSE_NAMES[cid] || `Kurs #${cid}`),
      address: fSt.address || '—',
    };
  }

  // 2. accounts.json — find actual student account
  const allAccounts = getAccounts();
  let studentName = session.name;
  let parentName  = '—';

  if (session.role === 'parent') {
    const studentAcc = allAccounts.find(a => a.role === 'student' && Number(a.studentId) === sid);
    if (studentAcc) studentName = studentAcc.name;
    parentName = session.name;
  }

  return {
    id: sid,
    fullName: studentName,
    phone: '—',
    parentName,
    parentPhone: '—',
    courses: [],
    address: '—',
  };
};

const NO_DATA = `_Ma'lumotlar hali kiritilmagan._\n📞 Savol uchun: +998901234567`;

const attendanceText = (sid) => {
  const list = ATTENDANCE[sid] || [];
  if (!list.length) return `📊 *Davomat:*\n\n${NO_DATA}`;
  const present = list.filter(a => a.status === '✅').length;
  const absent  = list.filter(a => a.status === '❌').length;
  const late    = list.filter(a => a.status === '⚠️').length;
  const lines = list.map(a => `${a.date}: ${a.status}`).join('\n');
  return `📊 *So'nggi davomad:*\n\n${lines}\n\n` +
    `✅ Keldi: *${present}* | ❌ Kelmadi: *${absent}* | ⚠️ Kech: *${late}*\n` +
    `📈 Foiz: *${Math.round(present / list.length * 100)}%*`;
};

const gradesText = (studentLogin) => {
  if (!studentLogin) return `📝 *Baholar:*\n\n${NO_DATA}`;
  const allGrades = getAllGrades();
  const groups    = getGroups();
  const list = allGrades.filter(g => g.studentLogin === studentLogin);
  if (!list.length) return `📝 *Baholar:*\n\n${NO_DATA}`;
  const lines = list.slice(-10).map(g => {
    const group = groups.find(gr => gr.id === g.groupId);
    const pct = Math.round((g.score / g.maxScore) * 100);
    const emoji = pct >= 85 ? '🟢' : pct >= 70 ? '🟡' : '🔴';
    return `${emoji} *${group?.name || 'Guruh'}* — ${TYPE_LABEL[g.type] || g.type}: ${g.score}/${g.maxScore} (${pct}%)`;
  }).join('\n');
  const avg = Math.round(list.reduce((s, g) => s + (g.score / g.maxScore) * 100, 0) / list.length);
  return `📝 *Baholar:*\n\n${lines}\n\n📊 O'rtacha: *${avg}%*`;
};

const paymentsText = (sid) => {
  const list = PAYMENTS[sid] || [];
  if (!list.length) return `💰 *To'lovlar:*\n\n${NO_DATA}`;
  const lines = list.map(p => `${p.status} *${p.month}* — ${fmt(p.amount)} so'm`).join('\n');
  const pending = list.find(p => p.status.includes('⏳'));
  return `💰 *To'lovlar:*\n\n${lines}` +
    (pending ? `\n\n📌 Keyingi to'lov: *${fmt(pending.amount)} so'm*\n📞 +998901234567` : '');
};

// ─── Bot ──────────────────────────────────────────────────────────────────────
const bot = new Telegraf(TOKEN);

// /start yoki /login
const showStart = async (ctx) => {
  clearSession(ctx.chat.id);
  await ctx.reply(
    `Assalomu alaykum! 👋\n\n🎓 *SAHIH Academy* botiga xush kelibsiz!\n\nLoginингизni yuboring:`,
    { parse_mode: 'Markdown', ...Markup.removeKeyboard() }
  );
  setSession(ctx.chat.id, { state: 'waiting_login' });
};

bot.start(showStart);
bot.command('login', showStart);

bot.command('logout', async (ctx) => {
  clearSession(ctx.chat.id);
  await ctx.reply('Tizimdan chiqdingiz. Qayta kirish uchun /start bosing.', Markup.removeKeyboard());
});

// Barcha xabarlarni qayta ishlash
bot.on('text', async (ctx) => {
  const text = ctx.message.text;
  const chatId = ctx.chat.id;
  const session = getSession(chatId);

  // ── Chiqish ──────────────────────────────────────────────────────────────
  if (text === '🚪 Chiqish') {
    clearSession(chatId);
    await ctx.reply('Tizimdan chiqdingiz. Qayta kirish uchun /start bosing. 👋', Markup.removeKeyboard());
    return;
  }

  // ── Login kutilmoqda ─────────────────────────────────────────────────────
  if (session.state === 'waiting_login') {
    setSession(chatId, { state: 'waiting_password', login: text.trim().toLowerCase() });
    await ctx.reply('🔑 Parolni kiriting:', Markup.removeKeyboard());
    return;
  }

  // ── Parol kutilmoqda ──────────────────────────────────────────────────────
  if (session.state === 'waiting_password') {
    const allAccounts = getAccounts();
    const acc = allAccounts.find(a => a.login === session.login && a.password === text.trim());
    if (!acc) {
      setSession(chatId, { state: 'waiting_login' });
      await ctx.reply('❌ Login yoki parol noto\'g\'ri.\n\nQaytadan login kiriting:', Markup.removeKeyboard());
      return;
    }

    const loggedIn = { state: 'logged_in', role: acc.role, name: acc.name, login: acc.login, studentId: acc.studentId };
    setSession(chatId, loggedIn);
    saveChat(chatId, { firstName: ctx.from.first_name, username: ctx.from.username, login: acc.login, role: acc.role, name: acc.name });

    console.log(`✅ Kirdi: ${acc.name} (${acc.role}) — chat ${chatId}`);

    await ctx.reply(
      `✅ Xush kelibsiz, *${acc.name}!*\n\n` +
      `👤 Rol: ${acc.role === 'student' ? "O'quvchi" : acc.role === 'parent' ? 'Ota-ona' : acc.role === 'teacher' ? "O'qituvchi" : 'Administrator'}\n` +
      `🔑 Login: ${acc.login}`,
      { parse_mode: 'Markdown', ...menus[acc.role] || menus.admin }
    );
    return;
  }

  // ── Kirgan emas ──────────────────────────────────────────────────────────
  if (session.state !== 'logged_in') {
    await showStart(ctx);
    return;
  }

  const { role, studentId } = session;

  // ══════════════ STUDENT menu ═════════════════════════════════════════════
  if (role === 'student') {
    const st = getStudent(session);
    if (!st) { await ctx.reply('Ma\'lumot topilmadi.'); return; }

    if (text === '📊 Davomat') {
      await ctx.reply(attendanceText(st.id), { parse_mode: 'Markdown' });
    } else if (text === '📝 Baholar') {
      await ctx.reply(gradesText(session.login), { parse_mode: 'Markdown' });
    } else if (text === "💰 To'lovlar") {
      await ctx.reply(paymentsText(st.id), { parse_mode: 'Markdown' });
    } else if (text === '📅 Jadval') {
      await ctx.reply(
        `📅 *Haftalik jadval:*\n\n` +
        `*Dushanba, Chorshanba, Juma*\n11:00–12:30 — English B1 | 203-xona\n\n` +
        `*Seshanba, Payshanba, Shanba*\n14:00–15:30 — Math DTM | 101-xona`,
        { parse_mode: 'Markdown' }
      );
    } else if (text === '👤 Profilim') {
      await ctx.reply(
        `👤 *Profil:*\n\n` +
        `👤 Ism: *${st.fullName}*\n` +
        `📞 Tel: ${st.phone}\n` +
        `🏠 Manzil: ${st.address}\n\n` +
        `📚 *Kurslar:*\n${st.courses.map((c,i) => `${i+1}. ${c}`).join('\n')}`,
        { parse_mode: 'Markdown' }
      );
    } else {
      await ctx.reply('Tugmalardan foydalaning 👇', menus.student);
    }
    return;
  }

  // ══════════════ PARENT menu ══════════════════════════════════════════════
  if (role === 'parent') {
    const st = getStudent(session);
    if (!st) { await ctx.reply('Ma\'lumot topilmadi.'); return; }

    if (text === '👦 Farzandim') {
      await ctx.reply(
        `👦 *Farzand ma'lumotlari:*\n\n` +
        `👤 Ism: *${st.fullName}*\n` +
        `📞 Tel: ${st.phone}\n` +
        `🏠 Manzil: ${st.address}\n\n` +
        `📚 *Kurslar:*\n${st.courses.map((c,i) => `${i+1}. ${c}`).join('\n')}`,
        { parse_mode: 'Markdown' }
      );
    } else if (text === '📊 Davomat') {
      await ctx.reply(attendanceText(st.id), { parse_mode: 'Markdown' });
    } else if (text === '📝 Baholar') {
      // find student login linked to this parent's studentId
      const allAccs = getAccounts();
      const studentAcc = allAccs.find(a => a.role === 'student' && Number(a.studentId) === Number(session.studentId));
      await ctx.reply(gradesText(studentAcc?.login || null), { parse_mode: 'Markdown' });
    } else if (text === "💰 To'lovlar") {
      await ctx.reply(paymentsText(st.id), { parse_mode: 'Markdown' });
    } else if (text === '👤 Profilim') {
      await ctx.reply(
        `👤 *Profilingiz:*\n\n` +
        `👤 Ism: *${session.name}*\n` +
        `🔑 Login: ${session.login}\n\n` +
        `👦 Farzand: *${st.fullName}*`,
        { parse_mode: 'Markdown' }
      );
    } else {
      await ctx.reply('Tugmalardan foydalaning 👇', menus.parent);
    }
    return;
  }

  // ══════════════ TEACHER menu ═════════════════════════════════════════════
  if (role === 'teacher') {
    if (text === '👥 Guruhlarim') {
      const myGroups = getGroups().filter(g => g.teacherLogin === session.login);
      if (!myGroups.length) {
        await ctx.reply('📭 Sizga hali guruh tayinlanmagan.', { parse_mode: 'Markdown' });
      } else {
        const lines = myGroups.map((g, i) =>
          `${i+1}️⃣ *${g.name}*\n   👨‍🎓 ${g.studentLogins.length} o'quvchi${g.room ? ` | ${g.room}-xona` : ''}${g.schedule ? `\n   📅 ${g.schedule}` : ''}`
        ).join('\n\n');
        await ctx.reply(`👥 *Guruhlarim:*\n\n${lines}`, { parse_mode: 'Markdown' });
      }
    } else if (text === '📅 Jadvalim') {
      const myGroups = getGroups().filter(g => g.teacherLogin === session.login);
      if (!myGroups.length) {
        await ctx.reply('📭 Jadval topilmadi.', { parse_mode: 'Markdown' });
      } else {
        const lines = myGroups.filter(g => g.schedule).map(g => `📅 *${g.name}*\n${g.schedule}${g.room ? ` | ${g.room}-xona` : ''}`).join('\n\n');
        await ctx.reply(`📅 *Jadvalim:*\n\n${lines || "Ma'lumot yo'q"}`, { parse_mode: 'Markdown' });
      }
    } else if (text === '📊 Statistika') {
      const myGroups = getGroups().filter(g => g.teacherLogin === session.login);
      const totalStudents = myGroups.reduce((s, g) => s + g.studentLogins.length, 0);
      await ctx.reply(
        `📊 *Statistika:*\n\n` +
        `👥 Jami o'quvchilar: *${totalStudents}*\n` +
        `📚 Guruhlar: *${myGroups.length} ta*`,
        { parse_mode: 'Markdown' }
      );
    } else if (text === '👤 Profilim') {
      const acc = getAccounts().find(a => a.login === session.login);
      await ctx.reply(
        `👤 *Profil:*\n\n` +
        `👤 Ism: *${session.name}*\n` +
        `🔑 Login: ${session.login}`,
        { parse_mode: 'Markdown' }
      );
    } else {
      await ctx.reply('Tugmalardan foydalaning 👇', menus.teacher);
    }
    return;
  }

  // ══════════════ ADMIN menu ═══════════════════════════════════════════════
  if (role === 'admin' || role === 'manager') {
    if (text === '📊 Statistika') {
      await ctx.reply(
        `📊 *SAHIH Academy statistika:*\n\n` +
        `👨‍🎓 O'quvchilar: *15 ta*\n` +
        `👨‍🏫 O'qituvchilar: *4 ta*\n` +
        `📚 Kurslar: *7 ta*\n` +
        `💰 Oylik daromad: *~8 500 000 so'm*\n` +
        `📈 Davomat: *84%*`,
        { parse_mode: 'Markdown' }
      );
    } else if (text === '📢 Broadcast') {
      setSession(chatId, { ...session, state: 'waiting_broadcast' });
      await ctx.reply('📢 Broadcast xabarini kiriting:\n_(barcha foydalanuvchilarga yuboriladi)_', { parse_mode: 'Markdown', ...Markup.removeKeyboard() });
    } else {
      await ctx.reply('Tugmalardan foydalaning 👇', menus.admin);
    }
    return;
  }

  // Broadcast xabar
  if (session.state === 'waiting_broadcast') {
    const chats = readJSON(CHATS_FILE, []);
    const others = chats.filter(c => c.id !== chatId);
    const results = await Promise.allSettled(
      others.map(c => bot.telegram.sendMessage(c.id, text, { parse_mode: 'Markdown' }))
    );
    const ok = results.filter(r => r.status === 'fulfilled').length;
    setSession(chatId, { ...session, state: 'logged_in' });
    await ctx.reply(
      `✅ Xabar *${ok}/${others.length}* ta foydalanuvchiga yuborildi.`,
      { parse_mode: 'Markdown', ...menus.admin }
    );
    return;
  }
});

// ─── Internal HTTP server ─────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  if (req.method === 'GET' && req.url === '/stats') {
    res.end(JSON.stringify({ running: true, chats: readJSON(CHATS_FILE, []), history: readJSON(HISTORY_FILE, []) }));
    return;
  }
  if (req.method === 'POST' && req.url === '/notify') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', async () => {
      try {
        const { chatId, message } = JSON.parse(body);
        await bot.telegram.sendMessage(chatId, message, { parse_mode: 'Markdown' });
        res.end(JSON.stringify({ ok: true }));
      } catch (e) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  if (req.method === 'POST' && req.url === '/broadcast') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', async () => {
      const { message } = JSON.parse(body);
      const chats = readJSON(CHATS_FILE, []);
      const results = await Promise.allSettled(chats.map(c => bot.telegram.sendMessage(c.id, message, { parse_mode: 'Markdown' })));
      const ok = results.filter(r => r.status === 'fulfilled').length;
      const history = readJSON(HISTORY_FILE, []);
      history.unshift({ message, sentAt: new Date().toISOString(), totalSent: ok, total: chats.length });
      writeJSON(HISTORY_FILE, history.slice(0, 50));
      res.end(JSON.stringify({ ok, total: chats.length }));
    });
    return;
  }
  res.writeHead(404); res.end();
});

server.listen(3001, '127.0.0.1', () => console.log('🔗 Admin API: http://localhost:3001'));

// ─── Launch ───────────────────────────────────────────────────────────────────
console.log('\n🤖 SAHIH Academy Telegram boti ishga tushmoqda...');
bot.launch({ allowedUpdates: ['message'] })
  .then(() => {
    const accs = getAccounts();
    console.log(`✅ Bot ishlamoqda! ${accs.length} ta akkaunt yuklandi.\n`);
  })
  .catch(e => { console.error('❌ Bot xatosi:', e.message); process.exit(1); });

process.once('SIGINT',  () => { bot.stop('SIGINT');  server.close(); });
process.once('SIGTERM', () => { bot.stop('SIGTERM'); server.close(); });
