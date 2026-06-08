"use client";

import { useState, useEffect } from "react";
import { Search, Plus, Phone, X, Loader2, Users } from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";

type Student = {
  id: string; login: string; name: string; role: string;
  studentId: number | null; createdAt: string;
};
type Parent = {
  id: string; login: string; name: string; role: string;
  studentId: number | null; phone?: string;
};
type Group = {
  id: string; name: string; subject: string; teacherLogin: string;
  schedule: string; studentLogins: string[];
};

const SUBJECT_LABEL: Record<string, string> = {
  english: "Ingliz tili", russian: "Rus tili", arabic: "Arab tili",
  math: "Matematika", other: "Boshqa",
};
const SUBJECT_COLOR: Record<string, string> = {
  english: "bg-blue-50 text-blue-700",
  russian: "bg-red-50 text-red-700",
  arabic:  "bg-green-50 text-green-700",
  math:    "bg-purple-50 text-purple-700",
  other:   "bg-slate-100 text-slate-600",
};

function genPassword() {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [parents,  setParents]  = useState<Parent[]>([]);
  const [groups,   setGroups]   = useState<Group[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [selected, setSelected] = useState<Student | null>(null);
  const [showAdd,  setShowAdd]  = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState("");
  const [newS, setNewS] = useState({
    name: "", login: "", password: genPassword(), studentId: "",
  });

  const load = async () => {
    setLoading(true);
    const [accs, grps] = await Promise.all([
      fetch("/api/accounts").then(r => r.json()),
      fetch("/api/groups").then(r => r.json()),
    ]);
    setStudents(accs.filter((a: any) => a.role === "student"));
    setParents(accs.filter((a: any) => a.role === "parent"));
    setGroups(grps);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const studentGroups = (login: string) => groups.filter(g => (g.studentLogins || []).includes(login));
  const studentParent = (s: Student) => parents.find(p => Number(p.studentId) === Number(s.studentId));

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    return !q || s.name.toLowerCase().includes(q) || s.login.toLowerCase().includes(q);
  });

  const addStudent = async () => {
    if (!newS.name || !newS.login || !newS.password) { setError("Ism, login va parol majburiy"); return; }
    setSaving(true); setError("");
    const res = await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newS.name, login: newS.login, password: newS.password,
        role: "student", studentId: newS.studentId || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error || "Xato yuz berdi"); setSaving(false); return; }
    setNewS({ name: "", login: "", password: genPassword(), studentId: "" });
    setShowAdd(false);
    setSaving(false);
    load();
  };

  const deleteStudent = async (id: string) => {
    if (!confirm("O'quvchini o'chirish?")) return;
    await fetch(`/api/accounts/${id}`, { method: "DELETE" });
    setSelected(null);
    load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-black text-primary">O'quvchilar</h1>
          <p className="text-slate-500 text-sm">{students.length} ta o'quvchi ro'yxatda</p>
        </div>
        <button onClick={() => { setShowAdd(true); setError(""); }}
          className="bg-gold text-primary font-bold text-sm px-4 py-2.5 rounded-xl shadow-gold hover:bg-gold-light flex items-center gap-2">
          <Plus size={15} /> Yangi o'quvchi
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-white rounded-xl border border-slate-100 p-4 text-center">
          <div className="text-2xl font-black text-blue-700">{students.length}</div>
          <div className="text-xs text-slate-400">Jami</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-4 text-center">
          <div className="text-2xl font-black text-green-700">
            {students.filter(s => studentGroups(s.login).length > 0).length}
          </div>
          <div className="text-xs text-slate-400">Guruhda</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-4 text-center">
          <div className="text-2xl font-black text-gold">
            {students.filter(s => studentParent(s)).length}
          </div>
          <div className="text-xs text-slate-400">Ota-ona ulangan</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="flex flex-wrap gap-3 p-4 border-b border-slate-100">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Ism yoki login..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
            <Loader2 size={20} className="animate-spin" /> Yuklanmoqda...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                  <th className="text-left px-5 py-3 font-semibold">#</th>
                  <th className="text-left px-4 py-3 font-semibold">O'quvchi</th>
                  <th className="text-left px-4 py-3 font-semibold">Ota-onasi</th>
                  <th className="text-left px-4 py-3 font-semibold">Guruhlar</th>
                  <th className="text-left px-4 py-3 font-semibold">Qo'shilgan</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, idx) => {
                  const sGroups = studentGroups(s.login);
                  const parent  = studentParent(s);
                  return (
                    <tr key={s.id} className="border-t border-slate-50 hover:bg-slate-50/70 cursor-pointer transition-colors"
                      onClick={() => setSelected(s)}>
                      <td className="px-5 py-3 text-slate-400 text-xs">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0", getAvatarColor(s.name))}>
                            {getInitials(s.name)}
                          </div>
                          <div>
                            <div className="font-semibold text-primary text-sm">{s.name}</div>
                            <div className="text-xs text-slate-400 font-mono">{s.login}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {parent ? (
                          <>
                            <div className="text-sm text-slate-700">{parent.name}</div>
                            {parent.phone && (
                              <a href={`tel:${parent.phone.replace(/\s/g,"")}`} onClick={e => e.stopPropagation()}
                                className="text-xs text-green-500 hover:underline">{parent.phone}</a>
                            )}
                          </>
                        ) : <span className="text-slate-300 text-xs">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 flex-wrap">
                          {sGroups.length > 0 ? sGroups.map(g => (
                            <span key={g.id} className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-full", SUBJECT_COLOR[g.subject] || "bg-slate-100 text-slate-600")}>
                              {g.name}
                            </span>
                          )) : <span className="text-xs text-slate-300">—</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{s.createdAt || "—"}</td>
                      <td className="px-4 py-3">
                        <button className="text-gold hover:text-gold-dark text-xs font-semibold"
                          onClick={e => { e.stopPropagation(); setSelected(s); }}>Ko'rish</button>
                      </td>
                    </tr>
                  );
                })}
                {!filtered.length && (
                  <tr><td colSpan={6} className="text-center py-12 text-slate-400">O'quvchilar topilmadi</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn("w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-base", getAvatarColor(selected.name))}>
                  {getInitials(selected.name)}
                </div>
                <div>
                  <h3 className="font-black text-primary text-lg">{selected.name}</h3>
                  <p className="text-xs text-slate-400 font-mono">{selected.login}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)}><X size={20} className="text-slate-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              {/* Info */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Login",       val: selected.login },
                  { label: "Qo'shilgan", val: selected.createdAt || "—" },
                  { label: "Student ID",  val: selected.studentId?.toString() || "—" },
                ].map(item => (
                  <div key={item.label} className="bg-slate-50 rounded-xl p-3">
                    <div className="text-xs text-slate-400 mb-0.5">{item.label}</div>
                    <div className="text-sm font-semibold text-primary">{item.val}</div>
                  </div>
                ))}
                {(() => {
                  const parent = studentParent(selected);
                  return parent ? (
                    <div className="bg-slate-50 rounded-xl p-3">
                      <div className="text-xs text-slate-400 mb-0.5">Ota-onasi</div>
                      <div className="text-sm font-semibold text-primary">{parent.name}</div>
                      {parent.phone && (
                        <a href={`tel:${parent.phone.replace(/\s/g,"")}`} className="text-xs text-green-500 hover:underline">{parent.phone}</a>
                      )}
                    </div>
                  ) : null;
                })()}
              </div>

              {/* Groups */}
              <div>
                <div className="text-sm font-bold text-primary mb-2 flex items-center gap-1">
                  <Users size={14} /> Guruhlar:
                </div>
                {studentGroups(selected.login).length === 0 ? (
                  <p className="text-sm text-slate-400 italic">Hali guruhga qo'shilmagan</p>
                ) : (
                  <div className="space-y-2">
                    {studentGroups(selected.login).map(g => (
                      <div key={g.id} className="flex items-center gap-3 bg-gold-pale rounded-xl p-3">
                        <span className="text-lg">📚</span>
                        <div className="flex-1">
                          <div className="font-semibold text-primary text-sm">{g.name}</div>
                          <div className="text-xs text-slate-400">{SUBJECT_LABEL[g.subject] || g.subject} · {g.schedule || "—"}</div>
                        </div>
                        <span className="text-xs text-slate-400">{(g.studentLogins||[]).length} o'q</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                {(() => {
                  const p = studentParent(selected);
                  return p?.phone ? (
                    <a href={`tel:${p.phone.replace(/\s/g,"")}`}
                      className="flex-1 bg-green-500 text-white font-bold py-2.5 rounded-xl text-sm text-center hover:bg-green-600 flex items-center justify-center gap-2">
                      <Phone size={14} /> Ota-onaga qo'ng'iroq
                    </a>
                  ) : null;
                })()}
                <button onClick={() => deleteStudent(selected.id)}
                  className="flex-1 border border-red-200 text-red-500 font-semibold py-2.5 rounded-xl text-sm hover:bg-red-50">
                  O'chirish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-primary text-lg">Yangi o'quvchi</h3>
              <button onClick={() => setShowAdd(false)}><X size={18} className="text-slate-400" /></button>
            </div>
            <div className="space-y-3">
              {[
                { key: "name",      label: "Ism Familiya *", ph: "To'liq ism" },
                { key: "login",     label: "Login *",         ph: "misol: ali123" },
                { key: "password",  label: "Parol *",         ph: "parol" },
                { key: "studentId", label: "Student ID",      ph: "raqam (ixtiyoriy)" },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">{f.label}</label>
                  <input value={(newS as any)[f.key]}
                    onChange={e => setNewS(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.ph}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
                </div>
              ))}
              {error && <p className="text-red-500 text-xs">{error}</p>}
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowAdd(false)}
                className="flex-1 border border-slate-200 text-slate-600 font-semibold py-2.5 rounded-xl hover:bg-slate-50 text-sm">
                Bekor
              </button>
              <button onClick={addStudent} disabled={saving}
                className="flex-1 bg-gold text-primary font-bold py-2.5 rounded-xl shadow-gold hover:bg-gold-light text-sm flex items-center justify-center gap-2 disabled:opacity-60">
                {saving && <Loader2 size={14} className="animate-spin" />} Qo'shish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
