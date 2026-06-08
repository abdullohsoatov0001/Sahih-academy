"use client";

import { useState, useEffect } from "react";
import { Plus, X, Loader2, Users } from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";

const SUBJECT_LABEL: Record<string, string> = {
  english: "Ingliz tili", russian: "Rus tili", arabic: "Arab tili",
  math: "Matematika", other: "Boshqa",
};
const SUBJECT_EMOJI: Record<string, string> = {
  english: "🇬🇧", russian: "🇷🇺", arabic: "🕌", math: "📐", other: "📚",
};

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [groups,   setGroups]   = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const [showAdd,  setShowAdd]  = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [newT, setNewT]         = useState({ name: "", login: "", password: "" });
  const [error, setError]       = useState("");

  const load = async () => {
    setLoading(true);
    const [accs, grps] = await Promise.all([
      fetch("/api/accounts").then(r => r.json()),
      fetch("/api/groups").then(r => r.json()),
    ]);
    setTeachers(accs.filter((a: any) => a.role === "teacher"));
    setGroups(grps);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const teacherGroups = (login: string) => groups.filter(g => g.teacherLogin === login);

  const addTeacher = async () => {
    if (!newT.name || !newT.login || !newT.password) { setError("Barcha maydonlarni to'ldiring"); return; }
    setSaving(true); setError("");
    const res = await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newT, role: "teacher" }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error || "Xato"); setSaving(false); return; }
    setNewT({ name: "", login: "", password: "" });
    setShowAdd(false);
    load();
    setSaving(false);
  };

  const deleteTeacher = async (id: string) => {
    await fetch(`/api/accounts/${id}`, { method: "DELETE" });
    setSelected(null);
    load();
  };

  if (loading) return (
    <div className="flex items-center justify-center py-28 text-slate-400 gap-2">
      <Loader2 size={20} className="animate-spin" /> Yuklanmoqda...
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-primary">O'qituvchilar</h1>
          <p className="text-slate-500 text-sm">{teachers.length} ta o'qituvchi</p>
        </div>
        <button onClick={() => { setShowAdd(true); setError(""); }}
          className="bg-gold text-primary font-bold text-sm px-5 py-2.5 rounded-xl shadow-gold hover:-translate-y-0.5 transition-all flex items-center gap-2">
          <Plus size={16} /> O'qituvchi qo'shish
        </button>
      </div>

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-black text-primary">Yangi o'qituvchi</h2>
              <button onClick={() => setShowAdd(false)}><X size={18} className="text-slate-400 hover:text-slate-600" /></button>
            </div>
            <div className="space-y-3">
              <input placeholder="Ism familya" value={newT.name}
                onChange={e => setNewT(p => ({ ...p, name: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-gold" />
              <input placeholder="Login" value={newT.login}
                onChange={e => setNewT(p => ({ ...p, login: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-gold" />
              <input placeholder="Parol" value={newT.password}
                onChange={e => setNewT(p => ({ ...p, password: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-gold" />
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <button onClick={addTeacher} disabled={saving}
                className="w-full bg-gold text-primary font-bold py-2.5 rounded-xl hover:bg-gold-light transition-all disabled:opacity-60">
                {saving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {teachers.map(t => {
          const tGroups = teacherGroups(t.login);
          const subjects = [...new Set(tGroups.map((g: any) => g.subject))];
          return (
            <div key={t.id} onClick={() => setSelected(t)}
              className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-card hover:border-gold/30 cursor-pointer transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white font-black text-base flex-shrink-0", getAvatarColor(t.name))}>
                  {getInitials(t.name)}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-primary truncate">{t.name}</div>
                  <div className="text-xs text-slate-400 font-mono">{t.login}</div>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap mb-3">
                {subjects.length > 0 ? subjects.map((s: any) => (
                  <span key={s} className="text-[10px] font-bold bg-gold-pale text-gold px-2 py-0.5 rounded-full">
                    {SUBJECT_EMOJI[s]} {SUBJECT_LABEL[s] || s}
                  </span>
                )) : <span className="text-xs text-slate-300">Fan belgilanmagan</span>}
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Users size={12} /> {tGroups.length} ta guruh, {tGroups.reduce((s: number, g: any) => s + (g.studentLogins || []).length, 0)} o'quvchi
              </div>
            </div>
          );
        })}
        {teachers.length === 0 && (
          <div className="col-span-3 py-16 text-center text-slate-400 text-sm">O'qituvchilar yo'q</div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white font-black", getAvatarColor(selected.name))}>
                  {getInitials(selected.name)}
                </div>
                <div>
                  <h2 className="font-black text-primary">{selected.name}</h2>
                  <p className="text-xs text-slate-400">{selected.login}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)}><X size={18} className="text-slate-400" /></button>
            </div>
            <div className="mb-4">
              <div className="text-sm font-bold text-primary mb-2">Guruhlari:</div>
              {teacherGroups(selected.login).length === 0 ? (
                <p className="text-slate-400 text-sm">Guruh tayinlanmagan</p>
              ) : (
                <div className="space-y-2">
                  {teacherGroups(selected.login).map((g: any) => (
                    <div key={g.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2">
                      <div>
                        <div className="font-semibold text-primary text-sm">{g.name}</div>
                        <div className="text-xs text-slate-400">{g.schedule || "—"}</div>
                      </div>
                      <span className="text-xs font-bold text-slate-500">{(g.studentLogins || []).length} o'q</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button onClick={() => { if (confirm(`${selected.name} ni o'chirish?`)) deleteTeacher(selected.id); }}
              className="w-full text-red-500 border border-red-200 font-semibold text-sm py-2.5 rounded-xl hover:bg-red-50 transition-all">
              O'chirish
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
