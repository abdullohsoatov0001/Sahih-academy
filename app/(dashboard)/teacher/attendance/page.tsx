"use client";

import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Clock, AlertCircle, Send, Loader2 } from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";
import type { AttendanceStatus } from "@/types";

type Group   = { id: string; name: string; studentLogins: string[]; };
type Account = { id: string; login: string; name: string; role: string; studentId: number | null; };

const STATUS_CONFIG: Record<AttendanceStatus, { label: string; icon: React.ElementType; active: string; bg: string }> = {
  present: { label: "Keldi",    icon: CheckCircle, active: "bg-green-500 text-white border-green-500",  bg: "text-green-600" },
  absent:  { label: "Kelmadi",  icon: XCircle,     active: "bg-red-500 text-white border-red-500",      bg: "text-red-500"   },
  late:    { label: "Kechikdi", icon: Clock,        active: "bg-amber-500 text-white border-amber-500", bg: "text-amber-600" },
  excused: { label: "Sababli",  icon: AlertCircle,  active: "bg-slate-500 text-white border-slate-500", bg: "text-slate-500" },
};

export default function TeacherAttendancePage() {
  const [groups, setGroups]         = useState<Group[]>([]);
  const [accounts, setAccounts]     = useState<Account[]>([]);
  const [groupId, setGroupId]       = useState("");
  const [myLogin, setMyLogin]       = useState("");
  const [date, setDate]             = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [saving, setSaving]         = useState(false);
  const [result, setResult]         = useState<{ notified: number; total: number } | null>(null);
  const [loading, setLoading]       = useState(true);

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
      if (gr.length > 0) setGroupId(gr[0].id);
      setLoading(false);
    };
    init();
  }, []);

  const currentGroup  = groups.find(g => g.id === groupId);
  const groupStudents = (currentGroup?.studentLogins || []).map(login => {
    const acc = accounts.find(a => a.login === login);
    return { login, name: acc?.name || login, studentId: acc?.studentId ?? null };
  });

  const setStatus = (login: string, status: AttendanceStatus) => {
    setAttendance(prev => ({ ...prev, [login]: status }));
    setResult(null);
  };
  const markAll = (status: AttendanceStatus) => {
    const all: Record<string, AttendanceStatus> = {};
    groupStudents.forEach(s => { all[s.login] = status; });
    setAttendance(all);
    setResult(null);
  };

  const save = async () => {
    if (!currentGroup) return;
    setSaving(true);
    setResult(null);
    const records = groupStudents.map(s => ({
      studentId:    s.studentId ?? 0,
      studentLogin: s.login,
      studentName:  s.name,
      status:       attendance[s.login] ?? "present",
      courseName:   currentGroup.name,
      groupId,
      teacherLogin: myLogin,
      date,
    }));
    try {
      const res = await fetch("/api/attendance/notify", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ records }),
      });
      setResult(await res.json());
    } catch { setResult({ notified: 0, total: 0 }); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-slate-400 gap-2">
      <Loader2 size={18} className="animate-spin" /> Yuklanmoqda...
    </div>
  );

  if (groups.length === 0) return (
    <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
      <div className="text-4xl mb-3">📭</div>
      <p className="text-slate-400 text-sm">Sizga hali guruh tayinlanmagan</p>
      <p className="text-slate-300 text-xs mt-1">Menejerga murojaat qiling</p>
    </div>
  );

  const presentCount = groupStudents.filter(s => (attendance[s.login] ?? "present") === "present").length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-primary">Davomat jurnali</h1>
        <p className="text-slate-500 text-sm">Kunlik davomat belgilash va ota-onalarga bildirishnoma</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-4 mb-5 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Guruh</label>
          <select value={groupId} onChange={e => { setGroupId(e.target.value); setAttendance({}); setResult(null); }}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold">
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Sana</label>
          <input type="date" value={date} onChange={e => { setDate(e.target.value); setResult(null); }}
            className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
        </div>
        <div className="flex gap-2">
          <button onClick={() => markAll("present")}
            className="text-xs bg-green-50 text-green-600 font-semibold px-3 py-2.5 rounded-xl hover:bg-green-500 hover:text-white transition-colors">
            Barchasi keldi
          </button>
          <button onClick={() => markAll("absent")}
            className="text-xs bg-red-50 text-red-500 font-semibold px-3 py-2.5 rounded-xl hover:bg-red-500 hover:text-white transition-colors">
            Barchasi kelmadi
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {(Object.entries(STATUS_CONFIG) as [AttendanceStatus, typeof STATUS_CONFIG[AttendanceStatus]][]).map(([st, cfg]) => {
          const count = groupStudents.filter(s => (attendance[s.login] ?? "present") === st).length;
          return (
            <div key={st} className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold bg-white border-slate-200", cfg.bg)}>
              <cfg.icon size={13} /> {cfg.label}: <span className="font-black ml-0.5">{count}</span>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-slate-50">
          <span className="text-xs font-bold text-primary uppercase tracking-wide">
            {groupStudents.length} o'quvchi — {presentCount} keldi
          </span>
          <div className="flex items-center gap-3">
            {result && (
              <span className={cn("text-xs font-semibold", result.notified > 0 ? "text-blue-600" : "text-green-600")}>
                {result.notified > 0 ? `📱 ${result.notified} ta ota-onaga Telegram yuborildi` : "✅ Saqlandi!"}
              </span>
            )}
            <button onClick={save} disabled={saving || groupStudents.length === 0}
              className="bg-primary text-white font-bold px-5 py-2 rounded-xl text-xs hover:bg-primary-light transition-all flex items-center gap-1.5 disabled:opacity-60">
              {saving
                ? <><Loader2 size={12} className="animate-spin" /> Saqlanmoqda...</>
                : <><Send size={12} /> Saqlash va xabar yuborish</>}
            </button>
          </div>
        </div>

        {groupStudents.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">Guruhda o'quvchi yo'q</div>
        ) : (
          <div className="divide-y divide-slate-50">
            {groupStudents.map((s, idx) => {
              const status = attendance[s.login] ?? "present";
              return (
                <div key={s.login} className={cn(
                  "flex items-center gap-4 px-5 py-3 hover:bg-slate-50/60 transition-colors",
                  status === "absent" && "bg-red-50/40"
                )}>
                  <span className="text-slate-400 text-sm w-5 text-center">{idx + 1}</span>
                  <div className={cn("w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0", getAvatarColor(s.name))}>
                    {getInitials(s.name)}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-primary text-sm">{s.name}</div>
                    <div className="text-xs text-slate-400 font-mono">{s.login}</div>
                  </div>
                  <div className="flex gap-1.5">
                    {(Object.entries(STATUS_CONFIG) as [AttendanceStatus, typeof STATUS_CONFIG[AttendanceStatus]][]).map(([st, cfg]) => (
                      <button key={st} onClick={() => setStatus(s.login, st)}
                        className={cn(
                          "flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-xl border transition-all",
                          status === st ? cfg.active : "bg-white border-slate-200 text-slate-400 hover:border-slate-300"
                        )}>
                        <cfg.icon size={12} />
                        <span className="hidden sm:inline">{cfg.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-4 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700 flex items-start gap-2">
        <span className="text-base">📱</span>
        <div>
          <strong>Telegram bildirishnoma:</strong> Kelmadi, Kechikdi yoki Sababli belgilangan o'quvchilarning Telegram botga ulangan ota-onalariga avtomatik xabar yuboriladi.
        </div>
      </div>
    </div>
  );
}
