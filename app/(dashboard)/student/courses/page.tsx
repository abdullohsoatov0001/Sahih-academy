"use client";

import { useState, useEffect } from "react";
import { Loader2, Users, Clock, GraduationCap } from "lucide-react";

const SUBJECT_META: Record<string, { emoji: string; color: string; grad: string }> = {
  english: { emoji: "🇬🇧", color: "#38BDF8", grad: "linear-gradient(135deg,#0284C7,#38BDF8)" },
  russian: { emoji: "🇷🇺", color: "#F87171", grad: "linear-gradient(135deg,#DC2626,#F87171)" },
  arabic:  { emoji: "🕌",  color: "#34D399", grad: "linear-gradient(135deg,#059669,#34D399)" },
  math:    { emoji: "📐",  color: "#818CF8", grad: "linear-gradient(135deg,#4338CA,#818CF8)" },
  other:   { emoji: "📚",  color: "#FB923C", grad: "linear-gradient(135deg,#EA580C,#FB923C)" },
};

export default function StudentCoursesPage() {
  const [groups,  setGroups]  = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me) { setLoading(false); return; }
      const all = await fetch("/api/groups").then(r => r.json());
      setGroups(all.filter((g: any) => (g.studentLogins || []).includes(me.login)));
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

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <div style={{ width: 3, height: 20, background: "linear-gradient(180deg,#818CF8,#38BDF8)", borderRadius: 2 }} />
        <h1 className="text-2xl font-black text-primary">Guruhlarim</h1>
      </div>

      {groups.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-14 text-center">
          <div className="text-5xl mb-3">📭</div>
          <div className="font-bold text-primary mb-1">Hali hech qanday guruhga qo'shilmagan</div>
          <p className="text-slate-400 text-sm">Menejerga murojaat qiling</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {groups.map(g => {
            const meta = SUBJECT_META[g.subject] || SUBJECT_META.other;
            return (
              <div key={g.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:-translate-y-0.5 transition-all"
                style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
                <div style={{ height: 4, background: meta.grad }} />
                <div className="p-5">
                  <div className="flex items-start gap-3 mb-4">
                    <div style={{ width: 44, height: 44, borderRadius: 14, background: meta.grad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0, boxShadow: `0 4px 12px ${meta.color}30` }}>
                      {meta.emoji}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-primary text-[15px] leading-tight truncate">{g.name}</h3>
                      {g.subject && <p className="text-[11px] text-slate-400 mt-0.5 capitalize">{g.subject}</p>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    {g.teacherName && (
                      <div className="flex items-center gap-2 text-[13px] text-slate-600">
                        <GraduationCap size={14} className="text-slate-400 flex-shrink-0" />
                        <span className="truncate">{g.teacherName}</span>
                      </div>
                    )}
                    {g.schedule && (
                      <div className="flex items-center gap-2 text-[13px] text-slate-500">
                        <Clock size={14} className="text-slate-400 flex-shrink-0" />
                        <span className="truncate">{g.schedule}</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg"
                    style={{ color: meta.color, background: `${meta.color}15` }}>
                    <Users size={12} />
                    {(g.studentLogins || []).length} o'quvchi
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
