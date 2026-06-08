"use client";

import { useState, useEffect } from "react";
import { Users, BookOpen, Loader2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const SUBJECT_LABEL: Record<string, string> = {
  english: "Ingliz tili", russian: "Rus tili", arabic: "Arab tili",
  math: "Matematika", other: "Boshqa",
};
const SUBJECT_EMOJI: Record<string, string> = {
  english: "🇬🇧", russian: "🇷🇺", arabic: "🕌", math: "📐", other: "📚",
};
const SUBJECT_COLOR: Record<string, string> = {
  english: "bg-blue-50 text-blue-700 border-blue-100",
  russian: "bg-red-50 text-red-700 border-red-100",
  arabic:  "bg-green-50 text-green-700 border-green-100",
  math:    "bg-purple-50 text-purple-700 border-purple-100",
  other:   "bg-slate-50 text-slate-700 border-slate-100",
};

export default function CoursesPage() {
  const [groups,   setGroups]   = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [subject,  setSubject]  = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/groups").then(r => r.json()),
      fetch("/api/accounts").then(r => r.json()),
    ]).then(([g, a]) => { setGroups(g); setAccounts(a); setLoading(false); });
  }, []);

  const teacherName = (login: string) => accounts.find((a: any) => a.login === login)?.name || login;
  const subjects    = [...new Set(groups.map(g => g.subject).filter(Boolean))];
  const filtered    = subject ? groups.filter(g => g.subject === subject) : groups;

  if (loading) return (
    <div className="flex items-center justify-center py-28 text-slate-400 gap-2">
      <Loader2 size={20} className="animate-spin" /> Yuklanmoqda...
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-primary">Kurslar (Guruhlar)</h1>
          <p className="text-slate-500 text-sm">{groups.length} ta guruh · {groups.reduce((s, g) => s + (g.studentLogins || []).length, 0)} o'quvchi</p>
        </div>
        <Link href="/admin/groups"
          className="bg-gold text-primary font-bold text-sm px-5 py-2.5 rounded-xl shadow-gold hover:-translate-y-0.5 transition-all">
          + Yangi guruh
        </Link>
      </div>

      {/* Subject filter */}
      <div className="flex gap-2 flex-wrap mb-5">
        <button onClick={() => setSubject("")}
          className={cn("px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all",
            !subject ? "bg-primary text-white border-primary" : "bg-white border-slate-200 text-slate-500 hover:border-slate-300")}>
          Hammasi ({groups.length})
        </button>
        {subjects.map(s => (
          <button key={s} onClick={() => setSubject(s)}
            className={cn("px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all",
              subject === s ? "bg-primary text-white border-primary" : "bg-white border-slate-200 text-slate-500 hover:border-slate-300")}>
            {SUBJECT_EMOJI[s]} {SUBJECT_LABEL[s] || s} ({groups.filter(g => g.subject === s).length})
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(g => (
          <div key={g.id} className={cn("bg-white rounded-2xl border overflow-hidden hover:shadow-card transition-all", SUBJECT_COLOR[g.subject]?.split(" ")[2] || "border-slate-100")}>
            <div className={cn("px-5 py-4 border-b", SUBJECT_COLOR[g.subject] || "bg-slate-50 text-slate-700 border-slate-100")}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xl">{SUBJECT_EMOJI[g.subject] || "📚"}</span>
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/60")}>
                  {SUBJECT_LABEL[g.subject] || g.subject}
                </span>
              </div>
              <h3 className="font-black text-lg leading-snug">{g.name}</h3>
            </div>
            <div className="p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span>👨‍🏫</span>
                <span className="font-medium">{teacherName(g.teacherLogin)}</span>
              </div>
              {g.schedule && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span>📅</span><span>{g.schedule}</span>
                </div>
              )}
              {g.room && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span>🏫</span><span>Xona: {g.room}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Users size={12} />
                  <span>{(g.studentLogins || []).length} / {g.maxStudents || 15} o'quvchi</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full w-20 overflow-hidden">
                  <div className="h-full bg-gold rounded-full"
                    style={{ width: `${Math.min(100, Math.round(((g.studentLogins||[]).length / (g.maxStudents||15)) * 100))}%` }} />
                </div>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 py-16 text-center text-slate-400 text-sm">Guruhlar topilmadi</div>
        )}
      </div>
    </div>
  );
}
