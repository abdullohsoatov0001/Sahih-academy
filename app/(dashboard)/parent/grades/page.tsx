"use client";

import { useState, useEffect } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, Tooltip,
} from "recharts";
import { Loader2, TrendingUp } from "lucide-react";

const TYPE_LABEL: Record<string,string> = { test:"Test", quiz:"Quiz", homework:"Uy vazifasi", exam:"Imtihon" };

const scoreStyle=(pct:number)=>
  pct>=85 ? { color:"#059669", bg:"#ECFDF5" }
: pct>=70 ? { color:"#D97706", bg:"#FEFCE8" }
:           { color:"#DC2626", bg:"#FFF1F2" };

const PT=({ active, payload }: any)=>{
  if(!active||!payload?.length) return null;
  return (
    <div className="bg-white/95 border border-slate-200 rounded-xl shadow-xl px-3 py-2 text-xs">
      <span className="font-bold text-indigo-600">{payload[0].value}%</span>
    </div>
  );
};

export default function ParentGradesPage() {
  const [grades,  setGrades]  = useState<any[]>([]);
  const [groups,  setGroups]  = useState<any[]>([]);
  const [child,   setChild]   = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    const load=async()=>{
      const me=await fetch("/api/me").then(r=>r.ok?r.json():null);
      if(!me?.studentId){ setLoading(false); return; }
      const accounts=await fetch("/api/accounts").then(r=>r.json());
      const childAcc=accounts.find((a:any)=>Number(a.studentId)===Number(me.studentId)&&a.role==="student");
      if(!childAcc){ setLoading(false); return; }
      setChild(childAcc);
      const allGroups=await fetch("/api/groups").then(r=>r.json());
      const myGroups=allGroups.filter((g:any)=>(g.studentLogins||[]).includes(childAcc.login));
      setGroups(myGroups);
      const gr=await fetch(`/api/grades?studentLogin=${childAcc.login}`).then(r=>r.json());
      setGrades(gr);
      setLoading(false);
    };
    load();
  },[]);

  if(loading) return (
    <div className="flex items-center justify-center py-28 gap-3">
      <Loader2 size={18} className="animate-spin text-primary"/>
      <span className="text-slate-400 text-sm">Yuklanmoqda...</span>
    </div>
  );

  if(!child) return (
    <div className="bg-white rounded-2xl border border-slate-100 py-16 text-center">
      <div className="text-4xl mb-3">👤</div>
      <p className="text-slate-400 text-sm">Farzand akkaunt topilmadi</p>
    </div>
  );

  const avg = grades.length
    ? Math.round(grades.reduce((s:number,g:any)=>s+(g.score/g.maxScore)*100,0)/grades.length)
    : null;

  /* Radar: avg by type */
  const radarData = Object.entries(TYPE_LABEL).map(([key,label])=>{
    const typeGrades=grades.filter((g:any)=>g.type===key);
    const a=typeGrades.length
      ? Math.round(typeGrades.reduce((s:number,g:any)=>s+(g.score/g.maxScore)*100,0)/typeGrades.length)
      : 0;
    return { subject:label, A:a, fullMark:100 };
  }).filter(d=>d.A>0);

  const groupName=(id:string)=>groups.find(g=>g.id===id)?.name||id;

  const avgStyle = avg!==null ? scoreStyle(avg) : { color:"#94a3b8", bg:"#f8fafc" };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <div style={{ width:3,height:20,background:"linear-gradient(180deg,#818CF8,#38BDF8)",borderRadius:2 }}/>
          <h1 className="text-2xl font-black text-primary">Baholar</h1>
        </div>
        <p className="text-slate-400 text-sm ml-3.5">{child.name} ning akademik ko'rsatkichlari</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="rounded-2xl p-4 text-center border" style={{ background:"linear-gradient(135deg,#EEF2FF,#E0E7FF)",borderColor:"rgba(99,102,241,0.1)" }}>
          <div className="text-2xl font-black" style={{ color:"#4338CA" }}>{grades.length}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-medium">Jami baholar</div>
        </div>
        <div className="rounded-2xl p-4 text-center border" style={{ background:avgStyle.bg,borderColor:"rgba(0,0,0,0.04)" }}>
          <div className="text-2xl font-black" style={{ color:avgStyle.color }}>
            {avg!==null?`${avg}%`:"—"}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-medium">O'rtacha</div>
        </div>
        <div className="rounded-2xl p-4 text-center border" style={{ background:"linear-gradient(135deg,#FEFCE8,#FEF9C3)",borderColor:"rgba(201,162,39,0.1)" }}>
          <div className="text-2xl font-black" style={{ color:"#B45309" }}>{groups.length}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-medium">Guruhlar</div>
        </div>
      </div>

      {/* Radar chart */}
      {radarData.length>0&&(
        <div className="bg-white rounded-2xl border border-slate-100 p-5 mb-5" style={{ boxShadow:"0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-bold text-primary text-[13px]">Tur bo'yicha tahlil</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Radar diagramma</div>
            </div>
            <TrendingUp size={16} className="text-indigo-400"/>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <defs>
                <linearGradient id="rFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#6366F1" stopOpacity={0.35}/>
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <PolarGrid stroke="#f1f5f9"/>
              <PolarAngleAxis dataKey="subject" tick={{ fill:"#94a3b8",fontSize:11,fontWeight:600 }}/>
              <Tooltip content={<PT/>}/>
              <Radar name="O'rtacha %" dataKey="A" stroke="#6366F1" strokeWidth={2}
                fill="url(#rFill)"
                dot={{ fill:"#6366F1",r:4,strokeWidth:2,stroke:"white" }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Grade list */}
      {grades.length===0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 py-14 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-slate-400 text-sm">Baholar hali yo'q</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden" style={{ boxShadow:"0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="px-5 py-3.5 border-b border-slate-50">
            <div className="font-bold text-primary text-[13px]">Barcha baholar</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{grades.length} ta yozuv</div>
          </div>
          <div className="divide-y divide-slate-50">
            {[...grades].sort((a,b)=>b.date.localeCompare(a.date)).map((g:any)=>{
              const pct=Math.round((g.score/g.maxScore)*100);
              const s=scoreStyle(pct);
              return (
                <div key={g.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50/60 transition-colors">
                  {/* Type pill */}
                  <div className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-sm"
                    style={{ background:`${s.color}14` }}>
                    {g.type==="test"?"🧪":g.type==="quiz"?"❓":g.type==="homework"?"📝":"🎓"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-800 text-sm">{TYPE_LABEL[g.type]||g.type}</div>
                    <div className="text-[11px] text-slate-400 truncate">{groupName(g.groupId)} · {g.date}</div>
                    {g.comment&&<div className="text-[11px] text-slate-400 italic truncate">"{g.comment}"</div>}
                  </div>
                  {/* Score */}
                  <div className="flex-shrink-0 text-right">
                    <div className="text-sm font-black px-3 py-1 rounded-xl" style={{ color:s.color,background:s.bg }}>
                      {pct}%
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{g.score}/{g.maxScore}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
