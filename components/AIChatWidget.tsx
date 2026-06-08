"use client";

import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "bot"; text: string; time: string };

const BOT_NAME = "SAHIH Bot";

const RESPONSES: [RegExp, string][] = [
  [/narx|pul|to'lov|qancha/i, "Kurslarimiz narxi:\n• 🇬🇧 Ingliz tili: 450 000 – 550 000 so'm/oy\n• 🇷🇺 Rus tili: 400 000 so'm/oy\n• 📖 Arab tili: 350 000 – 480 000 so'm/oy\n• 📐 Matematika: 380 000 – 500 000 so'm/oy\n\nBepul sinov darsiga yozilishingiz mumkin! 🎯"],
  [/sinov|trial|bepul|birinchi/i, "Ha, birinchi dars mutlaqo BEPUL! 🎉\n\nSinov darsida:\n✅ O'qituvchi bilan tanishasiz\n✅ O'z darajangizni aniqlab olasiz\n✅ Guruh muhitini ko'rasiz\n\nYozilish uchun +998 90 123 45 67 ga qo'ng'iroq qiling yoki pastdagi formani to'ldiring."],
  [/ingliz|english|ielts/i, "🇬🇧 Ingliz tili kurslari:\n\n• A1 Boshlang'ich (3 oy) — 450 000 so'm/oy\n• B1 O'rta daraja (4 oy) — 550 000 so'm/oy\n• IELTS tayyorgarlik — alohida dastur\n\nO'qituvchi: Murod Aliyev (IELTS 8.0 sertifikati)\nJadval: Hafta 3 kun, ertalab yoki kechki guruhlar"],
  [/arab|arabic|quran|qur'on/i, "📖 Arab tili kurslari:\n\n• Qur'on o'qish va tajvid (6 oy) — 350 000 so'm/oy\n• Arab tili suhbat (4 oy) — 480 000 so'm/oy\n\nO'qituvchi: Jasur Toshmatov (Al-Azhar universiteti)\n95% o'quvchilar 3 oyda Qur'on o'qishni boshlaydi!"],
  [/rus|russian|kirill/i, "🇷🇺 Rus tili kursi:\n\n• A1 → B1 daraja (3-4 oy) — 400 000 so'm/oy\n• Kirill alifbosi, grammatika, suhbat\n\nO'qituvchi: Dilnoza Karimova (MDU bitiruvchisi, 6 yillik tajriba)\nHafta 2-3 kun, qulay jadval."],
  [/math|matematik|dtm|algebra/i, "📐 Matematika kurslari:\n\n• 5-7 sinf (3 oy) — 380 000 so'm/oy\n• DTM tayyorgarlik 8-11 sinf (6 oy) — 500 000 so'm/oy\n\nO'qituvchi: Nodira Yusupova (ToshDTU)\n✅ O'tgan yili 87% o'quvchilar DTM da 80+ ball oldi!"],
  [/manzil|adres|qayerda|joylash/i, "📍 Manzil:\nToshkent shahri, Yunusobod tumani\nAmir Temur ko'chasi 15-uy\n\n🕐 Ish vaqti:\nDu-Shan: 08:00 – 20:00\nYakshanba: 09:00 – 15:00\n\n📞 Tel: +998 90 123 45 67"],
  [/telefon|aloqa|bog'lan/i, "📞 Bizning kontaktlar:\n\nTelefon: +998 90 123 45 67\nTelefon 2: +998 71 200 00 00\nEmail: info@sahih.uz\nTelegram: @sahihacademy\n\nSoat 08:00–20:00 gacha qo'ng'iroq qilishingiz mumkin."],
  [/jadval|vaqt|dars/i, "📅 Dars jadvallari:\n\nErtangi guruhlar: 08:00, 09:00, 10:00\nTushdan keyingi: 13:00, 14:00, 15:00\nKechki guruhlar: 17:00, 18:00, 19:00\n\nMaktab jadvali bilan to'qnashmaydi. Qulay vaqtni tanlang!"],
  [/salom|assalom|hi|hello/i, "Assalomu alaykum! 👋\n\nMen SAHIH Academy yordamchisiman.\n\nSizga quyidagi savollar bo'yicha yordam bera olaman:\n• 📚 Kurslar haqida ma'lumot\n• 💰 Narxlar\n• 📅 Jadval\n• 📍 Manzil\n• 🎯 Sinov darsiga yozilish\n\nNima bilmoqchisiz?"],
  [/rahmat|thanks|spasibo/i, "Xush kelibsiz! 😊\n\nBoshqa savol bo'lsa, doim yordam berishga tayyorman.\n\nBepul sinov darsiga yozilish uchun saytdagi formani to'ldiring yoki +998 90 123 45 67 ga qo'ng'iroq qiling. 🎓"],
];

function getBotResponse(text: string): string {
  for (const [pattern, response] of RESPONSES) {
    if (pattern.test(text)) return response;
  }
  return `Savolingiz uchun rahmat! 🤔\n\nBatafsil ma'lumot uchun:\n📞 Tel: +998 90 123 45 67\n📧 info@sahih.uz\n\nYoki quyidagilar haqida so'rang:\n• Kurslar va narxlar\n• Dars jadvali\n• Sinov darsi\n• Manzil`;
}

function formatTime() {
  return new Date().toLocaleTimeString("uz", { hour: "2-digit", minute: "2-digit" });
}

export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "bot", text: "Assalomu alaykum! 👋 Men SAHIH Academy yordamchisiman.\n\nKurslar, narxlar, jadval haqida savollaringizga javob bera olaman. Nima bilmoqchisiz?", time: formatTime() },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    setMsgs((prev) => [...prev, { role: "user", text, time: formatTime() }]);
    setTyping(true);
    setTimeout(() => {
      const response = getBotResponse(text);
      setMsgs((prev) => [...prev, { role: "bot", text: response, time: formatTime() }]);
      setTyping(false);
    }, 800 + Math.random() * 600);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const QUICK = ["Kurs narxlari", "Sinov darsi", "Manzil", "Jadval"];

  return (
    <>
      {/* Chat window */}
      {open && (
        <div className="fixed bottom-20 right-4 sm:right-6 w-[340px] max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 flex flex-col overflow-hidden"
          style={{ height: "480px" }}>
          {/* Header */}
          <div className="bg-primary px-4 py-3 flex items-center gap-3">
            <div className="w-9 h-9 bg-gold rounded-xl flex items-center justify-center">
              <Bot size={18} className="text-primary" />
            </div>
            <div className="flex-1">
              <div className="text-white font-bold text-sm">{BOT_NAME}</div>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                <span className="text-white/60 text-xs">Online</span>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/60 hover:text-white">
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-50">
            {msgs.map((m, i) => (
              <div key={i} className={cn("flex gap-2", m.role === "user" && "flex-row-reverse")}>
                <div className={cn("w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
                  m.role === "bot" ? "bg-primary" : "bg-gold")}>
                  {m.role === "bot" ? <Bot size={14} className="text-white" /> : <User size={14} className="text-primary" />}
                </div>
                <div className={cn("max-w-[80%] flex flex-col gap-0.5", m.role === "user" && "items-end")}>
                  <div className={cn("rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap",
                    m.role === "bot" ? "bg-white text-slate-700 rounded-tl-sm border border-slate-100" : "bg-primary text-white rounded-tr-sm")}>
                    {m.text}
                  </div>
                  <span className="text-[10px] text-slate-400 px-1">{m.time}</span>
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center"><Bot size={14} className="text-white" /></div>
                <div className="bg-white rounded-2xl rounded-tl-sm px-3 py-2 border border-slate-100 flex items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick actions */}
          <div className="px-3 py-2 bg-white border-t border-slate-100">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {QUICK.map((q) => (
                <button key={q} onClick={() => { setInput(q); setTimeout(send, 50); }}
                  className="flex-shrink-0 text-[11px] font-medium bg-primary-50 text-primary border border-primary-100 px-2.5 py-1 rounded-full hover:bg-gold-pale hover:border-gold hover:text-gold transition-colors">
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey}
              placeholder="Xabar yozing..." maxLength={200}
              className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white transition-colors" />
            <button onClick={send} disabled={!input.trim()}
              className="w-9 h-9 bg-gold text-primary rounded-xl flex items-center justify-center hover:bg-gold-light disabled:opacity-40 transition-all flex-shrink-0">
              <Send size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Toggle button */}
      <button onClick={() => setOpen(!open)}
        className={cn("fixed bottom-4 right-4 sm:right-6 w-14 h-14 rounded-2xl shadow-gold flex items-center justify-center z-50 transition-all hover:scale-105 active:scale-95",
          open ? "bg-slate-600" : "bg-gold")}>
        {open ? <X size={22} className="text-white" /> : <MessageCircle size={24} className="text-primary" />}
        {!open && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold animate-pulse">
            1
          </span>
        )}
      </button>
    </>
  );
}
