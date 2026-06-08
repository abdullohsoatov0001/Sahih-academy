"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, XCircle, Clock3, ShieldCheck, TrendingUp, Loader2, LayoutGrid, CalendarCheck, GraduationCap } from "lucide-react";
import { cn, getInitials, getAvatarColor, formatDate } from "@/lib/utils";

const TYPE_LABEL: Record<string, string> = { test: "Test", quiz: "Quiz", homework: "Uy vazifasi", exam: "Imtihon" };
const STATUS_META: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  present: { label: "Keldi",    color: "#059669", bg: "#ECFDF5", icon: CheckCircle2 },
  absent:  { label: "Kelmadi",  color: "#DC2626", bg: "#FFF1F2", icon: XCircle },
  late:    { label: "Kechikdi", color: "#D97706", bg: "#FEFCE8", icon: Clock3 },
  excused: { label: "Sababli",  color: "#64748B", bg: "#F1F5F9", icon: ShieldCheck },
};

const scoreStyle = (pct: number) =>
  pct >= 85 ? { c: "#059669", bg: "#ECFDF5" } :
  pct >= 70 ? { c: "#D97706", bg: "#FEFCE8" } :
              { c: "#DC2626", bg: "#FFF1F2" };

const TABS = [
  { id: "overview",   label: "Umumiy",  icon: LayoutGrid },
  { id: "attendance", label: "Davomat", icon: CalendarCheck },
  { id: "grades",     label: "Baholar", icon: GraduationCap },
] as const;

export default function ParentDashboard() {
  const [child,     setChild]     = useState<any>(null);
  const [groups,    setGroups]    = useState<any[]>([]);
  const [grades,    setGrades]    = useState<any[]>([]);
  const [att,       setAtt]       = useState<any[]>([]);
  const [hw,        setHw]        = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState<"overview"|"attendance"|"grades">("overview");

  useEffect(() => {
    const load = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me?.studentId) { setLoading(false); return; }
      const accounts = await fetch("/api/accounts").then(r => r.json());
      const childAcc = accounts.find((a: any) => Number(a.studentId) === Number(me.studentId) && a.role === "student");
      if (!childAcc) { setLoading(false); return; }
      setChild(childAcc);
      const allGroups = await fetch("/api/groups").then(r => r.json());
      const myGroups  = allGroups.filter((g: any) => (g.studentLogins || []).includes(childAcc.login));
      setGroups(myGroups);
      const [gr, attData, ...hwArr] = await Promise.all([
        fetch(`/api/grades?studentLogin=${childAcc.login}`).then(r => r.json()),
        fetch(`/api/attendance?student=${childAcc.login}`).then(r => r.json()),
        ...myGroups.map((g: any) => fetch(`/api/homework?groupId=${g.id}`).then(r => r.json())),
      ]);
      setGrades(gr);
      setAtt(attData);
      setHw(hwArr.flat());
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-28 gap-3">
      <Loader2 size={20} className="animate-spin text-primary" />
      <span className="text-slate-400 text-sm">Yuklanmoqda...</span>
    </div>
  );

  if (!child) return (
    <div className="bg-white rounded-2xl border border-slate-100 py-16 text-center">
      <div className="text-4xl mb-3">👤</div>
      <p className="text-slate-400 text-sm">Farzand akkaunt topilmadi</p>
    </div>
  );

  const avgGrade = grades.length
    ? Math.round(grades.reduce((s: number, g: any) => s + (g.score / g.maxScore) * 100, 0) / grades.length)
    : null;
  const present     = att.filter(r => r.status === "present").length;
  const absentCount = att.filter(r => r.status === "absent").length;
  const lateCount   = att.filter(r => r.status === "late").length;
  const attRate     = att.length ? Math.round((present / att.length) * 100) : null;
  const groupName   = (id: string) => groups.find((g: any) => g.id === id)?.name || id;
  const activeHw    = hw.filter((h: any) => !h.submittedAt);

  return (
    <div>
      {/* ── Child hero card ── */}
      <div className="rounded-3xl p-6 mb-6 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,#0B2C5C 0%,#13407D 60%,#1A4F99 100%)", boxShadow: "0 10px 40px rgba(11,44,92,0.35)" }}>
        <div className="absolute right-0 top-0 w-48 h-48 rounded-full" style={{ background: "rgba(201,162,39,0.1)", filter: "blur(40px)", transform: "translate(40%,-40%)" }} />
        <div className="absolute left-0 bottom-0 w-40 h-40 rounded-full" style={{ background: "rgba(99,102,241,0.12)", filter: "blur(36px)", transform: "translate(-30%,30%)" }} />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-5">
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-xl flex-shrink-0", getAvatarColor(child.name))}
              style={{ boxShadow: "0 6px 20px rgba(0,0,0,0.25)" }}>
              {getInitials(child.name)}
            </div>
            <div>
              <p className="text-white/50 text-[13px]">Farzandingiz</p>
              <h1 className="text-2xl font-black">{child.name}</h1>
              {groups.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {groups.map((g: any) => (
                    <span key={g.id} className="text-[10px] font-semibold px-2 py-0.5 rounded-lg" style={{ background: "rgba(255,255,255,0.1)" }}>
                      {g.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}>
            {[
              { v: attRate !== null ? `${attRate}%` : "—", l: "Davomat" },
              { v: avgGrade !== null ? `${avgGrade}%` : "—", l: "O'rtacha baho" },
              { v: absentCount, l: "Kelmagan kunlar" },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-xl font-black" style={{ color: "#C9A227" }}>{s.v}</div>
                <div className="text-white/40 text-[11px] mt-0.5">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-2 mb-6">
        {TABS.map(t => {
          const active = activeTab === t.id;
          return (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={cn("flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all", active ? "text-white" : "text-slate-500 hover:text-slate-700")}
              style={active
                ? { background: "linear-gradient(135deg,#0B2C5C,#1A4F99)", boxShadow: "0 6px 16px rgba(11,44,92,0.28)" }
                : { background: "#F1F5F9" }}>
              <t.icon size={15} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ── OVERVIEW ── */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-100 p-5" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
            <div className="font-bold text-primary text-[13px] mb-4">Guruhlar</div>
            {groups.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-6">Guruhga biriktirilmagan</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {groups.map((g: any, i: number) => {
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
                        <div className="text-[11px] text-slate-400 truncate">{g.teacherName || g.teacherLogin || g.schedule || "—"}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {activeHw.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 p-5" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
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
        </div>
      )}

      {/* ── ATTENDANCE ── */}
      {activeTab === "attendance" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { l: "Keldi",    v: present,    c: "#059669", bg: "linear-gradient(135deg,#ECFDF5,#D1FAE5)" },
              { l: "Kelmadi",  v: absentCount,c: "#DC2626", bg: "linear-gradient(135deg,#FFF1F2,#FFE4E6)" },
              { l: "Kechikdi", v: lateCount,  c: "#D97706", bg: "linear-gradient(135deg,#FEFCE8,#FEF9C3)" },
              { l: "Davomat",  v: attRate !== null ? `${attRate}%` : "—", c: "#4338CA", bg: "linear-gradient(135deg,#EEF2FF,#E0E7FF)" },
            ].map((s, i) => (
              <div key={i} className="rounded-2xl p-4 text-center" style={{ background: s.bg, border: "1px solid rgba(0,0,0,0.04)" }}>
                <div className="text-2xl font-black" style={{ color: s.c }}>{s.v}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 font-medium">{s.l}</div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
            <div className="px-5 py-3.5 border-b border-slate-50">
              <div className="font-bold text-primary text-[13px]">Davomat tarixi</div>
            </div>
            {att.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-10">Davomat yozuvlari hali yo'q</p>
            ) : (
              <div className="divide-y divide-slate-50">
                {[...att].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12).map((r: any) => {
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
            )}
          </div>
        </div>
      )}

      {/* ── GRADES ── */}
      {activeTab === "grades" && (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-50">
            <div className="font-bold text-primary text-[13px] flex items-center gap-2">
              <TrendingUp size={13} className="text-indigo-500" /> Baholar
            </div>
            {avgGrade !== null && (
              <span className="text-[11px] font-black px-2.5 py-1 rounded-lg" style={{ color: scoreStyle(avgGrade).c, background: scoreStyle(avgGrade).bg }}>
                O'rtacha {avgGrade}%
              </span>
            )}
          </div>
          {grades.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-10">Baholar hali yo'q</p>
          ) : (
            <div className="divide-y divide-slate-50">
              {[...grades].sort((a, b) => b.date.localeCompare(a.date)).map((g: any) => {
                const pct = Math.round((g.score / g.maxScore) * 100);
                const s = scoreStyle(pct);
                return (
                  <div key={g.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50/70 transition-colors">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0" style={{ background: `${s.c}14` }}>
                      {g.type === "test" ? "🧪" : g.type === "quiz" ? "❓" : g.type === "homework" ? "📝" : "🎓"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-800 text-sm truncate">{TYPE_LABEL[g.type] || g.type}</div>
                      <div className="text-[11px] text-slate-400">{groupName(g.groupId)} · {g.date}</div>
                      {g.comment && <div className="text-[11px] text-slate-400 italic truncate">"{g.comment}"</div>}
                    </div>
                    <div className="text-sm font-black px-3 py-1 rounded-xl flex-shrink-0" style={{ color: s.c, background: s.bg }}>
                      {g.score}<span className="opacity-50 font-semibold">/{g.maxScore}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
