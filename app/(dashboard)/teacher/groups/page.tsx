"use client";

import { useState, useEffect } from "react";
import { Users, X, Loader2 } from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";

type Group = {
  id: string; name: string; subject: string; teacherLogin: string;
  schedule: string; room: string; studentLogins: string[];
  maxStudents: number; isActive: boolean;
};
type Account = { login: string; name: string; role: string; };

const SUBJECTS: Record<string, string> = {
  english: "Ingliz tili", russian: "Rus tili", arabic: "Arab tili",
  math: "Matematika", other: "Boshqa",
};
const SUBJECT_EMOJI: Record<string, string> = {
  english: "🇬🇧", russian: "🇷🇺", arabic: "🕌", math: "📐", other: "📚",
};

export default function TeacherGroupsPage() {
  const [groups, setGroups]     = useState<Group[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState<Group | null>(null);
  const [myLogin, setMyLogin]   = useState("");

  useEffect(() => {
    const init = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me) return;
      setMyLogin(me.login);
      const [gr, ac] = await Promise.all([
        fetch(`/api/groups?teacher=${me.login}`).then(r => r.json()),
        fetch("/api/accounts").then(r => r.json()),
      ]);
      setGroups(gr);
      setAccounts(ac);
      setLoading(false);
    };
    init();
  }, []);

  const getName = (login: string) => accounts.find(a => a.login === login)?.name || login;

  const totalStudents = groups.reduce((s, g) => s + g.studentLogins.length, 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-primary">Guruhlarim</h1>
        <p className="text-slate-500 text-sm">Mening guruhlarim va o'quvchilar ro'yxati</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Guruhlar",         value: groups.length,                                   color: "text-primary" },
          { label: "Jami o'quvchilar", value: totalStudents,                                   color: "text-green-600" },
          { label: "Faol guruhlar",    value: groups.filter(g => g.isActive).length,           color: "text-gold" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-4 text-center">
            <div className={cn("text-2xl font-black", s.color)}>{s.value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400 gap-2">
          <Loader2 size={18} className="animate-spin" /> Yuklanmoqda...
        </div>
      ) : groups.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-slate-400 text-sm">Sizga hali guruh tayinlanmagan</p>
          <p className="text-slate-300 text-xs mt-1">Menejerga murojaat qiling</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {groups.map(g => {
            const pct = Math.round((g.studentLogins.length / g.maxStudents) * 100);
            return (
              <div key={g.id} className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-card transition-all cursor-pointer"
                onClick={() => setSelected(g)}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{SUBJECT_EMOJI[g.subject] || "📚"}</span>
                    <div>
                      <h3 className="font-bold text-primary">{g.name}</h3>
                      <span className="text-[10px] font-semibold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                        {SUBJECTS[g.subject] || g.subject}
                      </span>
                    </div>
                  </div>
                </div>
                {g.schedule && <p className="text-xs text-slate-400 mb-1">📅 {g.schedule}</p>}
                {g.room && <p className="text-xs text-slate-400 mb-3">🚪 {g.room}-xona</p>}

                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Users size={10} /> {g.studentLogins.length}/{g.maxStudents}
                    </span>
                    <span className="font-semibold text-primary">{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full", pct >= 90 ? "bg-red-400" : pct >= 70 ? "bg-gold" : "bg-green-400")}
                      style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="flex -space-x-2">
                  {g.studentLogins.slice(0, 6).map(login => (
                    <div key={login}
                      className={cn("w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-white font-bold text-[9px]", getAvatarColor(getName(login)))}>
                      {getInitials(getName(login))}
                    </div>
                  ))}
                  {g.studentLogins.length > 6 && (
                    <div className="w-7 h-7 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-slate-500 text-[9px] font-bold">
                      +{g.studentLogins.length - 6}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{SUBJECT_EMOJI[selected.subject] || "📚"}</span>
                <div>
                  <h3 className="font-black text-primary text-lg">{selected.name}</h3>
                  <p className="text-sm text-slate-400">{selected.schedule}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)}><X size={20} className="text-slate-400" /></button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Users size={15} className="text-slate-400" />
                <span className="text-sm font-bold text-primary">O'quvchilar ({selected.studentLogins.length})</span>
              </div>
              {selected.studentLogins.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-6">Guruhda o'quvchi yo'q</p>
              ) : (
                <div className="space-y-2">
                  {selected.studentLogins.map((login, idx) => (
                    <div key={login} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                      <span className="text-slate-400 text-sm w-5">{idx + 1}</span>
                      <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs", getAvatarColor(getName(login)))}>
                        {getInitials(getName(login))}
                      </div>
                      <span className="font-semibold text-primary text-sm">{getName(login)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
