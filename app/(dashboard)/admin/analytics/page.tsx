"use client";

import { useState, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { Loader2, Users, BarChart3, CheckCircle, TrendingUp } from "lucide-react";

/* ── Colors ────────────────────────────────────────── */
const STAGE_COLORS: Record<string,string> = {
  new:"#818CF8", contacted:"#38BDF8", trial_scheduled:"#FBBF24", trial_done:"#34D399", enrolled:"#22C55E",
};
const STAGE_LABEL: Record<string,string> = {
  new:"Yangi lead", contacted:"Bog'lanildi",
  trial_scheduled:"Trial belgilandi", trial_done:"Trial o'tdi", enrolled:"O'quvchi bo'ldi",
};
const SUBJECT_META: Record<string,{ emoji:string; color:string; grad:string }> = {
  english: { emoji:"🇬🇧", color:"#0284C7", grad:"linear-gradient(135deg,#0284C7,#38BDF8)" },
  russian: { emoji:"🇷🇺", color:"#DC2626", grad:"linear-gradient(135deg,#DC2626,#F87171)" },
  arabic:  { emoji:"🕌",  color:"#059669", grad:"linear-gradient(135deg,#059669,#34D399)" },
  math:    { emoji:"📐",  color:"#4338CA", grad:"linear-gradient(135deg,#4338CA,#818CF8)" },
  other:   { emoji:"📚",  color:"#EA580C", grad:"linear-gradient(135deg,#EA580C,#FB923C)" },
};
const TYPE_META: Record<string,{ emoji:string; color:string; grad:string; bg:string }> = {
  test:     { emoji:"📝", color:"#4338CA", grad:"linear-gradient(135deg,#4338CA,#818CF8)", bg:"#EEF2FF" },
  quiz:     { emoji:"🧠", color:"#059669", grad:"linear-gradient(135deg,#059669,#34D399)", bg:"#ECFDF5" },
  homework: { emoji:"📓", color:"#D97706", grad:"linear-gradient(135deg,#D97706,#FBBF24)", bg:"#FEFCE8" },
  exam:     { emoji:"🎓", color:"#DB2777", grad:"linear-gradient(135deg,#DB2777,#F472B6)", bg:"#FDF2F8" },
};
const scoreTier = (pct:number) =>
  pct >= 85 ? { c:"#059669", bg:"#ECFDF5" } :
  pct >= 70 ? { c:"#0284C7", bg:"#F0F9FF" } :
  pct >= 55 ? { c:"#D97706", bg:"#FEFCE8" } :
              { c:"#DC2626", bg:"#FFF1F2" };
const MEDAL = [
  { bg:"linear-gradient(135deg,#B45309,#C9A227)", text:"white" },
  { bg:"linear-gradient(135deg,#475569,#94a3b8)", text:"white" },
  { bg:"linear-gradient(135deg,#92400E,#D97706)", text:"white" },
];

/* ── Light tooltip ────────────────────────────────── */
const LT = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 border border-slate-200 rounded-xl shadow-xl px-3.5 py-2.5 text-xs">
      <div className="text-slate-400 font-semibold mb-1">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.color || "#0B2C5C" }} className="font-bold">{p.name}: {p.value}</div>
      ))}
    </div>
  );
};

/* ── Custom SVG Donut ─────────────────────────────── */
function Donut({ data, colors, size=144 }: { data:any[]; colors:string[]; size?:number }) {
  const total = data.reduce((s,d)=>s+(d.students||0),0);
  if (!total) return null;
  const R=52, cx=size/2, cy=size/2, sw=14, circ=2*Math.PI*R;
  let off=0;
  const segs = data.map((d,i)=>{
    const dash=(d.students/total)*circ;
    const seg={ dash, off:circ-off, c:colors[i%colors.length] };
    off+=dash; return seg;
  });
  return (
    <svg width={size} height={size}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#F1F5F9" strokeWidth={sw}/>
      {segs.map((s,i)=>(
        <circle key={i} cx={cx} cy={cy} r={R} fill="none"
          stroke={s.c} strokeWidth={sw}
          strokeDasharray={`${Math.max(s.dash-2,0)} ${circ}`}
          strokeDashoffset={s.off}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      ))}
      <text x={cx} y={cy-5} textAnchor="middle" fill="#0B2C5C" fontSize={22} fontWeight="900">{total}</text>
      <text x={cx} y={cy+12} textAnchor="middle" fill="#94A3B8" fontSize={9}>o'quvchi</text>
    </svg>
  );
}

export default function AnalyticsPage() {
  const [stats,setStats]     = useState<any>(null);
  const [loading,setLoading] = useState(true);

  useEffect(()=>{
    fetch("/api/stats").then(r=>r.json()).then(setStats).finally(()=>setLoading(false));
  },[]);

  if (loading) return (
    <div className="flex items-center justify-center py-28 gap-3">
      <Loader2 size={20} className="animate-spin text-primary" />
      <span className="text-slate-400 text-sm">Yuklanmoqda...</span>
    </div>
  );

  const {
    counts, subjectStats, attendanceByDate, attendanceRate,
    gradesByType, gradesByGroup,
    leadsFunnel, leadConversion, leadsTotal, leadsEnrolled,
    studentGrowth,
  } = stats;

  const maxF = leadsFunnel?.[0]?.count || 1;

  const growthFirst = studentGrowth?.[0]?.count ?? 0;
  const growthLast  = studentGrowth?.[studentGrowth.length-1]?.count ?? 0;
  const growthPct   = growthFirst > 0 ? Math.round(((growthLast-growthFirst)/growthFirst)*100) : (growthLast>0 ? 100 : 0);

  const sortedGroups = [...(gradesByGroup||[])].sort((a:any,b:any)=>b.avgScore-a.avgScore);

  const kpis = [
    { icon:Users,       label:"O'quvchilar",  value:counts.students,     sub:`${counts.teachers} o'qituvchi`,        text:"#4338CA", grad:"linear-gradient(135deg,#EEF2FF,#E0E7FF)", iconGrad:"linear-gradient(135deg,#4338CA,#818CF8)" },
    { icon:BarChart3,   label:"Guruhlar",     value:counts.groups,       sub:`${counts.grades} ta baho`,             text:"#059669", grad:"linear-gradient(135deg,#ECFDF5,#D1FAE5)", iconGrad:"linear-gradient(135deg,#059669,#34D399)" },
    { icon:CheckCircle, label:"Davomat",      value:`${attendanceRate}%`,sub:"joriy ko'rsatkich",                    text:"#0284C7", grad:"linear-gradient(135deg,#F0F9FF,#E0F2FE)", iconGrad:"linear-gradient(135deg,#0284C7,#38BDF8)" },
    { icon:TrendingUp,  label:"Konversiya",   value:`${leadConversion}%`,sub:`${leadsEnrolled}/${leadsTotal} lead`,  text:"#B45309", grad:"linear-gradient(135deg,#FEFCE8,#FEF9C3)", iconGrad:"linear-gradient(135deg,#B45309,#C9A227)" },
  ];

  const C = "bg-white rounded-2xl border border-slate-100 p-5";
  const Cs = { boxShadow:"0 2px 12px rgba(0,0,0,0.04)" };

  return (
    <div>
      {/* ── Header ── */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <div style={{ width:3,height:20,background:"linear-gradient(180deg,#818CF8,#38BDF8)",borderRadius:2 }}/>
          <h1 className="text-2xl font-black text-primary">Analitika</h1>
          <span className="ml-auto text-[11px] text-slate-400">
            {new Date().toLocaleDateString("uz-UZ",{ year:"numeric", month:"long", day:"numeric" })}
          </span>
        </div>
        <p className="text-slate-400 text-sm ml-3.5">Akademiyaning haqiqiy ko'rsatkichlari</p>
      </div>

      {/* ── KPI ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {kpis.map(k=>(
          <div key={k.label} className="rounded-2xl p-4 hover:-translate-y-0.5 transition-all" style={{ background:k.grad, border:"1px solid rgba(0,0,0,0.04)" }}>
            <div style={{ width:36,height:36,borderRadius:10,background:k.iconGrad,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12,boxShadow:`0 4px 12px ${k.text}28` }}>
              <k.icon size={17} color="white"/>
            </div>
            <div className="text-2xl font-black" style={{ color:k.text,lineHeight:1,marginBottom:3 }}>{k.value}</div>
            <div className="text-[13px] font-semibold text-slate-600">{k.label}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Row 1: Area + Attendance ── */}
      <div className="grid lg:grid-cols-2 gap-4 mb-4">

        <div className={C} style={Cs}>
          <div className="flex items-center gap-2 mb-5">
            <div>
              <div className="font-bold text-primary text-[14px]">O'quvchilar dinamikasi</div>
              <span className="text-slate-400 text-[11px]">oy bo'yicha yangi qo'shilganlar</span>
            </div>
            {studentGrowth.length>1 && (
              <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full"
                style={{ color: growthPct>=0 ? "#059669" : "#DC2626", background: growthPct>=0 ? "#ECFDF5" : "#FFF1F2" }}>
                <TrendingUp size={12} style={{ transform: growthPct<0 ? "scaleY(-1)" : undefined }}/>
                {growthPct>=0 ? "+" : ""}{growthPct}% so'nggi davrda
              </span>
            )}
          </div>
          {studentGrowth.length===0
            ? <div className="h-[210px] flex items-center justify-center text-slate-300 text-sm">Ma'lumot yo'q</div>
            : (
              <ResponsiveContainer width="100%" height={210}>
                <AreaChart data={studentGrowth}>
                  <defs>
                    <linearGradient id="af" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#6366F1" stopOpacity={0.32}/>
                      <stop offset="100%" stopColor="#6366F1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="al" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%"   stopColor="#4338CA"/>
                      <stop offset="100%" stopColor="#38BDF8"/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="#F1F5F9" vertical={false}/>
                  <XAxis dataKey="month" tick={{ fontSize:10,fill:"#94A3B8" }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fontSize:10,fill:"#94A3B8" }} axisLine={false} tickLine={false} allowDecimals={false}/>
                  <Tooltip content={<LT/>}/>
                  <Area type="monotone" dataKey="count" name="Yangi o'quvchilar"
                    stroke="url(#al)" strokeWidth={2.5} fill="url(#af)"
                    dot={{ fill:"#4338CA",r:4,strokeWidth:2,stroke:"#fff" }}
                    activeDot={{ r:6,fill:"#38BDF8",strokeWidth:2,stroke:"#fff" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
        </div>

        <div className={C} style={Cs}>
          <div className="flex items-center gap-2 mb-5">
            <div>
              <div className="font-bold text-primary text-[14px]">Davomat</div>
              <span className="text-slate-400 text-[11px]">so'nggi kunlar bo'yicha</span>
            </div>
            <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ color: scoreTier(attendanceRate).c, background: scoreTier(attendanceRate).bg }}>
              <CheckCircle size={12}/> {attendanceRate}% o'rtacha
            </span>
          </div>
          {attendanceByDate.length===0
            ? <div className="h-[210px] flex items-center justify-center text-slate-300 text-sm">Davomat yozilmagan</div>
            : (
              <>
                <ResponsiveContainer width="100%" height={190}>
                  <BarChart data={attendanceByDate} barSize={24}>
                    <defs>
                      <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#34D399"/><stop offset="100%" stopColor="#059669"/></linearGradient>
                      <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FBBF24"/><stop offset="100%" stopColor="#D97706"/></linearGradient>
                      <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#F87171"/><stop offset="100%" stopColor="#DC2626"/></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" stroke="#F1F5F9" vertical={false}/>
                    <XAxis dataKey="date" tick={{ fontSize:9,fill:"#94A3B8" }} axisLine={false} tickLine={false}/>
                    <YAxis tick={{ fontSize:9,fill:"#94A3B8" }} axisLine={false} tickLine={false} allowDecimals={false}/>
                    <Tooltip content={<LT/>}/>
                    <Bar dataKey="present" name="Keldi"    fill="url(#pg)" radius={[3,3,0,0]} stackId="a"/>
                    <Bar dataKey="late"    name="Kechikdi" fill="url(#lg)" radius={[0,0,0,0]} stackId="a"/>
                    <Bar dataKey="absent"  name="Kelmadi"  fill="url(#ag)" radius={[3,3,0,0]} stackId="a"/>
                  </BarChart>
                </ResponsiveContainer>
                <div className="flex gap-5 mt-2.5">
                  {[["#34D399","Keldi"],["#FBBF24","Kechikdi"],["#F87171","Kelmadi"]].map(([c,l])=>(
                    <div key={l} className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-sm" style={{ background:c }}/>
                      <span className="text-slate-400 text-[10px]">{l}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
        </div>
      </div>

      {/* ── Row 2: Donut + CRM ── */}
      <div className="grid lg:grid-cols-3 gap-4 mb-4">

        <div className={C} style={Cs}>
          <div className="font-bold text-primary text-[14px] mb-5">Fanlar bo'yicha</div>
          {subjectStats.length===0
            ? <div className="h-[160px] flex items-center justify-center text-slate-300 text-sm">Guruhlar yo'q</div>
            : (
              <>
                <div className="flex justify-center mb-4">
                  <Donut data={subjectStats} colors={subjectStats.map((s:any)=>(SUBJECT_META[s.subject]||SUBJECT_META.other).color)} size={144}/>
                </div>
                {subjectStats.map((s:any,i:number)=>{
                  const tot=subjectStats.reduce((sum:number,d:any)=>sum+d.students,0);
                  const pct=tot?Math.round((s.students/tot)*100):0;
                  const meta=SUBJECT_META[s.subject]||SUBJECT_META.other;
                  return (
                    <div key={i} className="flex items-center gap-2.5 mb-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
                      <span className="text-base flex-shrink-0 w-6 text-center">{meta.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-slate-600 text-[12px] font-semibold truncate">{s.label}</span>
                          <span className="text-[10px] text-slate-400">{s.groups} guruh</span>
                        </div>
                        <div className="h-[5px] rounded-full overflow-hidden" style={{ background:"#F1F5F9" }}>
                          <div className="h-full rounded-full" style={{ width:`${Math.max(pct,3)}%`, background:meta.grad }}/>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 w-12">
                        <div className="font-extrabold text-slate-800 text-[13px] leading-none">{s.students}</div>
                        <div className="font-bold text-[10px] mt-0.5" style={{ color:meta.color }}>{pct}%</div>
                      </div>
                    </div>
                  );
                })}
              </>
            )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-5" style={Cs}>
          <div className="font-bold text-primary text-[14px] mb-6">CRM Konversiya hunisi</div>
          {leadsTotal===0
            ? <div className="h-[180px] flex items-center justify-center text-slate-300 text-sm">Leadlar yo'q</div>
            : (
              <div className="grid sm:grid-cols-[1.3fr_1fr] gap-5 items-center">
                {/* Visual funnel — trapezoidal bars, narrowing toward conversion */}
                <div className="flex flex-col items-center gap-1.5 py-1">
                  {leadsFunnel.map((f:any,idx:number)=>{
                    const pct = Math.max(Math.round((f.count/maxF)*100), 14);
                    const c = STAGE_COLORS[f.status]||"#94a3b8";
                    const drop = idx>0 ? leadsFunnel[idx-1].count - f.count : 0;
                    return (
                      <div key={f.status} className="w-full flex flex-col items-center">
                        <div className="flex items-center justify-between text-white font-bold text-[12px] px-4 rounded-xl transition-all hover:scale-[1.02]"
                          style={{
                            width:`${pct}%`, minWidth:120, height:40,
                            background:`linear-gradient(135deg,${c},${c}CC)`,
                            boxShadow:`0 6px 16px ${c}38`,
                          }}>
                          <span className="truncate">{STAGE_LABEL[f.status]||f.status}</span>
                          <span className="font-black flex-shrink-0 ml-2">{f.count}</span>
                        </div>
                        {idx < leadsFunnel.length-1 && (
                          <div className="flex items-center gap-1 my-1 text-[10px] text-slate-300">
                            <span style={{ color:"#CBD5E1" }}>▾</span>
                            {drop>0 && <span className="text-rose-300 font-semibold">−{drop}</span>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Stage breakdown + conversion summary */}
                <div className="flex flex-col gap-2">
                  {leadsFunnel.map((f:any,idx:number)=>{
                    const c = STAGE_COLORS[f.status]||"#94a3b8";
                    const pctOfTotal = leadsTotal ? Math.round((f.count/leadsTotal)*100) : 0;
                    return (
                      <div key={f.status} className="flex items-center gap-2.5">
                        <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[9px] font-black"
                          style={{ border:`1.5px solid ${c}50`, background:`${c}14`, color:c }}>
                          {idx+1}
                        </div>
                        <span className="flex-1 text-slate-500 text-[11.5px] truncate">{STAGE_LABEL[f.status]||f.status}</span>
                        <span className="font-bold text-[11px]" style={{ color:c }}>{f.count} ta</span>
                        <span className="text-[10px] text-slate-300 w-9 text-right">{pctOfTotal}%</span>
                      </div>
                    );
                  })}
                  <div className="mt-2 px-4 py-3.5 rounded-2xl flex items-center justify-between" style={{ background:"linear-gradient(135deg,#FEFCE8,#FEF9C3)", border:"1px solid rgba(201,162,39,0.12)" }}>
                    <div>
                      <div className="text-slate-500 text-[11px] font-medium">Jami konversiya</div>
                      <div className="text-slate-400 text-[10px]">{leadsEnrolled} / {leadsTotal} lead o'quvchiga aylandi</div>
                    </div>
                    <div className="text-[30px] font-black leading-none" style={{ color:"#B45309" }}>{leadConversion}%</div>
                  </div>
                </div>
              </div>
            )}
        </div>
      </div>

      {/* ── Row 3: Grades by type + Grades by group ── */}
      <div className="grid lg:grid-cols-2 gap-4">

        <div className={C} style={Cs}>
          <div className="flex items-baseline gap-2 mb-5">
            <span className="font-bold text-primary text-[14px]">Baholar turi bo'yicha</span>
            <span className="text-slate-400 text-[11px]">o'rtacha ball va soni</span>
          </div>
          {gradesByType.length===0
            ? <div className="h-[180px] flex items-center justify-center text-slate-300 text-sm">Baholar yo'q</div>
            : (
              <div className="grid grid-cols-2 gap-3">
                {gradesByType.map((g:any)=>{
                  const meta = TYPE_META[g.type] || TYPE_META.test;
                  return (
                    <div key={g.type} className="rounded-2xl p-3.5" style={{ background:meta.bg, border:`1px solid ${meta.color}1A` }}>
                      <div className="flex items-center gap-2.5 mb-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                          style={{ background:meta.grad, boxShadow:`0 4px 12px ${meta.color}38` }}>
                          {meta.emoji}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-700 text-[12.5px] truncate">{g.label}</div>
                          <div className="text-[10.5px] text-slate-400">{g.count} ta baho</div>
                        </div>
                        <div className="ml-auto font-black text-lg flex-shrink-0" style={{ color:meta.color }}>{g.avgScore}%</div>
                      </div>
                      <div className="h-[6px] rounded-full overflow-hidden" style={{ background:"rgba(255,255,255,0.7)" }}>
                        <div className="h-full rounded-full transition-all" style={{ width:`${g.avgScore}%`, background:meta.grad }}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
        </div>

        <div className={C} style={Cs}>
          <div className="flex items-baseline gap-2 mb-5">
            <span className="font-bold text-primary text-[14px]">Guruhlar reytingi</span>
            <span className="text-slate-400 text-[11px]">o'rtacha ball bo'yicha</span>
          </div>
          {sortedGroups.length===0
            ? <div className="h-[180px] flex items-center justify-center text-slate-300 text-sm">Guruh baholar yo'q</div>
            : (
              <div className="space-y-1 max-h-[260px] overflow-y-auto pr-1 -mr-1">
                {sortedGroups.map((g:any,idx:number)=>{
                  const meta = SUBJECT_META[g.subject] || SUBJECT_META.other;
                  const tier = scoreTier(g.avgScore);
                  const medal = MEDAL[idx] || { bg:"#F8FAFC", text:"#94A3B8" };
                  return (
                    <div key={g.name+idx} className="flex items-center gap-3 px-1.5 py-2 rounded-xl hover:bg-slate-50/70 transition-colors">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black flex-shrink-0"
                        style={{ background:medal.bg, color:medal.text }}>{idx+1}</div>
                      <span className="text-base flex-shrink-0">{meta.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-700 text-[12.5px] truncate mb-1">{g.name}</div>
                        <div className="h-[5px] rounded-full overflow-hidden" style={{ background:"#F1F5F9" }}>
                          <div className="h-full rounded-full" style={{ width:`${Math.max(g.avgScore,4)}%`, background:meta.grad }}/>
                        </div>
                      </div>
                      <div className="text-[12px] font-black px-2.5 py-1 rounded-lg flex-shrink-0" style={{ color:tier.c, background:tier.bg }}>{g.avgScore}%</div>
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
