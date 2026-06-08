"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, Eye, EyeOff, RefreshCw, X, Copy, Check, Loader2, UserPlus, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Account = {
  id: string;
  login: string;
  password: string;
  role: string;
  name: string;
  studentId: number | null;
  createdAt: string;
};

const ROLE_CONFIG: Record<string, { label: string; color: string }> = {
  admin:   { label: "Administrator", color: "bg-blue-100 text-blue-700" },
  manager: { label: "Menejer",       color: "bg-purple-100 text-purple-700" },
  teacher: { label: "O'qituvchi",    color: "bg-green-100 text-green-700" },
  parent:  { label: "Ota-ona",       color: "bg-orange-100 text-orange-700" },
  student: { label: "O'quvchi",      color: "bg-teal-100 text-teal-700" },
};

const genPassword = () => {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
};

export default function AccountsPage() {
  const [accounts, setAccounts]     = useState<Account[]>([]);
  const [loading, setLoading]       = useState(true);
  const [showAdd, setShowAdd]       = useState(false);
  const [saving, setSaving]         = useState(false);
  const [showPass, setShowPass]     = useState<Record<string, boolean>>({});
  const [copied, setCopied]         = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [currentRole, setCurrentRole] = useState<string>("admin");
  const [newAcc, setNewAcc]         = useState({
    name: "", login: "", password: genPassword(), role: "teacher", studentId: "", phone: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await fetch("/api/accounts"); setAccounts(await r.json()); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    load();
    fetch("/api/me").then(r => r.ok ? r.json() : null).then(d => { if (d) setCurrentRole(d.role); });
  }, [load]);

  const isManager = currentRole === "manager";
  const creatableRoles = isManager
    ? { teacher: ROLE_CONFIG.teacher, parent: ROLE_CONFIG.parent, student: ROLE_CONFIG.student }
    : ROLE_CONFIG;

  const students  = accounts.filter((a) => a.role === "student");
  const getLinked = (acc: Account) => {
    if (acc.role === "parent" && acc.studentId) {
      return students.find((s) => s.studentId === acc.studentId);
    }
    if (acc.role === "student" && acc.studentId) {
      return accounts.find((a) => a.role === "parent" && a.studentId === acc.studentId);
    }
    return null;
  };

  const create = async () => {
    if (!newAcc.name || !newAcc.login || !newAcc.password) return;
    setSaving(true);
    try {
      const r = await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newAcc, studentId: newAcc.studentId ? Number(newAcc.studentId) : null, phone: newAcc.phone || undefined }),
      });
      const data = await r.json();
      if (data.error) { alert(data.error); return; }
      setAccounts((prev) => [...prev, data]);
      setShowAdd(false);
      setNewAcc({ name: "", login: "", password: genPassword(), role: "student", studentId: "", phone: "" });
    } finally { setSaving(false); }
  };

  const remove = async (id: string) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await fetch(`/api/accounts/${id}`, { method: "DELETE" });
    setAccounts((prev) => prev.filter((a) => a.id !== id));
  };

  const copy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 1500);
  };

  const filtered = filterRole ? accounts.filter((a) => a.role === filterRole) : accounts;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-primary">Akkauntlar</h1>
          <p className="text-slate-500 text-sm">Login va parollarni boshqarish</p>
        </div>
        <div className="flex gap-2">
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-gold bg-white">
            <option value="">Barcha rollar</option>
            {Object.entries(ROLE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <button onClick={() => setShowAdd(true)}
            className="bg-gold text-primary font-bold text-sm px-4 py-2.5 rounded-xl shadow-gold hover:bg-gold-light flex items-center gap-2">
            <UserPlus size={15} /> Yangi akkaunt
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-6">
        {Object.entries(ROLE_CONFIG).map(([role, cfg]) => (
          <div key={role} className="bg-white rounded-2xl border border-slate-100 p-4 text-center">
            <div className="text-xl font-black text-primary">{accounts.filter((a) => a.role === role).length}</div>
            <div className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 inline-block", cfg.color)}>{cfg.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <span className="text-xs font-bold text-primary uppercase tracking-wide">{filtered.length} ta akkaunt</span>
          <button onClick={load}><RefreshCw size={14} className={cn("text-slate-400", loading && "animate-spin")} /></button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
            <Loader2 size={18} className="animate-spin" /> Yuklanmoqda...
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filtered.map((acc) => {
              const cfg     = ROLE_CONFIG[acc.role];
              const passKey = `pass-${acc.id}`;
              const linked  = getLinked(acc);
              return (
                <div key={acc.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50/60">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-primary text-sm">{acc.name}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-slate-400 font-mono">{acc.login}</span>
                      <button onClick={() => copy(acc.login, `login-${acc.id}`)} className="text-slate-300 hover:text-slate-500">
                        {copied === `login-${acc.id}` ? <Check size={11} className="text-green-500" /> : <Copy size={11} />}
                      </button>
                    </div>
                    {linked && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <Link2 size={10} className="text-slate-400" />
                        <span className="text-[11px] text-slate-400">
                          {acc.role === "parent" ? "Farzand" : "Ota-ona"}: <strong>{linked.name}</strong>
                        </span>
                      </div>
                    )}
                  </div>

                  <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded-full hidden sm:inline-block flex-shrink-0", cfg?.color)}>
                    {cfg?.label}
                  </span>

                  <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 flex-shrink-0">
                    <span className="text-xs font-mono text-slate-600 w-20 truncate">
                      {showPass[passKey] ? acc.password : "••••••••"}
                    </span>
                    <button onClick={() => setShowPass((p) => ({ ...p, [passKey]: !p[passKey] }))} className="text-slate-400 hover:text-slate-600">
                      {showPass[passKey] ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                    <button onClick={() => copy(acc.password, passKey)} className="text-slate-400 hover:text-slate-600">
                      {copied === passKey ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
                    </button>
                  </div>

                  {!["1","2","3","4","5"].includes(acc.id) && (
                    <button onClick={() => remove(acc.id)} className="text-slate-300 hover:text-red-400 p-1 rounded-lg hover:bg-red-50 flex-shrink-0">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-primary text-lg">Yangi akkaunt</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} className="text-slate-400" /></button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Ism Familiya *</label>
                <input value={newAcc.name} onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })}
                  placeholder="Abdulloh Rahimov"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Login *</label>
                  <input value={newAcc.login} onChange={(e) => setNewAcc({ ...newAcc, login: e.target.value.toLowerCase().replace(/\s/g, "") })}
                    placeholder="abdulloh1"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-gold" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Rol *</label>
                  <select value={newAcc.role} onChange={(e) => setNewAcc({ ...newAcc, role: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold">
                    {Object.entries(creatableRoles).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Parol *</label>
                <div className="flex gap-2">
                  <input value={newAcc.password} onChange={(e) => setNewAcc({ ...newAcc, password: e.target.value })}
                    className="flex-1 px-3 py-2.5 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-gold" />
                  <button onClick={() => setNewAcc({ ...newAcc, password: genPassword() })}
                    className="px-3 py-2.5 border border-slate-200 rounded-xl text-xs text-slate-500 hover:bg-slate-50">
                    🔀
                  </button>
                </div>
              </div>

              {newAcc.role === "parent" && (
                <div>
                  <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Telefon raqami</label>
                  <input
                    value={newAcc.phone}
                    onChange={(e) => setNewAcc({ ...newAcc, phone: e.target.value })}
                    placeholder="+998 90 123 45 67"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold"
                  />
                </div>
              )}

              {(newAcc.role === "student" || newAcc.role === "parent") && (
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
                  <label className="block text-xs font-bold text-blue-700 mb-2 flex items-center gap-1">
                    <Link2 size={12} />
                    {newAcc.role === "parent" ? "Qaysi o'quvchining ota-onasi?" : "O'quvchi ID"}
                  </label>
                  {newAcc.role === "parent" ? (
                    <select value={newAcc.studentId} onChange={(e) => setNewAcc({ ...newAcc, studentId: e.target.value })}
                      className="w-full px-3 py-2.5 border border-blue-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                      <option value="">— Tanlang —</option>
                      {students.map((s) => (
                        <option key={s.id} value={s.studentId ?? ""}>{s.name} (ID: {s.studentId})</option>
                      ))}
                    </select>
                  ) : (
                    <input type="number" value={newAcc.studentId} onChange={(e) => setNewAcc({ ...newAcc, studentId: e.target.value })}
                      placeholder="O'quvchi ID raqami"
                      className="w-full px-3 py-2.5 border border-blue-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white" />
                  )}
                  <p className="text-[11px] text-blue-600 mt-1">
                    {newAcc.role === "parent"
                      ? "Ota-ona kirganida farzandining ma'lumotlarini ko'radi"
                      : "O'quvchi kirganida o'z ma'lumotlarini ko'radi"}
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowAdd(false)} className="flex-1 border border-slate-200 text-slate-600 font-semibold py-2.5 rounded-xl text-sm">Bekor</button>
              <button onClick={create} disabled={saving}
                className="flex-1 bg-gold text-primary font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-60">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Yaratish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
