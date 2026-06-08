"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  RadialBarChart, RadialBar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  Users, BookOpen, ClipboardList, GraduationCap, Phone,
  ArrowRight, Loader2, TrendingUp,
} from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";

/* ── tooltip ── */
const Tip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 border border-slate-200 rounded-2xl shadow-xl px-4 py-2.5 text-xs">
      <div className="font-bold text-slate-600 mb-1.5">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-500">{p.name}:</span>
          <span className="font-bold text-slate-800">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

/* ── Custom SVG Donut ── */
function Donut({ data, colors, size = 120 }: { data: any[]; colors: string[]; size?: number }) {
  const total = data.reduce((s, d) => s + (d.students || 0), 0);
  if (!total) return null;
  const R = 44, cx = size / 2, cy = size / 2, sw = 13, circ = 2 * Math.PI * R;
  let off = 0;
  const segs = data.map((d, i) => {
    const dash = (d.students / total) * circ;
    const seg = { dash, off: circ - off, c: colors[i % colors.length] };
    off += dash;
    return seg;
  });
  return (
    <svg width={size} height={size}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#f1f5f9" strokeWidth={sw} />
      {segs.map((s, i) => (
        <circle key={i} cx={cx} cy={cy} r={R} fill="none"
          stroke={s.c} strokeWidth={sw}
          strokeDasharray={`${Math.max(s.dash - 2, 0)} ${circ}`}
          strokeDashoffset={s.off}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      ))}
      <text x={cx} y={cy - 5} textAnchor="middle" fill="#0B2C5C" fontSize={20} fontWeight="900">{total}</text>
      <text x={cx} y={cy + 11} textAnchor="middle" fill="#94a3b8" fontSize={9}>o'quvchi</text>
    </svg>
  );
}

const SUBJ_COLORS = ["#6366F1", "#10B981", "#F59E0B", "#8B5CF6", "#EF4444", "#06B6D4"];

export default function AdminDashboard() {
  const [stats, setStats]     = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats").then(r => r.json()).then(setStats).finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Xayrli tong" : hour < 17 ? "Xayrli kun" : "Xayrli kech";

  if (loading) return (
    <div className="flex items-center justify-center py-32 gap-3">
      <Loader2 size={22} className="animate-spin text-primary" />
      <span className="text-slate-400 text-sm">Yuklanmoqda...</span>
    </div>
  );

  const { counts, groupStats, gradesByType, subjectStats, recentStudents, topStudents, attendanceByDate } = stats;

  /* Radar: grades by type */
  const radarData = gradesByType.map((g: any) => ({ subject: g.label, A: g.avgScore, fullMark: 100 }));

  /* RadialBar: groups fill % */
  const radialGroups = groupStats.map((g: any, i: number) => ({
    name: g.name.length > 10 ? g.name.slice(0, 10) + "…" : g.name,
    value: Math.round((g.studentCount / Math.max(g.maxStudents, 1)) * 100),
    count: g.studentCount,
    max: g.maxStudents,
    fill: ["#6366F1", "#10B981", "#F59E0B", "#8B5CF6", "#EF4444"][i % 5],
  }));

  const kpis = [
    { icon: Users,        label: "O'quvchilar",   value: counts.students,          sub: `${counts.parents} ota-ona`,        grad: "linear-gradient(135deg,#EEF2FF,#E0E7FF)", iconGrad: "linear-gradient(135deg,#4338CA,#6366F1)", text: "#4338CA" },
    { icon: GraduationCap,label: "O'qituvchilar", value: counts.teachers,          sub: `${counts.groups} guruh`,           grad: "linear-gradient(135deg,#ECFDF5,#D1FAE5)", iconGrad: "linear-gradient(135deg,#059669,#10B981)", text: "#059669" },
    { icon: BookOpen,     label: "Guruhlar",       value: counts.groups,           sub: `${groupStats.reduce((s:number,g:any)=>s+g.studentCount,0)} o'quvchi`, grad: "linear-gradient(135deg,#FEFCE8,#FEF9C3)", iconGrad: "linear-gradient(135deg,#B45309,#C9A227)", text: "#B45309" },
    { icon: ClipboardList,label: "Baholar",        value: counts.grades,           sub: `${counts.homework} topshiriq`,     grad: "linear-gradient(135deg,#F5F3FF,#EDE9FE)", iconGrad: "linear-gradient(135deg,#7C3AED,#8B5CF6)", text: "#7C3AED" },
    { icon: Phone,        label: "Qo'ng'iroq",     value: counts.uncalledAbsences, sub: "kelmagan o'quvchi",                grad: "linear-gradient(135deg,#FFF1F2,#FFE4E6)", iconGrad: "linear-gradient(135deg,#BE123C,#EF4444)", text: "#BE123C" },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-7 flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div style={{ width: 3, height: 20, background: "linear-gradient(180deg,#C9A227,#0B2C5C)", borderRadius: 2 }} />
            <h1 className="text-2xl font-black text-primary">{greeting}! 👋</h1>
          </div>
          <p className="text-slate-400 text-sm ml-3.5">SAHIH Academy boshqaruv paneli</p>
        </div>
        <Link href="/admin/accounts"
          className="bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-xl flex items-center gap-2 hover:-translate-y-0.5 transition-all"
          style={{ boxShadow: "0 4px 18px rgba(11,44,92,0.28)" }}>
          + Yangi akkaunt
        </Link>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {kpis.map(k => (
          <div key={k.label} className="rounded-2xl p-4 hover:-translate-y-0.5 transition-all cursor-default"
            style={{ background: k.grad, border: "1px solid rgba(0,0,0,0.04)" }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: k.iconGrad, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12, boxShadow: `0 4px 12px ${k.text}28` }}>
              <k.icon size={17} color="white" />
            </div>
            <div className="text-2xl font-black" style={{ color: k.text, lineHeight: 1, marginBottom: 3 }}>{k.value}</div>
            <div className="text-[13px] font-semibold text-slate-600">{k.label}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Row 1: RadialBar groups + Donut subjects ── */}
      <div className="grid lg:grid-cols-3 gap-4 mb-4">

        {/* RADIAL BAR — groups fill % */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-5"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="font-bold text-primary text-[13px]">Guruhlar to'ldirilishi</div>
              <div className="text-[11px] text-slate-400 mt-0.5">o'quvchilar / limit foizi</div>
            </div>
            <Link href="/admin/groups" className="flex items-center gap-1 text-[11px] text-indigo-500 font-semibold hover:text-indigo-600 transition-colors">
              Barchasi <ArrowRight size={11} />
            </Link>
          </div>
          {groupStats.length === 0
            ? <div className="py-14 text-center text-slate-300 text-sm">Guruhlar yo'q</div>
            : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <RadialBarChart
                    innerRadius={22} outerRadius={80}
                    data={radialGroups}
                    startAngle={90} endAngle={-270}
                    barSize={14}
                  >
                    <RadialBar
                      background={{ fill: "#f8fafc" }}
                      dataKey="value"
                      label={{ position: "insideStart", fill: "transparent" }}
                    />
                    <Tooltip
                      content={({ active, payload }: any) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div className="bg-white border border-slate-200 rounded-xl shadow-xl px-3 py-2 text-xs">
                            <div className="font-bold text-slate-700 mb-1">{d.name}</div>
                            <div style={{ color: d.fill }} className="font-bold">{d.count}/{d.max} o'quvchi ({d.value}%)</div>
                          </div>
                        );
                      }}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
                {/* Legend */}
                <div className="flex flex-wrap gap-x-4 gap-y-2 mt-1">
                  {radialGroups.map((g: any, i: number) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: g.fill }} />
                      <span className="text-[11px] text-slate-500 truncate max-w-[100px]">{g.name}</span>
                      <span className="text-[11px] font-bold" style={{ color: g.fill }}>{g.value}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}
        </div>

        {/* DONUT — subjects */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="font-bold text-primary text-[13px] mb-5">Fanlar bo'yicha</div>
          {subjectStats.length === 0
            ? <div className="py-10 text-center text-slate-300 text-sm">Ma'lumot yo'q</div>
            : (
              <>
                <div className="flex justify-center mb-5">
                  <Donut data={subjectStats} colors={SUBJ_COLORS} size={120} />
                </div>
                <div className="space-y-2.5">
                  {subjectStats.map((s: any, i: number) => {
                    const c = SUBJ_COLORS[i % SUBJ_COLORS.length];
                    const tot = subjectStats.reduce((sum: number, d: any) => sum + d.students, 0);
                    const pct = tot ? Math.round((s.students / tot) * 100) : 0;
                    return (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: c }} />
                        <span className="flex-1 text-[12px] text-slate-600 truncate">{s.label}</span>
                        <span className="text-[12px] font-bold text-slate-800">{s.students}</span>
                        <span className="text-[10px] font-semibold" style={{ color: c }}>{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
        </div>
      </div>

      {/* ── Row 2: RADAR grades + AREA attendance ── */}
      <div className="grid lg:grid-cols-2 gap-4 mb-4">

        {/* RADAR — grades by type */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-bold text-primary text-[13px]">Baholar turi bo'yicha</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Radar diagramma · o'rtacha %</div>
            </div>
            <TrendingUp size={15} className="text-indigo-300" />
          </div>
          {radarData.length === 0
            ? <div className="py-14 text-center text-slate-300 text-sm">Baholar hali qo'yilmagan</div>
            : (
              <ResponsiveContainer width="100%" height={210}>
                <RadarChart data={radarData}>
                  <defs>
                    <linearGradient id="rf" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#6366F1" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#38BDF8" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <PolarGrid stroke="#f1f5f9" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 600 }} />
                  <Tooltip content={({ active, payload }: any) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div className="bg-white border border-slate-200 rounded-xl shadow-xl px-3 py-2 text-xs">
                        <span className="font-bold text-indigo-600">{payload[0].value}%</span>
                      </div>
                    );
                  }} />
                  <Radar name="O'rtacha %" dataKey="A" stroke="#6366F1" strokeWidth={2.5}
                    fill="url(#rf)"
                    dot={{ fill: "#6366F1", r: 4, strokeWidth: 2, stroke: "white" }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            )}
        </div>

        {/* AREA — attendance over time */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-bold text-primary text-[13px]">Davomat dinamikasi</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Area · kunlar bo'yicha</div>
            </div>
            <Link href="/teacher/calls" className="flex items-center gap-1 text-[11px] text-emerald-500 font-semibold hover:text-emerald-600 transition-colors">
              Qo'ng'iroqlar <ArrowRight size={11} />
            </Link>
          </div>
          {attendanceByDate.length === 0
            ? <div className="py-14 text-center text-slate-300 text-sm">Davomat yozilmagan</div>
            : (
              <>
                <ResponsiveContainer width="100%" height={175}>
                  <AreaChart data={attendanceByDate}>
                    <defs>
                      <linearGradient id="presA" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%"   stopColor="#10B981" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="absA" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%"   stopColor="#EF4444" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="lateA" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%"   stopColor="#F59E0B" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" stroke="#f8fafc" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 9, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 9, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip content={<Tip />} />
                    <Area type="monotone" dataKey="present" name="Keldi"    stroke="#10B981" strokeWidth={2} fill="url(#presA)" dot={{ r: 3, fill: "#10B981", stroke: "white", strokeWidth: 2 }} />
                    <Area type="monotone" dataKey="late"    name="Kechikdi" stroke="#F59E0B" strokeWidth={2} fill="url(#lateA)" dot={{ r: 3, fill: "#F59E0B", stroke: "white", strokeWidth: 2 }} />
                    <Area type="monotone" dataKey="absent"  name="Kelmadi"  stroke="#EF4444" strokeWidth={2} fill="url(#absA)"  dot={{ r: 3, fill: "#EF4444", stroke: "white", strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
                <div className="flex gap-4 mt-2">
                  {[["#10B981","Keldi"],["#F59E0B","Kechikdi"],["#EF4444","Kelmadi"]].map(([c,l]) => (
                    <div key={l} className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-sm" style={{ background: c }} />
                      <span className="text-[10px] text-slate-400">{l}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
        </div>
      </div>

      {/* ── Row 3: Students + Leaderboard ── */}
      <div className="grid lg:grid-cols-2 gap-4">

        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-50">
            <div className="font-bold text-primary text-[13px]">O'quvchilar</div>
            <Link href="/admin/accounts" className="flex items-center gap-1 text-[11px] text-indigo-500 font-semibold hover:text-indigo-600 transition-colors">
              Barchasi <ArrowRight size={11} />
            </Link>
          </div>
          {recentStudents.length === 0
            ? <div className="py-12 text-center text-slate-300 text-sm">O'quvchilar yo'q</div>
            : (
              <div className="divide-y divide-slate-50">
                {recentStudents.map((s: any) => (
                  <div key={s.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50/70 transition-colors">
                    <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs flex-shrink-0", getAvatarColor(s.name))}>
                      {getInitials(s.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-800 text-sm truncate">{s.name}</div>
                      <div className="text-[11px] text-slate-400">{s.parentName !== "—" ? s.parentName : "Ota-ona yo'q"}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg">{s.groupCount} guruh</div>
                      {s.parentPhone && (
                        <a href={`tel:${s.parentPhone.replace(/\s/g,"")}`} className="text-[10px] text-emerald-500 hover:underline block mt-0.5">
                          {s.parentPhone}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="px-5 py-3.5 border-b border-slate-50">
            <div className="font-bold text-primary text-[13px]">Top o'quvchilar</div>
            <div className="text-[11px] text-slate-400 mt-0.5">baholarga ko'ra reyting</div>
          </div>
          {topStudents.length === 0
            ? <div className="py-12 text-center text-slate-300 text-sm">Baholar hali yo'q</div>
            : (
              <div className="divide-y divide-slate-50">
                {topStudents.map((s: any, idx: number) => {
                  const medal =
                    idx === 0 ? { bg: "linear-gradient(135deg,#B45309,#C9A227)", text: "white" } :
                    idx === 1 ? { bg: "linear-gradient(135deg,#475569,#94a3b8)", text: "white" } :
                    idx === 2 ? { bg: "linear-gradient(135deg,#92400E,#D97706)", text: "white" } :
                                { bg: "#f8fafc", text: "#94a3b8" };
                  const sc = s.avgPct >= 85 ? { c:"#059669",bg:"#ECFDF5" } : s.avgPct >= 70 ? { c:"#D97706",bg:"#FEFCE8" } : { c:"#DC2626",bg:"#FFF1F2" };
                  return (
                    <div key={s.login} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50/70 transition-colors">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-black flex-shrink-0"
                        style={{ background: medal.bg, color: medal.text }}>{idx + 1}</div>
                      <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs flex-shrink-0", getAvatarColor(s.name))}>
                        {getInitials(s.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-800 text-sm truncate">{s.name}</div>
                        <div className="text-[11px] text-slate-400">{s.gradeCount} ta baho</div>
                      </div>
                      <div className="text-sm font-black px-3 py-1 rounded-xl flex-shrink-0"
                        style={{ color: sc.c, background: sc.bg }}>{s.avgPct}%</div>
                    </div>
                  );
                })}
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
