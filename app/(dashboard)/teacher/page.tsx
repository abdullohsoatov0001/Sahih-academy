"use client";

import { useState, useEffect } from "react";
import { BookOpen, Users, FileText, Star, Loader2 } from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";

type Group = { id:string; name:string; subject:string; schedule:string; room:string; studentLogins:string[]; isActive:boolean; };
type Account = { login:string; name:string; role:string; };

const SUBJECT_META: Record<string,{ emoji:string; color:string; grad:string }> = {
  english: { emoji:"🇬🇧", color:"#38BDF8", grad:"linear-gradient(135deg,#0284C7,#38BDF8)" },
  russian: { emoji:"🇷🇺", color:"#F87171", grad:"linear-gradient(135deg,#DC2626,#F87171)" },
  arabic:  { emoji:"🕌",  color:"#34D399", grad:"linear-gradient(135deg,#059669,#34D399)" },
  math:    { emoji:"📐",  color:"#818CF8", grad:"linear-gradient(135deg,#4338CA,#818CF8)" },
  other:   { emoji:"📚",  color:"#FB923C", grad:"linear-gradient(135deg,#EA580C,#FB923C)" },
};

export default function TeacherDashboard() {
  const [groups,   setGroups]   = useState<Group[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [user,     setUser]     = useState<{name:string;login:string}|null>(null);
  const [loading,  setLoading]  = useState(true);
  const [gradeCount, setGradeCount] = useState(0);
  const [hwCount,  setHwCount]  = useState(0);

  useEffect(()=>{
    const init=async()=>{
      const me=await fetch("/api/me").then(r=>r.ok?r.json():null);
      if(!me) return;
      setUser(me);
      const [gr,ac,grades,hw]=await Promise.all([
        fetch(`/api/groups?teacher=${me.login}`).then(r=>r.json()),
        fetch("/api/accounts").then(r=>r.json()),
        fetch(`/api/grades?teacherLogin=${me.login}`).then(r=>r.json()).catch(()=>[]),
        fetch(`/api/homework?teacher=${me.login}`).then(r=>r.json()).catch(()=>[]),
      ]);
      setGroups(gr);
      setAccounts(ac);
      setGradeCount(Array.isArray(grades)?grades.length:0);
      setHwCount(Array.isArray(hw)?hw.filter((h:any)=>new Date(h.dueDate)>=new Date()).length:0);
      setLoading(false);
    };
    init();
  },[]);

  const getName=(login:string)=>accounts.find(a=>a.login===login)?.name||login;
  const totalStudents=groups.reduce((s,g)=>s+g.studentLogins.length,0);

  if(loading) return (
    <div className="flex items-center justify-center py-24 gap-3">
      <Loader2 size={20} className="animate-spin text-primary"/>
      <span className="text-slate-400 text-sm">Yuklanmoqda...</span>
    </div>
  );

  const kpis = [
    { icon:BookOpen, label:"Guruhlarim",    value:groups.length,  grad:"linear-gradient(135deg,#EEF2FF,#E0E7FF)", iconGrad:"linear-gradient(135deg,#4338CA,#818CF8)", text:"#4338CA" },
    { icon:Users,    label:"O'quvchilar",   value:totalStudents,  grad:"linear-gradient(135deg,#ECFDF5,#D1FAE5)", iconGrad:"linear-gradient(135deg,#059669,#34D399)", text:"#059669" },
    { icon:FileText, label:"Topshiriqlar",  value:hwCount,        grad:"linear-gradient(135deg,#F5F3FF,#EDE9FE)", iconGrad:"linear-gradient(135deg,#7C3AED,#8B5CF6)", text:"#7C3AED" },
    { icon:Star,     label:"Baholar",       value:gradeCount,     grad:"linear-gradient(135deg,#FEFCE8,#FEF9C3)", iconGrad:"linear-gradient(135deg,#B45309,#C9A227)", text:"#B45309" },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-7">
        <div className="flex items-center gap-2 mb-1">
          <div style={{ width:3,height:20,background:"linear-gradient(180deg,#C9A227,#0B2C5C)",borderRadius:2 }}/>
          <h1 className="text-2xl font-black text-primary">Kabinet</h1>
        </div>
        <p className="text-slate-400 text-sm ml-3.5">{user?.name}</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
        {kpis.map(k=>(
          <div key={k.label} className="rounded-2xl p-4 hover:-translate-y-0.5 transition-all"
            style={{ background:k.grad,border:"1px solid rgba(0,0,0,0.04)" }}>
            <div style={{ width:36,height:36,borderRadius:10,background:k.iconGrad,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12,boxShadow:`0 4px 12px ${k.text}28` }}>
              <k.icon size={17} color="white"/>
            </div>
            <div className="text-2xl font-black" style={{ color:k.text,lineHeight:1,marginBottom:3 }}>{k.value}</div>
            <div className="text-[13px] font-semibold text-slate-600">{k.label}</div>
          </div>
        ))}
      </div>

      {groups.length===0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-14 text-center">
          <div className="text-5xl mb-3">📭</div>
          <div className="font-bold text-primary mb-1">Sizga hali guruh tayinlanmagan</div>
          <p className="text-slate-400 text-sm">Menejer yoki administrator bilan bog'laning</p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 mb-4">
            <div style={{ width:3,height:16,background:"linear-gradient(180deg,#818CF8,#38BDF8)",borderRadius:2 }}/>
            <h2 className="font-bold text-primary text-sm tracking-wide">Mening guruhlarim</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {groups.map(g=>{
              const meta=SUBJECT_META[g.subject]||SUBJECT_META.other;
              const fillPct=Math.min((g.studentLogins.length/15)*100,100);
              return (
                <div key={g.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:-translate-y-0.5 transition-all"
                  style={{ boxShadow:"0 2px 12px rgba(0,0,0,0.04)" }}>
                  {/* Colored top bar */}
                  <div style={{ height:4,background:meta.grad }}/>
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div style={{ width:44,height:44,borderRadius:14,background:meta.grad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,boxShadow:`0 4px 12px ${meta.color}30` }}>
                          {meta.emoji}
                        </div>
                        <div>
                          <h4 className="font-bold text-primary text-sm leading-tight">{g.name}</h4>
                          {g.schedule&&<p className="text-[11px] text-slate-400 mt-0.5">{g.schedule}</p>}
                        </div>
                      </div>
                      {g.room&&(
                        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-xl flex-shrink-0"
                          style={{ background:`${meta.color}15`,color:meta.color }}>
                          {g.room}-xona
                        </span>
                      )}
                    </div>

                    {/* Progress */}
                    <div className="mb-3">
                      <div className="flex justify-between text-[11px] mb-1.5">
                        <span className="text-slate-400">O'quvchilar</span>
                        <span className="font-bold" style={{ color:meta.color }}>{g.studentLogins.length}/15</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ background:`${meta.color}15` }}>
                        <div className="h-full rounded-full transition-all" style={{ width:`${fillPct}%`,background:meta.grad,boxShadow:`0 0 8px ${meta.color}40` }}/>
                      </div>
                    </div>

                    {/* Avatar stack */}
                    {g.studentLogins.length>0&&(
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                          {g.studentLogins.slice(0,5).map(login=>(
                            <div key={login}
                              className={cn("w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-white font-bold text-[9px]",getAvatarColor(getName(login)))}>
                              {getInitials(getName(login))}
                            </div>
                          ))}
                          {g.studentLogins.length>5&&(
                            <div className="w-7 h-7 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-slate-500 text-[9px] font-bold">
                              +{g.studentLogins.length-5}
                            </div>
                          )}
                        </div>
                        {!g.isActive&&(
                          <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Nofaol</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
