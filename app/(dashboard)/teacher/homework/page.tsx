"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, X, Calendar, CheckCircle, AlertCircle, Loader2, Trash2 } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

type Group = { id: string; name: string; studentLogins: string[]; };
type HW    = { id: string; groupId: string; title: string; description: string; dueDate: string; createdAt: string; };

export default function TeacherHomeworkPage() {
  const [groups, setGroups]     = useState<Group[]>([]);
  const [homeworks, setHomeworks] = useState<HW[]>([]);
  const [groupId, setGroupId]   = useState("");
  const [myLogin, setMyLogin]   = useState("");
  const [loading, setLoading]   = useState(true);
  const [showAdd, setShowAdd]   = useState(false);
  const [saving, setSaving]     = useState(false);
  const [newHW, setNewHW]       = useState({ title: "", description: "", dueDate: "" });

  const loadHW = useCallback(async (gid: string) => {
    if (!gid) return;
    const data = await fetch(`/api/homework?groupId=${gid}`).then(r => r.json());
    setHomeworks(data);
  }, []);

  useEffect(() => {
    const init = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me) return;
      setMyLogin(me.login);
      const gr = await fetch(`/api/groups?teacher=${me.login}`).then(r => r.json());
      setGroups(gr);
      if (gr.length > 0) {
        setGroupId(gr[0].id);
        await loadHW(gr[0].id);
      }
      setLoading(false);
    };
    init();
  }, [loadHW]);

  useEffect(() => { if (groupId) loadHW(groupId); }, [groupId, loadHW]);

  const addHomework = async () => {
    if (!newHW.title || !newHW.dueDate || !groupId) return;
    setSaving(true);
    try {
      const r = await fetch("/api/homework", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId, teacherLogin: myLogin, ...newHW }),
      });
      const saved = await r.json();
      setHomeworks(prev => [saved, ...prev]);
      setNewHW({ title: "", description: "", dueDate: "" });
      setShowAdd(false);
    } finally { setSaving(false); }
  };

  const deleteHW = async (id: string) => {
    await fetch(`/api/homework?id=${id}`, { method: "DELETE" });
    setHomeworks(prev => prev.filter(h => h.id !== id));
  };

  const currentGroup = groups.find(g => g.id === groupId);

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-slate-400 gap-2">
      <Loader2 size={18} className="animate-spin" /> Yuklanmoqda...
    </div>
  );

  if (groups.length === 0) return (
    <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
      <div className="text-4xl mb-3">📭</div>
      <p className="text-slate-400 text-sm">Sizga hali guruh tayinlanmagan</p>
    </div>
  );

  const overdue = homeworks.filter(h => new Date(h.dueDate) < new Date());
  const active  = homeworks.filter(h => new Date(h.dueDate) >= new Date());

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-primary">Uy vazifalari</h1>
          <p className="text-slate-500 text-sm">Topshiriqlar boshqaruvi</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="bg-gold text-primary font-bold text-sm px-4 py-2.5 rounded-xl shadow-gold hover:bg-gold-light flex items-center gap-2">
          <Plus size={15} /> Yangi topshiriq
        </button>
      </div>

      {/* Group select */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 mb-5 flex gap-3 items-center">
        <label className="text-xs font-bold text-primary uppercase tracking-wide whitespace-nowrap">Guruh:</label>
        <select value={groupId} onChange={e => setGroupId(e.target.value)}
          className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold">
          {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Jami",          value: homeworks.length, color: "text-primary"    },
          { label: "Faol",          value: active.length,    color: "text-green-600"  },
          { label: "Muddati o'tgan",value: overdue.length,   color: "text-red-500"    },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-4 text-center">
            <div className={cn("text-2xl font-black", s.color)}>{s.value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {homeworks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
            <div className="text-4xl mb-3">📚</div>
            <div className="font-bold text-primary mb-1">Topshiriqlar yo'q</div>
            <button onClick={() => setShowAdd(true)} className="bg-gold text-primary font-bold text-sm px-4 py-2 rounded-xl mt-2">
              + Qo'shish
            </button>
          </div>
        ) : (
          homeworks.map(hw => {
            const isOverdue = new Date(hw.dueDate) < new Date();
            return (
              <div key={hw.id} className={cn("bg-white rounded-2xl border p-5 hover:shadow-card transition-all",
                isOverdue ? "border-red-100 bg-red-50/30" : "border-slate-100")}>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-[10px] font-semibold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                        {currentGroup?.name || "Guruh"}
                      </span>
                      {isOverdue ? (
                        <span className="text-[10px] font-semibold bg-red-50 text-red-500 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <AlertCircle size={9} /> Muddati o'tgan
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold bg-green-50 text-green-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle size={9} /> Faol
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-primary">{hw.title}</h4>
                    {hw.description && <p className="text-sm text-slate-500 mt-1">{hw.description}</p>}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="flex items-center gap-1 text-xs text-slate-400 mb-1">
                      <Calendar size={11} /> Muddat
                    </div>
                    <div className={cn("text-sm font-bold", isOverdue ? "text-red-500" : "text-primary")}>
                      {formatDate(hw.dueDate)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-400">
                    {currentGroup?.studentLogins.length || 0} o'quvchi uchun
                  </span>
                  <button onClick={() => deleteHW(hw.id)}
                    className="text-slate-300 hover:text-red-400 p-1 rounded-lg hover:bg-red-50 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-primary text-lg">Yangi topshiriq</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} className="text-slate-400" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Sarlavha *</label>
                <input value={newHW.title} onChange={e => setNewHW({ ...newHW, title: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold"
                  placeholder="Topshiriq nomi..." />
              </div>
              <div>
                <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Tavsif</label>
                <textarea value={newHW.description} onChange={e => setNewHW({ ...newHW, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold resize-none"
                  placeholder="Topshiriq tavsifi..." />
              </div>
              <div>
                <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Muddat *</label>
                <input type="date" value={newHW.dueDate} onChange={e => setNewHW({ ...newHW, dueDate: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowAdd(false)}
                className="flex-1 border border-slate-200 text-slate-600 font-semibold py-2.5 rounded-xl text-sm">Bekor</button>
              <button onClick={addHomework} disabled={saving}
                className="flex-1 bg-gold text-primary font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-60">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Qo'shish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
