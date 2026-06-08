"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, X, Users, BookOpen, Loader2, UserPlus, UserMinus } from "lucide-react";
import { cn } from "@/lib/utils";

type Group = {
  id: string; name: string; subject: string; teacherLogin: string;
  schedule: string; room: string; studentLogins: string[];
  maxStudents: number; priceMonthly: number; isActive: boolean; createdAt: string;
};
type Account = { id: string; login: string; name: string; role: string; };

const SUBJECTS: Record<string, string> = {
  english: "Ingliz tili", russian: "Rus tili", arabic: "Arab tili",
  math: "Matematika", other: "Boshqa",
};

export default function GroupsPage() {
  const [groups, setGroups]       = useState<Group[]>([]);
  const [accounts, setAccounts]   = useState<Account[]>([]);
  const [loading, setLoading]     = useState(true);
  const [showAdd, setShowAdd]     = useState(false);
  const [selected, setSelected]   = useState<Group | null>(null);
  const [saving, setSaving]       = useState(false);
  const [newGroup, setNewGroup]   = useState({
    name: "", subject: "english", teacherLogin: "", schedule: "", room: "", maxStudents: "15", priceMonthly: "450000",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [gr, ac] = await Promise.all([fetch("/api/groups"), fetch("/api/accounts")]);
      setGroups(await gr.json());
      setAccounts(await ac.json());
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const teachers = accounts.filter(a => a.role === "teacher");
  const students = accounts.filter(a => a.role === "student");

  const create = async () => {
    if (!newGroup.name || !newGroup.teacherLogin) return;
    setSaving(true);
    try {
      const r = await fetch("/api/groups", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newGroup, maxStudents: Number(newGroup.maxStudents) }),
      });
      const g = await r.json();
      setGroups(prev => [...prev, g]);
      setShowAdd(false);
      setNewGroup({ name: "", subject: "english", teacherLogin: "", schedule: "", room: "", maxStudents: "15", priceMonthly: "450000" });
    } finally { setSaving(false); }
  };

  const deleteGroup = async (id: string) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await fetch(`/api/groups/${id}`, { method: "DELETE" });
    setGroups(prev => prev.filter(g => g.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const toggleStudent = async (group: Group, studentLogin: string) => {
    const has = group.studentLogins.includes(studentLogin);
    const updated = has
      ? group.studentLogins.filter(l => l !== studentLogin)
      : [...group.studentLogins, studentLogin];
    const r = await fetch(`/api/groups/${group.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentLogins: updated }),
    });
    const g = await r.json();
    setGroups(prev => prev.map(x => x.id === g.id ? g : x));
    setSelected(g);
  };

  const getTeacherName = (login: string) => accounts.find(a => a.login === login)?.name || login;
  const getStudentName = (login: string) => accounts.find(a => a.login === login)?.name || login;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-primary">Guruhlar</h1>
          <p className="text-slate-500 text-sm">Guruhlarni boshqarish va o'qituvchi tayinlash</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="bg-gold text-primary font-bold text-sm px-4 py-2.5 rounded-xl shadow-gold hover:bg-gold-light flex items-center gap-2">
          <Plus size={15} /> Yangi guruh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Jami guruhlar",    value: groups.length,                          color: "text-primary" },
          { label: "Faol guruhlar",    value: groups.filter(g => g.isActive).length,  color: "text-green-600" },
          { label: "Jami o'quvchilar", value: groups.reduce((s, g) => s + g.studentLogins.length, 0), color: "text-gold" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-4 text-center">
            <div className={cn("text-2xl font-black", s.color)}>{s.value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Groups list */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400 gap-2">
          <Loader2 size={18} className="animate-spin" /> Yuklanmoqda...
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {groups.map(g => (
            <div key={g.id} className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-card transition-all cursor-pointer"
              onClick={() => setSelected(g)}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-primary">{g.name}</h3>
                  <span className="text-[11px] text-slate-400">{SUBJECTS[g.subject] || g.subject}</span>
                </div>
                <button onClick={e => { e.stopPropagation(); deleteGroup(g.id); }}
                  className="text-slate-300 hover:text-red-400 p-1 rounded-lg hover:bg-red-50">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="space-y-1 text-xs text-slate-500 mb-3">
                <div>👨‍🏫 {getTeacherName(g.teacherLogin)}</div>
                {g.schedule && <div>📅 {g.schedule}</div>}
                {g.room && <div>🚪 {g.room}-xona</div>}
                {g.priceMonthly > 0 && (
                  <div className="font-semibold text-gold">💰 {g.priceMonthly.toLocaleString("uz-UZ")} so'm/oy</div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Users size={12} /> {g.studentLogins.length}/{g.maxStudents}
                </div>
                <div className="h-1.5 flex-1 mx-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gold rounded-full"
                    style={{ width: `${Math.min((g.studentLogins.length / g.maxStudents) * 100, 100)}%` }} />
                </div>
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full",
                  g.isActive ? "bg-green-50 text-green-600" : "bg-slate-100 text-slate-400")}>
                  {g.isActive ? "Faol" : "Nofaol"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Group Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-primary text-lg">Yangi guruh</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} className="text-slate-400" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Guruh nomi *</label>
                <input value={newGroup.name} onChange={e => setNewGroup({ ...newGroup, name: e.target.value })}
                  placeholder="Ingliz tili A1 - 1-guruh"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Fan</label>
                  <select value={newGroup.subject} onChange={e => setNewGroup({ ...newGroup, subject: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold">
                    {Object.entries(SUBJECTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Max o'quvchi</label>
                  <input type="number" value={newGroup.maxStudents} onChange={e => setNewGroup({ ...newGroup, maxStudents: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Oylik to'lov (so'm)</label>
                <input type="number" value={newGroup.priceMonthly} onChange={e => setNewGroup({ ...newGroup, priceMonthly: e.target.value })}
                  placeholder="450000"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
              </div>
              <div>
                <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">O'qituvchi *</label>
                <select value={newGroup.teacherLogin} onChange={e => setNewGroup({ ...newGroup, teacherLogin: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold">
                  <option value="">— Tanlang —</option>
                  {teachers.map(t => <option key={t.login} value={t.login}>{t.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Jadval</label>
                  <input value={newGroup.schedule} onChange={e => setNewGroup({ ...newGroup, schedule: e.target.value })}
                    placeholder="Du, Cho, Ju 09:00–10:30"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Xona</label>
                  <input value={newGroup.room} onChange={e => setNewGroup({ ...newGroup, room: e.target.value })}
                    placeholder="101"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowAdd(false)}
                className="flex-1 border border-slate-200 text-slate-600 font-semibold py-2.5 rounded-xl text-sm">Bekor</button>
              <button onClick={create} disabled={saving}
                className="flex-1 bg-gold text-primary font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-60">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Yaratish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Group Detail Modal — manage students */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
              <div>
                <h3 className="font-black text-primary text-lg">{selected.name}</h3>
                <p className="text-sm text-slate-400">👨‍🏫 {getTeacherName(selected.teacherLogin)}</p>
              </div>
              <button onClick={() => setSelected(null)}><X size={20} className="text-slate-400" /></button>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Users size={15} className="text-slate-400" />
                <span className="text-sm font-bold text-primary">
                  O'quvchilar ({selected.studentLogins.length}/{selected.maxStudents})
                </span>
              </div>

              {/* Current students */}
              {selected.studentLogins.length > 0 && (
                <div className="space-y-2 mb-5">
                  {selected.studentLogins.map(login => (
                    <div key={login} className="flex items-center gap-3 p-3 bg-green-50 rounded-xl">
                      <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-xs">
                        {getStudentName(login).slice(0, 1)}
                      </div>
                      <span className="flex-1 font-semibold text-primary text-sm">{getStudentName(login)}</span>
                      <button onClick={() => toggleStudent(selected, login)}
                        className="text-red-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50">
                        <UserMinus size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add students */}
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-bold text-primary uppercase tracking-wide mb-3">O'quvchi qo'shish</p>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {students.filter(s => !selected.studentLogins.includes(s.login)).map(s => (
                    <div key={s.login} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-slate-300 flex items-center justify-center text-white font-bold text-xs">
                        {s.name.slice(0, 1)}
                      </div>
                      <span className="flex-1 font-semibold text-primary text-sm">{s.name}</span>
                      <button onClick={() => toggleStudent(selected, s.login)}
                        className="text-green-500 hover:text-green-700 p-1 rounded-lg hover:bg-green-50">
                        <UserPlus size={15} />
                      </button>
                    </div>
                  ))}
                  {students.filter(s => !selected.studentLogins.includes(s.login)).length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-4">Barcha o'quvchilar qo'shilgan</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
