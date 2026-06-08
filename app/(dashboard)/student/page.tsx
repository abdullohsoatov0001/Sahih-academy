"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle, CreditCard, TrendingUp, ArrowRight, Star, Loader2 } from "lucide-react";
import { cn, getInitials, getAvatarColor, formatDate } from "@/lib/utils";

const TYPE_LABEL: Record<string, string> = { test: "Test", quiz: "Quiz", homework: "Uy vazifasi", exam: "Imtihon" };
const TYPE_EMOJI: Record<string, string> = { test: "🧪", quiz: "❓", homework: "📝", exam: "🎓" };

const scoreStyle = (pct: number) =>
  pct >= 85 ? { c: "#059669", bg: "#ECFDF5" } :
  pct >= 70 ? { c: "#D97706", bg: "#FEFCE8" } :
              { c: "#DC2626", bg: "#FFF1F2" };

export default function StudentDashboard() {
  const [me,      setMe]      = useState<any>(null);
  const [groups,  setGroups]  = useState<any[]>([]);
  const [grades,  setGrades]  = useState<any[]>([]);
  const [hw,      setHw]      = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const user = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!user) { setLoading(false); return; }
      setMe(user);
      const allGroups = await fetch("/api/groups").then(r => r.json());
      const myGroups  = allGroups.filter((g: any) => (g.studentLogins || []).includes(user.login));
      setGroups(myGroups);
      const [gr, ...hwArr] = await Promise.all([
        fetch(`/api/grades?studentLogin=${user.login}`).then(r => r.json()),
        ...myGroups.map((g: any) => fetch(`/api/homework?groupId=${g.id}`).then(r => r.json())),
      ]);
      setGrades(gr);
      setHw(hwArr.flat());
      setLoading(false);
    };
    load();
  }, []);

  const hour     = new Date().getHours();
  const greeting = hour < 12 ? "Xayrli tong" : hour < 17 ? "Xayrli kun" : "Xayrli kech";

  if (loading) return (
    <div className="flex items-center justify-center h-64 gap-3">
      <Loader2 size={20} className="animate-spin text-primary" />
      <span className="text-slate-400 text-sm">Yuklanmoqda...</span>
    </div>
  );

  if (!me) return <div className="flex items-center justify-center h-64 text-slate-400">Tizimga kirish talab etiladi</div>;

  const avgGrade = grades.length
    ? Math.round(grades.reduce((s: number, g: any) => s + (g.score / g.maxScore) * 100, 0) / grades.length)
    : null;
  const activeHw  = hw.filter((h: any) => !h.submittedAt);
  const groupName = (id: string) => groups.find(g => g.id === id)?.name || id;

  const quick = [
    { label: "Kurslarim",  href: "/student/courses",    icon: BookOpen,    grad: "linear-gradient(135deg,#4338CA,#818CF8)", bg: "linear-gradient(135deg,#EEF2FF,#E0E7FF)", text: "#4338CA" },
    { label: "Davomat",    href: "/student/attendance", icon: CheckCircle, grad: "linear-gradient(135deg,#059669,#34D399)", bg: "linear-gradient(135deg,#ECFDF5,#D1FAE5)", text: "#059669" },
    { label: "Baholar",    href: "/student/grades",     icon: TrendingUp,  grad: "linear-gradient(135deg,#7C3AED,#A78BFA)", bg: "linear-gradient(135deg,#F5F3FF,#EDE9FE)", text: "#7C3AED" },
    { label: "To'lovlar",  href: "/student/payments",   icon: CreditCard,  grad: "linear-gradient(135deg,#B45309,#C9A227)", bg: "linear-gradient(135deg,#FEFCE8,#FEF9C3)", text: "#B45309" },
  ];

  return (
    <div>
      {/* ── Hero card ── */}
      <div className="rounded-3xl p-6 mb-6 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,#0B2C5C 0%,#13407D 60%,#1A4F99 100%)", boxShadow: "0 10px 40px rgba(11,44,92,0.35)" }}>
        <div className="absolute right-0 top-0 w-48 h-48 rounded-full" style={{ background: "rgba(201,162,39,0.1)", filter: "blur(40px)", transform: "translate(40%,-40%)" }} />
        <div className="absolute left-0 bottom-0 w-40 h-40 rounded-full" style={{ background: "rgba(99,102,241,0.12)", filter: "blur(36px)", transform: "translate(-30%,30%)" }} />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-5">
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-xl flex-shrink-0", getAvatarColor(me.name))}
              style={{ boxShadow: "0 6px 20px rgba(0,0,0,0.25)" }}>
              {getInitials(me.name)}
            </div>
            <div>
              <p className="text-white/50 text-[13px]">{greeting}!</p>
              <h1 className="text-2xl font-black">{me.name}</h1>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}>
            {[
              { v: groups.length, l: "Guruhlarim" },
              { v: avgGrade !== null ? `${avgGrade}%` : "—", l: "O'rtacha baho" },
              { v: grades.length, l: "Jami baholar" },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-xl font-black" style={{ color: "#C9A227" }}>{s.v}</div>
                <div className="text-white/40 text-[11px] mt-0.5">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Quick links ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {quick.map(q => (
          <Link key={q.href} href={q.href}
            className="rounded-2xl p-4 flex flex-col items-center gap-2.5 text-center hover:-translate-y-1 transition-all"
            style={{ background: q.bg, border: "1px solid rgba(0,0,0,0.04)" }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: q.grad, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 6px 16px ${q.text}30` }}>
              <q.icon size={18} color="white" />
            </div>
            <span className="text-[13px] font-bold" style={{ color: q.text }}>{q.label}</span>
          </Link>
        ))}
      </div>

      {/* ── Groups ── */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 mb-5" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
        <div className="flex items-center justify-between mb-4">
          <div className="font-bold text-primary text-[13px]">Mening guruhlarim</div>
          <Link href="/student/courses" className="flex items-center gap-1 text-[11px] text-indigo-500 font-semibold hover:text-indigo-600 transition-colors">
            Barchasi <ArrowRight size={11} />
          </Link>
        </div>
        {groups.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-6">Hali guruhga qo'shilmagan</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {groups.map((g, i) => {
              const palette = [
                { grad: "linear-gradient(135deg,#4338CA,#818CF8)", bg: "#EEF2FF" },
                { grad: "linear-gradient(135deg,#059669,#34D399)", bg: "#ECFDF5" },
                { grad: "linear-gradient(135deg,#B45309,#C9A227)", bg: "#FEFCE8" },
                { grad: "linear-gradient(135deg,#7C3AED,#A78BFA)", bg: "#F5F3FF" },
              ][i % 4];
              return (
                <div key={g.id} className="rounded-xl p-4 flex items-center gap-3" style={{ background: palette.bg }}>
                  <div style={{ width: 38, height: 38, borderRadius: 11, background: palette.grad, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 900, fontSize: 14 }}>
                    {g.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-primary text-sm truncate">{g.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">{g.schedule || "Jadval belgilanmagan"}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Active homework ── */}
      {activeHw.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5 mb-5" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="font-bold text-primary text-[13px] mb-4">Faol uy vazifalari</div>
          <div className="space-y-2.5">
            {activeHw.slice(0, 5).map((h: any) => {
              const overdue = h.dueDate && new Date(h.dueDate) < new Date();
              return (
                <div key={h.id} className="flex items-start gap-3 p-3.5 rounded-xl"
                  style={{ background: overdue ? "#FFF1F2" : "#F8FAFC", border: `1px solid ${overdue ? "rgba(220,38,38,0.08)" : "rgba(0,0,0,0.03)"}` }}>
                  <span className="text-xl mt-0.5">📚</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-800 text-sm">{h.title}</div>
                    <div className="text-[11px] text-slate-400">{groupName(h.groupId)}</div>
                    {h.description && <div className="text-[11px] text-slate-400 mt-0.5 truncate">{h.description}</div>}
                  </div>
                  {h.dueDate && (
                    <div className="text-[11px] font-bold flex-shrink-0 px-2.5 py-1 rounded-lg"
                      style={{ color: overdue ? "#DC2626" : "#059669", background: overdue ? "#FFE4E6" : "#D1FAE5" }}>
                      {formatDate(h.dueDate)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Recent grades ── */}
      {grades.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-50">
            <div className="font-bold text-primary text-[13px] flex items-center gap-2">
              <Star size={13} className="text-gold fill-gold" /> So'nggi baholar
            </div>
            <Link href="/student/grades" className="flex items-center gap-1 text-[11px] text-indigo-500 font-semibold hover:text-indigo-600 transition-colors">
              Barchasi <ArrowRight size={11} />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {[...grades].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6).map((g: any) => {
              const pct = Math.round((g.score / g.maxScore) * 100);
              const s = scoreStyle(pct);
              return (
                <div key={g.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50/70 transition-colors">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0" style={{ background: `${s.c}14` }}>
                    {TYPE_EMOJI[g.type] || "📝"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-800 text-sm truncate">{groupName(g.groupId)}</div>
                    <div className="text-[11px] text-slate-400">{TYPE_LABEL[g.type] || g.type} · {g.date}</div>
                  </div>
                  <div className="text-sm font-black px-3 py-1 rounded-xl flex-shrink-0" style={{ color: s.c, background: s.bg }}>
                    {g.score}<span className="opacity-50 font-semibold">/{g.maxScore}</span>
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
