"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Group = { id: string; name: string; subject: string; schedule: string; room: string; studentLogins: string[]; isActive: boolean; };

const SUBJECT_EMOJI: Record<string, string> = {
  english: "🇬🇧", russian: "🇷🇺", arabic: "🕌", math: "📐", other: "📚",
};
const SUBJECT_COLOR: Record<string, string> = {
  english: "bg-blue-50 text-blue-700", russian: "bg-purple-50 text-purple-700",
  arabic: "bg-green-50 text-green-700", math: "bg-orange-50 text-orange-700",
  other: "bg-slate-50 text-slate-600",
};
const DAYS = ["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
const DAY_ABBR: Record<string, string> = {
  Du: "Dushanba", Se: "Seshanba", Cho: "Chorshanba", Chor: "Chorshanba",
  Pay: "Payshanba", Pa: "Payshanba", Ju: "Juma", Shan: "Shanba",
};

function getDaysFromSchedule(schedule: string): string[] {
  if (!schedule) return [];
  const dayPart = schedule.split(/\d/)[0].trim().replace(/–/g, ",");
  const tokens = dayPart.split(",").map(t => t.trim()).filter(Boolean);
  const result: string[] = [];
  tokens.forEach(tok => {
    const full = DAY_ABBR[tok] || DAYS.find(d => d.toLowerCase().startsWith(tok.toLowerCase().slice(0, 3)));
    if (full && !result.includes(full)) result.push(full);
  });
  return result;
}

function getTimeFromSchedule(schedule: string): string {
  const match = schedule.match(/(\d{2}:\d{2}[–-]\d{2}:\d{2})/);
  return match ? match[1] : schedule;
}

export default function TeacherSchedulePage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me) return;
      const gr = await fetch(`/api/groups?teacher=${me.login}`).then(r => r.json());
      setGroups(gr);
      setLoading(false);
    };
    init();
  }, []);

  const totalLessons = groups.reduce((s, g) => s + getDaysFromSchedule(g.schedule).length, 0);

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-slate-400 gap-2">
      <Loader2 size={18} className="animate-spin" /> Yuklanmoqda...
    </div>
  );

  if (groups.length === 0) return (
    <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
      <div className="text-4xl mb-3">📭</div>
      <p className="text-slate-400 text-sm">Sizga hali guruh tayinlanmagan</p>
    </div>
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-primary">Jadval</h1>
        <p className="text-slate-500 text-sm">Haftalik dars jadvali</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Guruhlar",         value: groups.length,       color: "text-primary"    },
          { label: "Darslar/hafta",    value: totalLessons,        color: "text-gold"       },
          { label: "Soat/hafta",       value: `${(totalLessons * 1.5).toFixed(1)}h`, color: "text-green-600" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-4 text-center">
            <div className={cn("text-2xl font-black", s.color)}>{s.value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Weekly grid */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden mb-5">
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[640px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-3 py-3 text-left text-slate-400 font-semibold w-24">Kun</th>
                {groups.map(g => (
                  <th key={g.id} className="px-2 py-3 text-center font-semibold text-slate-600">
                    <div className="flex flex-col items-center gap-0.5">
                      <span>{SUBJECT_EMOJI[g.subject] || "📚"}</span>
                      <span className="text-[10px] leading-tight max-w-[80px] truncate">{g.name}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAYS.map(day => {
                const hasAny = groups.some(g => getDaysFromSchedule(g.schedule).includes(day));
                if (!hasAny) return null;
                return (
                  <tr key={day} className="border-t border-slate-50">
                    <td className="px-3 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">{day}</td>
                    {groups.map(g => {
                      const hasDay = getDaysFromSchedule(g.schedule).includes(day);
                      return (
                        <td key={g.id} className="px-1 py-1 align-middle">
                          {hasDay && (
                            <div className={cn("rounded-lg px-2 py-1.5 text-center", SUBJECT_COLOR[g.subject] || SUBJECT_COLOR.other)}>
                              <div className="font-bold text-[10px]">{getTimeFromSchedule(g.schedule)}</div>
                              {g.room && <div className="text-[9px] opacity-70">{g.room}-xona</div>}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* List view */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-bold text-primary text-sm">📋 Guruhlar jadvali</h3>
        </div>
        <div className="divide-y divide-slate-50">
          {groups.map(g => (
            <div key={g.id} className="flex items-center gap-4 px-5 py-3.5">
              <span className="text-2xl">{SUBJECT_EMOJI[g.subject] || "📚"}</span>
              <div className="flex-1">
                <div className="font-semibold text-primary text-sm">{g.name}</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {g.schedule || "Jadval belgilanmagan"}
                  {g.room && ` · ${g.room}-xona`}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400">{g.studentLogins.length} o'quvchi</div>
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full",
                  g.isActive ? "bg-green-50 text-green-600" : "bg-slate-100 text-slate-400")}>
                  {g.isActive ? "Faol" : "Nofaol"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
