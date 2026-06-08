"use client";

import { useEffect, useState } from "react";
import { BookOpen, User, Loader2, ShieldCheck } from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";

const SUBJECT_META: Record<string, { emoji: string; color: string; grad: string }> = {
  english: { emoji: "🇬🇧", color: "#38BDF8", grad: "linear-gradient(135deg,#0284C7,#38BDF8)" },
  russian: { emoji: "🇷🇺", color: "#F87171", grad: "linear-gradient(135deg,#DC2626,#F87171)" },
  arabic:  { emoji: "🕌",  color: "#34D399", grad: "linear-gradient(135deg,#059669,#34D399)" },
  math:    { emoji: "📐",  color: "#818CF8", grad: "linear-gradient(135deg,#4338CA,#818CF8)" },
  other:   { emoji: "📚",  color: "#FB923C", grad: "linear-gradient(135deg,#EA580C,#FB923C)" },
};

export default function ParentChildPage() {
  const [child,   setChild]   = useState<any>(null);
  const [groups,  setGroups]  = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me?.studentId) { setLoading(false); return; }
      const accounts = await fetch("/api/accounts").then(r => r.json());
      const childAcc = accounts.find((a: any) => Number(a.studentId) === Number(me.studentId) && a.role === "student");
      if (!childAcc) { setLoading(false); return; }
      setChild(childAcc);
      const allGroups = await fetch("/api/groups").then(r => r.json());
      setGroups(allGroups.filter((g: any) => (g.studentLogins || []).includes(childAcc.login)));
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

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <div style={{ width: 3, height: 20, background: "linear-gradient(180deg,#C9A227,#0B2C5C)", borderRadius: 2 }} />
        <h1 className="text-2xl font-black text-primary">Farzandim</h1>
      </div>

      {/* Hero card */}
      <div className="rounded-3xl p-6 mb-6 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,#0B2C5C 0%,#13407D 60%,#1A4F99 100%)", boxShadow: "0 10px 40px rgba(11,44,92,0.35)" }}>
        <div className="absolute right-0 top-0 w-48 h-48 rounded-full" style={{ background: "rgba(201,162,39,0.1)", filter: "blur(40px)", transform: "translate(40%,-40%)" }} />
        <div className="absolute left-0 bottom-0 w-40 h-40 rounded-full" style={{ background: "rgba(99,102,241,0.12)", filter: "blur(36px)", transform: "translate(-30%,30%)" }} />
        <div className="relative z-10 flex items-center gap-5">
          <div className={cn("w-20 h-20 rounded-2xl flex items-center justify-center text-white font-black text-2xl flex-shrink-0", getAvatarColor(child.name))}
            style={{ boxShadow: "0 8px 24px rgba(0,0,0,0.28)" }}>
            {getInitials(child.name)}
          </div>
          <div>
            <h2 className="text-2xl font-black mb-1.5">{child.name}</h2>
            <div className="flex gap-1.5 flex-wrap mb-2">
              {groups.map(g => (
                <span key={g.id} className="text-[11px] font-semibold px-2.5 py-1 rounded-lg" style={{ background: "rgba(255,255,255,0.1)" }}>
                  📚 {g.name}
                </span>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold" style={{ background: "rgba(52,211,153,0.18)", color: "#6EE7B7" }}>
              <ShieldCheck size={12} /> Faol o'quvchi
            </span>
          </div>
        </div>
      </div>

      {/* Info grid */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="font-bold text-primary text-[13px] mb-4 flex items-center gap-2">
            <User size={15} className="text-indigo-500" /> Asosiy ma'lumotlar
          </div>
          <div className="space-y-3">
            {[
              { label: "Ism familya", value: child.name },
              { label: "Login", value: child.login },
              { label: "Ro'yxatdan o'tgan", value: child.createdAt || "—" },
            ].map(item => (
              <div key={item.label} className="flex justify-between items-center text-sm pb-2.5 border-b border-slate-50 last:border-0 last:pb-0">
                <span className="text-slate-400 text-[12px]">{item.label}</span>
                <span className="font-semibold text-slate-700 text-[13px]">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="font-bold text-primary text-[13px] mb-4 flex items-center gap-2">
            <BookOpen size={15} className="text-emerald-500" /> Guruhlar ({groups.length})
          </div>
          {groups.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">Hali guruhga qo'shilmagan</p>
          ) : (
            <div className="space-y-2.5">
              {groups.map((g, i) => {
                const meta = SUBJECT_META[g.subject] || SUBJECT_META.other;
                return (
                  <div key={g.id} className="rounded-xl p-3.5 flex items-center gap-3" style={{ background: `${meta.color}10` }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: meta.grad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0, boxShadow: `0 4px 12px ${meta.color}30` }}>
                      {meta.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 text-sm truncate">{g.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">{g.schedule || "—"} · {g.teacherName || g.teacherLogin || "O'qituvchi belgilanmagan"}</div>
                    </div>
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
