"use client";

import { useState, useEffect } from "react";
import { Phone, PhoneCall, PhoneMissed, Loader2, Pencil, Check, X, CheckCircle2 } from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";

type AttRec = {
  id: string;
  teacherLogin: string;
  groupId: string;
  courseName: string;
  studentLogin: string;
  studentId: number;
  studentName: string;
  status: string;
  date: string;
  called: boolean;
  savedAt: string;
};

type Account = { id: string; login: string; name: string; role: string; studentId: number | null; phone?: string; };

const STATUS_LABEL: Record<string, { text: string; color: string }> = {
  absent:  { text: "Kelmadi",        color: "bg-red-50 text-red-500 border-red-200"    },
  late:    { text: "Kech keldi",      color: "bg-amber-50 text-amber-600 border-amber-200" },
  excused: { text: "Sababli kelmadi", color: "bg-slate-100 text-slate-500 border-slate-200" },
};

const FILTERS = [
  { key: "all",      label: "Hammasi" },
  { key: "today",    label: "Bugun"   },
  { key: "week",     label: "Hafta"   },
  { key: "uncalled", label: "Qo'ng'iroq qilinmagan" },
];

export default function TeacherCallsPage() {
  const [records, setRecords]   = useState<AttRec[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState("all");

  const [editingId, setEditingId]     = useState<string | null>(null);
  const [phoneInput, setPhoneInput]   = useState("");
  const [savingPhone, setSavingPhone] = useState(false);

  useEffect(() => {
    const init = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me) return;
      const [recs, accs] = await Promise.all([
        fetch(`/api/attendance?teacher=${me.login}`).then(r => r.json()),
        fetch("/api/accounts").then(r => r.json()),
      ]);
      setRecords(Array.isArray(recs) ? recs : []);
      setAccounts(Array.isArray(accs) ? accs : []);
      setLoading(false);
    };
    init();
  }, []);

  const toggleCalled = async (id: string, current: boolean) => {
    const next = !current;
    setRecords(prev => prev.map(r => r.id === id ? { ...r, called: next } : r));
    await fetch("/api/attendance", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, called: next }),
    });
  };

  const savePhone = async (accId: string) => {
    if (!phoneInput.trim()) return;
    setSavingPhone(true);
    await fetch(`/api/accounts/${accId}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: phoneInput.trim() }),
    });
    setAccounts(prev => prev.map(a => a.id === accId ? { ...a, phone: phoneInput.trim() } : a));
    setEditingId(null);
    setSavingPhone(false);
  };

  const getParent = (rec: AttRec) =>
    accounts.find(a => a.role === "parent" && Number(a.studentId) === Number(rec.studentId));

  // Apply filter
  const today = new Date().toISOString().split("T")[0];
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0];

  const filtered = records.filter(r => {
    if (filter === "today")    return r.date === today;
    if (filter === "week")     return r.date >= weekAgo;
    if (filter === "uncalled") return !r.called;
    return true;
  });

  // Group by date descending
  const byDate: Record<string, AttRec[]> = {};
  filtered.forEach(r => {
    if (!byDate[r.date]) byDate[r.date] = [];
    byDate[r.date].push(r);
  });
  const sortedDates = Object.keys(byDate).sort((a, b) => b.localeCompare(a));

  const uncalledCount = records.filter(r => !r.called).length;

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-slate-400 gap-2">
      <Loader2 size={18} className="animate-spin" /> Yuklanmoqda...
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-primary flex items-center gap-2">
            <PhoneCall size={22} className="text-green-500" /> Qo'ng'iroq ro'yxati
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Kelmagan o'quvchilarning ota-ona kontaktlari
          </p>
        </div>
        {uncalledCount > 0 && (
          <div className="bg-red-50 border border-red-100 px-4 py-2 rounded-xl flex items-center gap-2">
            <PhoneMissed size={14} className="text-red-500" />
            <span className="text-red-600 font-bold text-sm">{uncalledCount} ta qo'ng'iroq kutilmoqda</span>
          </div>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-semibold transition-all border",
              filter === f.key
                ? "bg-primary text-white border-primary"
                : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
            )}>
            {f.label}
            {f.key === "uncalled" && uncalledCount > 0 && (
              <span className="ml-1.5 bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
                {uncalledCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Empty state */}
      {sortedDates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
          <div className="text-4xl mb-3">📋</div>
          <div className="font-bold text-primary mb-1">
            {filter === "uncalled" ? "Barcha qo'ng'iroqlar amalga oshirilgan!" : "Hozircha ma'lumot yo'q"}
          </div>
          <p className="text-slate-400 text-sm">
            {filter === "uncalled"
              ? "Zo'r! Barcha ota-onalarga qo'ng'iroq qildingiz."
              : "Davomat belgilanganida bu yerda ko'rinadi"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedDates.map(date => {
            const dayRecs = byDate[date];
            const isToday = date === today;
            const dateObj = new Date(date);
            const dateLabel = isToday
              ? "Bugun"
              : dateObj.toLocaleDateString("uz-UZ", { day: "2-digit", month: "long", weekday: "long" });

            return (
              <div key={date} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                {/* Date header */}
                <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-xs font-black px-2.5 py-1 rounded-full",
                      isToday ? "bg-gold text-primary" : "bg-slate-200 text-slate-600"
                    )}>
                      {dateLabel}
                    </span>
                    <span className="text-xs text-slate-400">{dayRecs.length} ta o'quvchi</span>
                  </div>
                  <span className="text-xs text-slate-400">{date}</span>
                </div>

                {/* Records */}
                <div className="divide-y divide-slate-50">
                  {dayRecs.map(rec => {
                    const parent = getParent(rec);
                    const isEditing = parent && editingId === parent.id;
                    const cfg = STATUS_LABEL[rec.status] || STATUS_LABEL.absent;
                    return (
                      <div key={rec.id} className={cn(
                        "flex items-start gap-4 px-5 py-4 transition-colors",
                        rec.called ? "opacity-50 bg-green-50/30" : "hover:bg-slate-50/60"
                      )}>
                        {/* Student */}
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0",
                          getAvatarColor(rec.studentName)
                        )}>
                          {getInitials(rec.studentName)}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className={cn("font-bold text-sm", rec.called ? "line-through text-slate-400" : "text-primary")}>
                              {rec.studentName}
                            </span>
                            <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border", cfg.color)}>
                              {cfg.text}
                            </span>
                            <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                              {rec.courseName}
                            </span>
                          </div>

                          {/* Parent contact */}
                          {parent ? (
                            <div className="mt-2 bg-slate-50 rounded-xl p-3">
                              <div className="flex items-center gap-2 mb-2">
                                <div className={cn("w-5 h-5 rounded-full flex items-center justify-center text-white font-bold text-[8px] flex-shrink-0", getAvatarColor(parent.name))}>
                                  {getInitials(parent.name)}
                                </div>
                                <span className="text-xs font-semibold text-primary">{parent.name}</span>
                                <span className="text-[10px] text-slate-400">ota-ona</span>
                              </div>

                              {isEditing ? (
                                <div className="flex gap-1.5">
                                  <input
                                    autoFocus
                                    value={phoneInput}
                                    onChange={e => setPhoneInput(e.target.value)}
                                    onKeyDown={e => e.key === "Enter" && savePhone(parent.id)}
                                    placeholder="+998 90 000 00 00"
                                    className="flex-1 text-xs px-2.5 py-2 border border-gold rounded-xl focus:outline-none font-mono bg-white"
                                  />
                                  <button onClick={() => savePhone(parent.id)} disabled={savingPhone}
                                    className="px-2.5 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600">
                                    {savingPhone ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                                  </button>
                                  <button onClick={() => setEditingId(null)}
                                    className="px-2.5 py-2 bg-slate-200 text-slate-600 rounded-xl hover:bg-slate-300">
                                    <X size={12} />
                                  </button>
                                </div>
                              ) : parent.phone ? (
                                <div className="flex items-center gap-1.5">
                                  <a href={`tel:${parent.phone.replace(/\s/g, "")}`}
                                    className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold text-xs py-2.5 rounded-xl transition-colors">
                                    <Phone size={12} /> {parent.phone}
                                  </a>
                                  <button
                                    onClick={() => { setEditingId(parent.id); setPhoneInput(parent.phone || ""); }}
                                    className="p-2 border border-slate-200 rounded-xl text-slate-400 hover:text-primary bg-white">
                                    <Pencil size={12} />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => { setEditingId(parent.id); setPhoneInput(""); }}
                                  className="w-full flex items-center justify-center gap-1.5 border border-dashed border-slate-300 text-slate-400 hover:text-primary hover:border-gold text-xs py-2 rounded-xl transition-colors">
                                  <Phone size={11} /> Telefon raqam qo'shish
                                </button>
                              )}
                            </div>
                          ) : (
                            <div className="mt-2 text-xs text-slate-400 bg-slate-50 rounded-xl px-3 py-2">
                              Ota-ona akkaunt topilmadi
                            </div>
                          )}
                        </div>

                        {/* Called toggle */}
                        <button
                          onClick={() => toggleCalled(rec.id, rec.called)}
                          className={cn(
                            "flex-shrink-0 flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border transition-all",
                            rec.called
                              ? "bg-green-500 text-white border-green-500"
                              : "bg-white text-slate-400 border-slate-200 hover:border-green-300 hover:text-green-500"
                          )}>
                          <CheckCircle2 size={14} />
                          <span className="hidden sm:inline">{rec.called ? "Qo'ng'iroq qilindi" : "Belgilash"}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
