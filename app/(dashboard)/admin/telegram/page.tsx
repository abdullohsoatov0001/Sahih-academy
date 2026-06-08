"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Send, Users, MessageSquare, CheckCircle2, XCircle,
  AlertCircle, RefreshCw, Bot, Copy, Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Chat = {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  joinedAt: string;
};

type HistoryItem = {
  message: string;
  sentAt: string;
  totalSent: number;
  total: number;
};

type Stats = {
  running: boolean;
  chats: Chat[];
  history: HistoryItem[];
};

const QUICK_MESSAGES = [
  { label: "To'lov eslatma",   text: "📌 *SAHIH Academy — To'lov eslatmasi*\n\nHurmatli ota-ona! Dekabr oyiga to'lovni amalga oshirishingizni so'raymiz.\n💰 To'lov: 1 050 000 so'm\n📅 Muddat: 2026-06-10\n\n📞 Savol bo'lsa: +998901234567" },
  { label: "Dars o'zgarishi",  text: "📅 *Dars jadvali o'zgardi!*\n\nErtangi dars (04.06) boshlanish vaqti o'zgartirildi:\n⏰ Yangi vaqt: 10:00 — 11:30\n\nUzr so'raymiz! SAHIH Academy" },
  { label: "Sinfxona o'zgardi",text: "🏫 *Sinfxona o'zgardi*\n\nBugundagi dars 203-xona o'rniga *105-xona*da o'tkaziladi.\n\nMalumot uchun: +998901234567" },
  { label: "Bayram tabrigi",   text: "🎉 *SAHIH Academy barcha o'quvchilari va ota-onalarni tabriklaymiz!*\n\nSizlarga sog'lik, baxt va muvaffaqiyat tilaymiz! 🌟\n\nSAHIH Academy jamoasi" },
];

export default function TelegramPage() {
  const [stats, setStats]       = useState<Stats>({ running: false, chats: [], history: [] });
  const [loading, setLoading]   = useState(true);
  const [message, setMessage]   = useState("");
  const [sending, setSending]   = useState(false);
  const [result, setResult]     = useState<{ ok: number; total: number; error?: string } | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/telegram/stats");
      setStats(await r.json());
    } catch {
      setStats({ running: false, chats: [], history: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const sendBroadcast = async () => {
    if (!message.trim()) return;
    setSending(true);
    setResult(null);
    try {
      const r = await fetch("/api/telegram/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await r.json();
      setResult(data);
      if (!data.error) { setMessage(""); loadStats(); }
    } catch {
      setResult({ ok: 0, total: 0, error: "Tarmoq xatosi" });
    } finally {
      setSending(false);
    }
  };

  const token = typeof window !== "undefined"
    ? null
    : null;

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-primary flex items-center gap-2">
            <Bot size={24} className="text-blue-500" /> Telegram Bot
          </h1>
          <p className="text-slate-500 text-sm">O'quvchilar va ota-onalarga xabar yuborish</p>
        </div>
        <button onClick={loadStats} disabled={loading}
          className="flex items-center gap-2 text-sm text-slate-500 border border-slate-200 px-3 py-2 rounded-xl hover:bg-slate-50 transition-all">
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Yangilash
        </button>
      </div>

      {/* Setup instructions if token not configured */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-6">
        <div className="flex items-start gap-3">
          <AlertCircle size={18} className="text-blue-500 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-bold text-blue-800 mb-2">Bot sozlash uchun:</p>
            <ol className="text-sm text-blue-700 space-y-1.5 list-decimal list-inside">
              <li>Telegramda <strong>@BotFather</strong> ga yozing</li>
              <li><code className="bg-blue-100 px-1.5 py-0.5 rounded font-mono">/newbot</code> buyrug'ini yuboring</li>
              <li>Bot nomini kiriting (masalan: <em>SAHIH Academy</em>)</li>
              <li>Username kiriting (masalan: <em>sahih_academy_bot</em>)</li>
              <li>Token oling va <code className="bg-blue-100 px-1.5 py-0.5 rounded font-mono">.env.local</code> fayliga qo'shing:</li>
            </ol>
            <div className="mt-3 flex items-center gap-2 bg-blue-100 rounded-xl px-4 py-2.5">
              <code className="text-blue-800 text-sm font-mono flex-1">
                TELEGRAM_BOT_TOKEN=123456:ABCdef...
              </code>
              <button
                onClick={() => navigator.clipboard?.writeText("TELEGRAM_BOT_TOKEN=")}
                className="text-blue-500 hover:text-blue-700">
                <Copy size={14} />
              </button>
            </div>
            <p className="text-sm text-blue-700 mt-3">
              Keyin terminal/CMD da botni ishga tushiring:
            </p>
            <div className="mt-1.5 bg-blue-100 rounded-xl px-4 py-2.5">
              <code className="text-blue-800 text-sm font-mono">npm run bot</code>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Bot status */}
        <div className={cn(
          "rounded-2xl border p-5 flex items-center gap-4",
          stats.running ? "bg-green-50 border-green-200" : "bg-slate-50 border-slate-200"
        )}>
          <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center",
            stats.running ? "bg-green-100" : "bg-slate-200")}>
            <Bot size={22} className={stats.running ? "text-green-600" : "text-slate-400"} />
          </div>
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Bot holati</div>
            <div className={cn("text-lg font-black", stats.running ? "text-green-700" : "text-slate-500")}>
              {stats.running ? "Ishlamoqda ✅" : "To'xtatilgan ⏸"}
            </div>
          </div>
        </div>

        {/* Users count */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
            <Users size={22} className="text-blue-500" />
          </div>
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Foydalanuvchilar</div>
            <div className="text-2xl font-black text-primary">{stats.chats.length}</div>
          </div>
        </div>

        {/* Messages sent */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center">
            <MessageSquare size={22} className="text-purple-500" />
          </div>
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Xabarlar tarixi</div>
            <div className="text-2xl font-black text-primary">{stats.history.length}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Broadcast form */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <h2 className="font-bold text-primary mb-4 flex items-center gap-2">
            <Send size={16} /> Broadcast xabar
          </h2>

          {/* Quick messages */}
          <div className="mb-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Tezkor shablonlar</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_MESSAGES.map((q) => (
                <button key={q.label} onClick={() => setMessage(q.text)}
                  className="text-xs px-3 py-1.5 bg-slate-50 hover:bg-gold/10 border border-slate-200 hover:border-gold/40 text-slate-600 rounded-lg transition-all">
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={7}
            placeholder={"Xabar matni...\n\nMarkdown qo'llab-quvvatlanadi:\n*qalin* _kursiv_ `kod`"}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm resize-none focus:outline-none focus:border-gold font-mono"
          />

          <div className="flex items-center justify-between mt-1 mb-4">
            <span className="text-xs text-slate-400">{message.length} belgi</span>
            <span className="text-xs text-slate-400">
              {stats.chats.length} ta foydalanuvchiga yuboriladi
            </span>
          </div>

          {result && (
            <div className={cn(
              "flex items-center gap-2 text-sm px-4 py-3 rounded-xl mb-4",
              result.error ? "bg-red-50 text-red-600 border border-red-100" : "bg-green-50 text-green-700 border border-green-100"
            )}>
              {result.error
                ? <><XCircle size={16} /> {result.error}</>
                : <><CheckCircle2 size={16} /> {result.ok}/{result.total} ta foydalanuvchiga yetkazildi</>
              }
            </div>
          )}

          <button
            onClick={sendBroadcast}
            disabled={sending || !message.trim() || !stats.running}
            className="w-full bg-gold text-primary font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 hover:bg-gold-light disabled:opacity-50 disabled:cursor-not-allowed transition-all">
            {sending
              ? <><RefreshCw size={14} className="animate-spin" /> Yuborilmoqda...</>
              : <><Send size={14} /> Hammaga yuborish ({stats.chats.length})</>
            }
          </button>
          {!stats.running && (
            <p className="text-xs text-center text-slate-400 mt-2">
              Yuborish uchun botni ishga tushiring: <code className="font-mono bg-slate-100 px-1 rounded">npm run bot</code>
            </p>
          )}
        </div>

        {/* Right column: Users + History */}
        <div className="space-y-4">
          {/* Connected users */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h3 className="font-bold text-primary text-sm mb-3 flex items-center gap-2">
              <Users size={14} /> Ulangan foydalanuvchilar ({stats.chats.length})
            </h3>
            {stats.chats.length === 0 ? (
              <div className="text-center py-6 text-slate-400">
                <Bot size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">Hali hech kim botga yozmagan</p>
                <p className="text-xs mt-1">Botni ulashib, /start yuboring</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {stats.chats.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-xl">
                    <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
                      {c.firstName?.[0] || "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-primary truncate">
                        {c.firstName} {c.lastName}
                      </div>
                      {c.username && <div className="text-xs text-slate-400">@{c.username}</div>}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {new Date(c.joinedAt).toLocaleDateString("uz")}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Broadcast history */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h3 className="font-bold text-primary text-sm mb-3 flex items-center gap-2">
              <Clock size={14} /> Xabarlar tarixi
            </h3>
            {stats.history.length === 0 ? (
              <div className="text-center py-4 text-slate-400 text-sm">Tarix bo'sh</div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {stats.history.map((h, i) => (
                  <div key={i} className="border border-slate-100 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-slate-400">
                        {new Date(h.sentAt).toLocaleString("uz")}
                      </span>
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full",
                        h.totalSent === h.total ? "bg-green-50 text-green-600" : "bg-yellow-50 text-yellow-600"
                      )}>
                        {h.totalSent}/{h.total} ✓
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 font-mono">
                      {h.message.replace(/\*/g, "").replace(/_/g, "")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
