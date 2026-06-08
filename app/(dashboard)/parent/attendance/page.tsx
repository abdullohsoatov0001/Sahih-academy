"use client";

import { useState, useEffect } from "react";
import { Loader2, CheckCircle2, XCircle, Clock3, ShieldCheck, CalendarCheck } from "lucide-react";
import { getInitials, getAvatarColor, cn } from "@/lib/utils";

const STATUS_META: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  present: { label: "Keldi",    color: "#059669", bg: "#ECFDF5", icon: CheckCircle2 },
  absent:  { label: "Kelmadi",  color: "#DC2626", bg: "#FFF1F2", icon: XCircle },
  late:    { label: "Kechikdi", color: "#D97706", bg: "#FEFCE8", icon: Clock3 },
  excused: { label: "Sababli",  color: "#64748B", bg: "#F1F5F9", icon: ShieldCheck },
};

export default function ParentAttendancePage() {
  const [records, setRecords] = useState<any[]>([]);
  const [child,   setChild]   = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me?.studentId) { setLoading(false); return; }
      const accounts = await fetch("/api/accounts").then(r => r.json());
      const childAcc = accounts.find((a: any) => Number(a.studentId) === Number(me.studentId) && a.role === "student");
      if (!childAcc) { setLoading(false); return; }
      setChild(childAcc);
      const data = await fetch(`/api/attendance?student=${childAcc.login}`).then(r => r.json());
      setRecords(data);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-28 gap-3">
      <Loader2 size={18} className="animate-spin text-primary" />
      <span className="text-slate-400 text-sm">Yuklanmoqda...</span>
    </div>
  );

  if (!child) return (
    <div className="bg-white rounded-2xl border border-slate-100 py-16 text-center">
      <div className="text-4xl mb-3">👤</div>
      <p className="text-slate-400 text-sm">Farzand akkaunt topilmadi</p>
    </div>
  );

  const total   = records.length;
  const present = records.filter(r => r.status === "present").length;
  const absent  = records.filter(r => r.status === "absent").length;
  const late    = records.filter(r => r.status === "late").length;
  const rate    = total ? Math.round((present / total) * 100) : 0;
  const sorted  = [...records].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0", getAvatarColor(child.name))}>
          {getInitials(child.name)}
        </div>
        <div>
          <h1 className="text-2xl font-black text-primary leading-tight">Davomat</h1>
          <p className="text-slate-400 text-[12px]">{child.name} ning davomat holati</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { l: "Keldi",    v: present, c: "#059669", bg: "linear-gradient(135deg,#ECFDF5,#D1FAE5)" },
          { l: "Kelmadi",  v: absent,  c: "#DC2626", bg: "linear-gradient(135deg,#FFF1F2,#FFE4E6)" },
          { l: "Kechikdi", v: late,    c: "#D97706", bg: "linear-gradient(135deg,#FEFCE8,#FEF9C3)" },
          { l: "Davomat",  v: `${rate}%`, c: "#4338CA", bg: "linear-gradient(135deg,#EEF2FF,#E0E7FF)" },
        ].map((s, i) => (
          <div key={i} className="rounded-2xl p-4 text-center" style={{ background: s.bg, border: "1px solid rgba(0,0,0,0.04)" }}>
            <div className="text-2xl font-black" style={{ color: s.c }}>{s.v}</div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-medium">{s.l}</div>
          </div>
        ))}
      </div>

      {sorted.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 py-16 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-slate-400 text-sm">Davomat yozuvlari hali yo'q</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="px-5 py-3.5 border-b border-slate-50">
            <div className="font-bold text-primary text-[13px] flex items-center gap-2">
              <CalendarCheck size={14} className="text-emerald-500" /> Davomat tarixi
            </div>
          </div>
          <div className="divide-y divide-slate-50">
            {sorted.map(r => {
              const meta = STATUS_META[r.status] || STATUS_META.present;
              return (
                <div key={r.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50/70 transition-colors">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: meta.bg }}>
                    <meta.icon size={16} color={meta.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-800 text-sm truncate">{r.courseName}</div>
                    <div className="text-[11px] text-slate-400">{r.date}</div>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg flex-shrink-0" style={{ color: meta.color, background: meta.bg }}>
                    {meta.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
