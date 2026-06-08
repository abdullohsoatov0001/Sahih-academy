"use client";

import { useState, useEffect, useCallback } from "react";
import { Send, Loader2, RefreshCw, ChevronDown } from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";

type Group   = { id: string; name: string; studentLogins: string[]; };
type Account = { login: string; name: string; };
type Grade   = { id: string; groupId: string; studentLogin: string; type: string; score: number; maxScore: number; comment: string; date: string; };

const GRADE_TYPES = [
  { value: "test",     label: "Test"         },
  { value: "quiz",     label: "Quiz"         },
  { value: "homework", label: "Uy vazifasi"  },
  { value: "exam",     label: "Imtihon"      },
];

const gradeColor = (pct: number) =>
  pct >= 85 ? "bg-green-50 text-green-700 border-green-200"
  : pct >= 70 ? "bg-yellow-50 text-yellow-700 border-yellow-200"
  : "bg-red-50 text-red-600 border-red-200";

export default function TeacherGradesPage() {
  const [groups, setGroups]       = useState<Group[]>([]);
  const [accounts, setAccounts]   = useState<Account[]>([]);
  const [grades, setGrades]       = useState<Grade[]>([]);
  const [groupId, setGroupId]     = useState("");
  const [myLogin, setMyLogin]     = useState("");
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [saved, setSaved]         = useState(false);

  // Batch input state
  const [type, setType]         = useState("test");
  const [maxScore, setMaxScore] = useState("100");
  const [scores, setScores]     = useState<Record<string, string>>({});   // login → score string
  const [comments, setComments] = useState<Record<string, string>>({});  // login → comment

  const getName = (login: string) => accounts.find(a => a.login === login)?.name || login;

  const loadGrades = useCallback(async (gid: string) => {
    if (!gid) return;
    const data = await fetch(`/api/grades?groupId=${gid}`).then(r => r.json());
    setGrades(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => {
    const init = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me) return;
      setMyLogin(me.login);
      const [gr, ac] = await Promise.all([
        fetch(`/api/groups?teacher=${me.login}`).then(r => r.json()),
        fetch("/api/accounts").then(r => r.json()),
      ]);
      setGroups(gr);
      setAccounts(ac);
      if (gr.length > 0) {
        setGroupId(gr[0].id);
        await loadGrades(gr[0].id);
      }
      setLoading(false);
    };
    init();
  }, [loadGrades]);

  useEffect(() => {
    if (groupId) {
      setScores({});
      loadGrades(groupId);
    }
  }, [groupId, loadGrades]);

  const currentGroup  = groups.find(g => g.id === groupId);
  const students      = currentGroup?.studentLogins || [];
  const filledCount   = students.filter(l => scores[l]?.trim() !== "" && scores[l] !== undefined).length;

  const handleSave = async () => {
    const toSave = students.filter(l => scores[l]?.trim() !== "" && scores[l] !== undefined);
    if (toSave.length === 0) return;
    setSaving(true);
    try {
      await Promise.all(toSave.map(login =>
        fetch("/api/grades", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            groupId, teacherLogin: myLogin,
            studentLogin: login,
            type,
            score: Number(scores[login]),
            maxScore: Number(maxScore),
            comment: comments[login] || "",
          }),
        }).then(r => r.json())
      ));
      await loadGrades(groupId);
      setScores({});
      setComments({});
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally { setSaving(false); }
  };

  // Per-student last grade of current type
  const getLastGrade = (login: string) =>
    [...grades].reverse().find(g => g.studentLogin === login && g.type === type);

  // Overall average per student
  const getAvg = (login: string) => {
    const sg = grades.filter(g => g.studentLogin === login);
    if (!sg.length) return null;
    return Math.round(sg.reduce((s, g) => s + (g.score / g.maxScore) * 100, 0) / sg.length);
  };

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
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-primary">Baholar</h1>
          <p className="text-slate-500 text-sm">Barcha o'quvchilarga bir vaqtda baho qo'ying</p>
        </div>
      </div>

      {/* ── Top controls ── */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[160px]">
          <label className="block text-[10px] font-bold text-primary mb-1 uppercase tracking-wide">Guruh</label>
          <select value={groupId} onChange={e => setGroupId(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold">
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>

        <div className="min-w-[130px]">
          <label className="block text-[10px] font-bold text-primary mb-1 uppercase tracking-wide">Tur</label>
          <div className="relative">
            <select value={type} onChange={e => setType(e.target.value)}
              className="w-full appearance-none px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold pr-8">
              {GRADE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-3 text-slate-400 pointer-events-none" />
          </div>
        </div>

        <div className="w-24">
          <label className="block text-[10px] font-bold text-primary mb-1 uppercase tracking-wide">Maks ball</label>
          <input type="number" min={1} value={maxScore} onChange={e => setMaxScore(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-center font-mono focus:outline-none focus:border-gold" />
        </div>

        <button onClick={() => { setScores({}); setComments({}); }}
          className="flex items-center gap-1.5 px-3 py-2.5 border border-slate-200 rounded-xl text-xs text-slate-500 hover:bg-slate-50">
          <RefreshCw size={13} /> Tozalash
        </button>
      </div>

      {/* ── Batch grade table ── */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-primary uppercase tracking-wide">
              {students.length} o'quvchi
            </span>
            {filledCount > 0 && (
              <span className="ml-2 text-xs text-gold font-semibold">· {filledCount} ta to'ldirildi</span>
            )}
          </div>
          <span className="text-xs text-slate-400">
            {GRADE_TYPES.find(t => t.value === type)?.label} · /{maxScore} ball
          </span>
        </div>

        {students.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">Guruhda o'quvchi yo'q</div>
        ) : (
          <>
            <div className="divide-y divide-slate-50">
              {students.map((login, idx) => {
                const last = getLastGrade(login);
                const avg  = getAvg(login);
                const val  = scores[login] ?? "";
                const pct  = val !== "" ? Math.round((Number(val) / Number(maxScore)) * 100) : null;

                return (
                  <div key={login} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50/60 transition-colors">
                    {/* Index + Avatar */}
                    <span className="text-slate-300 text-sm w-5 text-center flex-shrink-0">{idx + 1}</span>
                    <div className={cn("w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0", getAvatarColor(getName(login)))}>
                      {getInitials(getName(login))}
                    </div>

                    {/* Name + prev grade */}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-primary text-sm truncate">{getName(login)}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        {last ? (
                          <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded border",
                            gradeColor(Math.round((last.score / last.maxScore) * 100)))}>
                            Oldingi: {last.score}/{last.maxScore}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-300">— hali baho yo'q</span>
                        )}
                        {avg !== null && (
                          <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-full",
                            avg >= 85 ? "bg-green-50 text-green-600" : avg >= 70 ? "bg-yellow-50 text-yellow-600" : "bg-red-50 text-red-500")}>
                            o'rt: {avg}%
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Score input */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          max={Number(maxScore)}
                          placeholder="—"
                          value={val}
                          onChange={e => setScores(prev => ({ ...prev, [login]: e.target.value }))}
                          className={cn(
                            "w-20 text-center font-mono font-bold text-sm px-2 py-2 rounded-xl border focus:outline-none transition-all",
                            pct === null
                              ? "border-slate-200 focus:border-gold bg-white"
                              : gradeColor(pct) + " focus:border-current"
                          )}
                        />
                        {pct !== null && (
                          <span className="absolute -top-4 left-0 right-0 text-center text-[10px] font-bold text-slate-400">
                            {pct}%
                          </span>
                        )}
                      </div>
                      <span className="text-slate-300 text-sm font-mono">/{maxScore}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Save button ── */}
            <div className="px-5 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-400">
                {filledCount === 0
                  ? "Ball kiriting va yuboring"
                  : `${filledCount} ta o'quvchi uchun baho · ota-onaga Telegram yuboriladi`}
              </div>
              <button
                onClick={handleSave}
                disabled={saving || filledCount === 0}
                className={cn(
                  "flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all",
                  filledCount > 0
                    ? "bg-gold text-primary shadow-gold hover:bg-gold-light"
                    : "bg-slate-100 text-slate-400 cursor-not-allowed"
                )}>
                {saving
                  ? <><Loader2 size={15} className="animate-spin" /> Saqlanmoqda...</>
                  : saved
                  ? <>✅ Saqlandi!</>
                  : <><Send size={15} /> {filledCount > 0 ? `${filledCount} ta baho yuborish` : "Yuborish"}</>}
              </button>
            </div>
          </>
        )}
      </div>

      {/* ── History table ── */}
      {grades.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 bg-slate-50">
            <span className="text-xs font-bold text-primary uppercase tracking-wide">Baholar tarixi</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                  <th className="text-left px-5 py-3">O'quvchi</th>
                  {GRADE_TYPES.map(t => (
                    <th key={t.value} className="text-center px-4 py-3">{t.label}</th>
                  ))}
                  <th className="text-center px-4 py-3">O'rtacha</th>
                </tr>
              </thead>
              <tbody>
                {students.map(login => {
                  const sg  = grades.filter(g => g.studentLogin === login);
                  const avg = getAvg(login);
                  return (
                    <tr key={login} className="border-t border-slate-50 hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold", getAvatarColor(getName(login)))}>
                            {getInitials(getName(login))}
                          </div>
                          <span className="font-medium text-primary text-sm">{getName(login)}</span>
                        </div>
                      </td>
                      {GRADE_TYPES.map(t => {
                        const g = [...sg].reverse().find(x => x.type === t.value);
                        if (!g) return <td key={t.value} className="px-4 py-3 text-center text-slate-200">—</td>;
                        const pct = Math.round((g.score / g.maxScore) * 100);
                        return (
                          <td key={t.value} className="px-4 py-3 text-center">
                            <span className={cn("text-xs font-bold px-2 py-1 rounded-lg border", gradeColor(pct))}>
                              {g.score}/{g.maxScore}
                            </span>
                          </td>
                        );
                      })}
                      <td className="px-4 py-3 text-center">
                        {avg !== null
                          ? <span className={cn("px-2.5 py-1 rounded-full text-xs font-black border", gradeColor(avg))}>{avg}%</span>
                          : <span className="text-slate-300">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
