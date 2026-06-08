"use client";

import { useState, useEffect } from "react";
import { Loader2, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<string, string> = { test: "Test", quiz: "Quiz", homework: "Uy vazifasi", exam: "Imtihon" };
const TYPE_EMOJI: Record<string, string> = { test: "🧪", quiz: "❓", homework: "📝", exam: "🎓" };

const scoreStyle = (pct: number) =>
  pct >= 85 ? { c: "#059669", bg: "#ECFDF5" } :
  pct >= 70 ? { c: "#D97706", bg: "#FEFCE8" } :
              { c: "#DC2626", bg: "#FFF1F2" };

type Grade = {
  id: string; groupId: string; studentLogin: string; teacherLogin: string;
  type: string; score: number; maxScore: number; comment: string; date: string;
};

export default function StudentGradesPage() {
  const [grades,  setGrades]  = useState<Grade[]>([]);
  const [groups,  setGroups]  = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState("");

  useEffect(() => {
    const load = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me) { setLoading(false); return; }
      const [gr, gs] = await Promise.all([
        fetch(`/api/grades?studentLogin=${me.login}`).then(r => r.json()),
        fetch(`/api/groups`).then(r => r.json()),
      ]);
      setGrades(gr);
      setGroups(gs.filter((g: any) => (g.studentLogins || []).includes(me.login)));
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

  const filtered = filter ? grades.filter(g => g.groupId === filter || g.type === filter) : grades;
  const avgOverall = grades.length
    ? Math.round(grades.reduce((s, g) => s + (g.score / g.maxScore) * 100, 0) / grades.length)
    : null;
  const avgStyle = avgOverall !== null ? scoreStyle(avgOverall) : { c: "#94A3B8", bg: "#F8FAFC" };
  const groupName = (id: string) => groups.find(g => g.id === id)?.name || id;

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <div style={{ width: 3, height: 20, background: "linear-gradient(180deg,#818CF8,#38BDF8)", borderRadius: 2 }} />
        <h1 className="text-2xl font-black text-primary">Baholar</h1>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="rounded-2xl p-4 text-center border" style={{ background: "linear-gradient(135deg,#EEF2FF,#E0E7FF)", borderColor: "rgba(99,102,241,0.1)" }}>
          <div className="text-2xl font-black" style={{ color: "#4338CA" }}>{grades.length}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-medium">Jami baholar</div>
        </div>
        <div className="rounded-2xl p-4 text-center border" style={{ background: avgStyle.bg, borderColor: "rgba(0,0,0,0.04)" }}>
          <div className="text-2xl font-black" style={{ color: avgStyle.c }}>{avgOverall !== null ? `${avgOverall}%` : "—"}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-medium">O'rtacha</div>
        </div>
        <div className="rounded-2xl p-4 text-center border" style={{ background: "linear-gradient(135deg,#FEFCE8,#FEF9C3)", borderColor: "rgba(201,162,39,0.1)" }}>
          <div className="text-2xl font-black" style={{ color: "#B45309" }}>{groups.length}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-medium">Guruhlar</div>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 mb-5 flex-wrap">
        <button onClick={() => setFilter("")}
          className="text-[12px] font-bold px-3.5 py-1.5 rounded-xl transition-all"
          style={!filter
            ? { background: "linear-gradient(135deg,#0B2C5C,#1A4F99)", color: "white", boxShadow: "0 6px 14px rgba(11,44,92,0.25)" }
            : { background: "#F1F5F9", color: "#64748B" }}>
          Hammasi
        </button>
        {Object.entries(TYPE_LABEL).map(([k, v]) => (
          <button key={k} onClick={() => setFilter(k)}
            className="text-[12px] font-bold px-3.5 py-1.5 rounded-xl transition-all"
            style={filter === k
              ? { background: "linear-gradient(135deg,#0B2C5C,#1A4F99)", color: "white", boxShadow: "0 6px 14px rgba(11,44,92,0.25)" }
              : { background: "#F1F5F9", color: "#64748B" }}>
            {TYPE_EMOJI[k]} {v}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 py-16 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-slate-400 text-sm">Baholar hali qo'yilmagan</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-50">
            <div className="font-bold text-primary text-[13px] flex items-center gap-2">
              <GraduationCap size={14} className="text-indigo-500" /> Barcha baholar
            </div>
            <span className="text-[11px] text-slate-400">{filtered.length} ta yozuv</span>
          </div>
          <div className="divide-y divide-slate-50">
            {[...filtered].sort((a, b) => b.date.localeCompare(a.date)).map((g) => {
              const pct = Math.round((g.score / g.maxScore) * 100);
              const s = scoreStyle(pct);
              return (
                <div key={g.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50/70 transition-colors">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0" style={{ background: `${s.c}14` }}>
                    {TYPE_EMOJI[g.type] || "📋"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-800 text-sm">{TYPE_LABEL[g.type] || g.type}</div>
                    <div className="text-[11px] text-slate-400">{groupName(g.groupId)} · {g.date}</div>
                    {g.comment && <div className="text-[11px] text-slate-400 italic mt-0.5 truncate">"{g.comment}"</div>}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-black px-3 py-1 rounded-xl" style={{ color: s.c, background: s.bg }}>{pct}%</div>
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
