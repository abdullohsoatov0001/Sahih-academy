"use client";

import { useState, useEffect } from "react";
import { Loader2, CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; bg: string }> = {
  present: { label: "Keldi",    icon: CheckCircle, bg: "bg-green-50 text-green-600" },
  absent:  { label: "Kelmadi",  icon: XCircle,     bg: "bg-red-50 text-red-500"    },
  late:    { label: "Kechikdi", icon: Clock,        bg: "bg-amber-50 text-amber-600" },
  excused: { label: "Sababli",  icon: AlertCircle,  bg: "bg-slate-100 text-slate-500" },
};

export default function AdminAttendancePage() {
  const [records,  setRecords]  = useState<any[]>([]);
  const [groups,   setGroups]   = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [groupFilter, setGroupFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo,   setDateTo]   = useState(new Date().toISOString().split("T")[0]);

  useEffect(() => {
    Promise.all([
      fetch("/api/attendance").then(r => r.json()),
      fetch("/api/groups").then(r => r.json()),
    ]).then(([att, grps]) => {
      setRecords(att);
      setGroups(grps);
      setLoading(false);
    });
  }, []);

  const filtered = records.filter(r => {
    if (groupFilter && r.groupId !== groupFilter) return false;
    if (statusFilter && r.status !== statusFilter) return false;
    if (dateFrom && r.date < dateFrom) return false;
    if (dateTo && r.date > dateTo) return false;
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));

  const total   = filtered.length;
  const present = filtered.filter(r => r.status === "present").length;
  const absent  = filtered.filter(r => r.status === "absent").length;
  const late    = filtered.filter(r => r.status === "late").length;
  const rate    = total ? Math.round((present / total) * 100) : 0;

  if (loading) return (
    <div className="flex items-center justify-center py-28 text-slate-400 gap-2">
      <Loader2 size={20} className="animate-spin" /> Yuklanmoqda...
    </div>
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-primary">Davomat (admin ko'rinish)</h1>
        <p className="text-slate-500 text-sm">Barcha guruhlardagi davomat yozuvlari</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        {[
          { label: "Keldi",     value: present, color: "text-green-600" },
          { label: "Kelmadi",   value: absent,  color: "text-red-500" },
          { label: "Kechikdi",  value: late,    color: "text-amber-600" },
          { label: "Davomat %", value: `${rate}%`, color: "text-primary" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-4 text-center">
            <div className={cn("text-2xl font-black", s.color)}>{s.value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 mb-4 flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs font-bold text-primary mb-1">Guruh</label>
          <select value={groupFilter} onChange={e => setGroupFilter(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-gold">
            <option value="">Barcha guruhlar</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-primary mb-1">Holat</label>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-gold">
            <option value="">Barchasi</option>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-primary mb-1">Dan</label>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-gold" />
        </div>
        <div>
          <label className="block text-xs font-bold text-primary mb-1">Gacha</label>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-gold" />
        </div>
        {(groupFilter || statusFilter || dateFrom) && (
          <button onClick={() => { setGroupFilter(""); setStatusFilter(""); setDateFrom(""); }}
            className="text-xs text-red-500 font-semibold px-3 py-2 rounded-xl border border-red-200 hover:bg-red-50 transition-all">
            Tozalash
          </button>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 py-16 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-slate-400 text-sm">Davomat yozuvlari topilmadi</p>
          <p className="text-slate-300 text-xs mt-1">O'qituvchilar "Davomat" sahifasida belgilaydi</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                  <th className="text-left px-4 py-3 font-semibold">O'quvchi</th>
                  <th className="text-left px-4 py-3 font-semibold">Guruh</th>
                  <th className="text-left px-4 py-3 font-semibold">Sana</th>
                  <th className="text-left px-4 py-3 font-semibold">Holat</th>
                  <th className="text-left px-4 py-3 font-semibold">O'qituvchi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => {
                  const cfg = STATUS_CONFIG[r.status];
                  return (
                    <tr key={r.id} className="border-t border-slate-50 hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-medium text-primary">{r.studentName}</td>
                      <td className="px-4 py-3 text-slate-500">{r.courseName}</td>
                      <td className="px-4 py-3 text-slate-500">{r.date}</td>
                      <td className="px-4 py-3">
                        {cfg ? (
                          <span className={cn("text-xs font-bold px-2.5 py-1 rounded-xl flex items-center gap-1 w-fit", cfg.bg)}>
                            <cfg.icon size={11} /> {cfg.label}
                          </span>
                        ) : r.status}
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs font-mono">{r.teacherLogin}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-400">
            Jami: {filtered.length} ta yozuv
          </div>
        </div>
      )}
    </div>
  );
}
