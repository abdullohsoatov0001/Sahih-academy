// Auth
const getToken = () => localStorage.getItem('sahih_token');
const getUser = () => { try { return JSON.parse(localStorage.getItem('sahih_user')); } catch { return null; } };

function requireAuth() {
  const token = getToken();
  const user = getUser();
  if (!token || !user) { window.location.href = '/login.html'; return null; }
  return user;
}

function logout() {
  localStorage.removeItem('sahih_token');
  localStorage.removeItem('sahih_user');
  window.location.href = '/login.html';
}

async function api(path, options = {}) {
  const token = getToken();
  const res = await fetch('/api' + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(options.headers || {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  if (res.status === 401) { logout(); return null; }
  return res;
}

// Toast
function toast(msg, type = 'success') {
  const container = document.getElementById('toast') || (() => {
    const el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); return el;
  })();
  const el = document.createElement('div');
  el.className = 'toast-msg ' + type;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// Sidebar active state
function setSidebarActive() {
  const path = window.location.pathname;
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
    const href = item.getAttribute('href');
    if (href && path.endsWith(href.split('/').pop())) item.classList.add('active');
  });
}

// Sidebar mobile toggle
function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const btn = document.getElementById('hamburgerBtn');
  if (btn) btn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('open');
  });
  if (overlay) overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  });
}

// Format helpers
function fmtNum(n) { return new Intl.NumberFormat('uz').format(n); }
function fmtMoney(n) { return new Intl.NumberFormat('uz').format(n) + ' so\'m'; }
function fmtDate(d) { if (!d) return '—'; return new Date(d).toLocaleDateString('ru', { day:'2-digit', month:'2-digit', year:'numeric' }); }

// Init user display
function initUserDisplay() {
  const user = getUser();
  if (!user) return;
  const nameEl = document.getElementById('sidebarUserName');
  const roleEl = document.getElementById('sidebarUserRole');
  const initEl = document.getElementById('sidebarUserInit');
  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) roleEl.textContent = user.role === 'admin' ? 'Administrator' : user.role === 'teacher' ? 'O\'qituvchi' : 'O\'quvchi';
  if (initEl) initEl.textContent = user.name.charAt(0).toUpperCase();
}

// Subject labels
const subjectLabel = { english: 'Ingliz tili', russian: 'Rus tili', arabic: 'Arab tili', mathematics: 'Matematika' };
const subjectEmoji = { english: '🇬🇧', russian: '🇷🇺', arabic: '📖', mathematics: '📐' };

// Modal helpers
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
