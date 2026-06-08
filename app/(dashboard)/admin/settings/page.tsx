"use client";

import { useState } from "react";
import { Save, Bell, Globe, Shield, Database, Loader2, Palette, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme, THEMES } from "@/lib/theme";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    academy_name: "SAHIH Academy",
    phone: "+998 90 123 45 67",
    email: "info@sahih.uz",
    address: "Toshkent, Yunusobod tumani, Amir Temur ko'chasi 15",
    working_hours: "08:00 – 20:00",
    telegram_bot: false,
    notify_attendance: true,
    notify_payment: true,
    notify_homework: false,
    language: "uz",
  });

  const save = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaved(true);
    setSaving(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const Field = ({ label, k, type = "text", ph = "" }: { label: string; k: keyof typeof settings; type?: string; ph?: string }) => (
    <div>
      <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">{label}</label>
      <input type={type} value={settings[k] as string}
        onChange={e => setSettings(prev => ({ ...prev, [k]: e.target.value }))}
        placeholder={ph}
        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
    </div>
  );

  const Toggle = ({ label, desc, k }: { label: string; desc: string; k: keyof typeof settings }) => (
    <div className="flex items-center justify-between py-3">
      <div>
        <div className="text-sm font-semibold text-primary">{label}</div>
        <div className="text-xs text-slate-400">{desc}</div>
      </div>
      <button onClick={() => setSettings(prev => ({ ...prev, [k]: !prev[k] }))}
        className={cn("relative w-11 h-6 rounded-full transition-colors flex-shrink-0",
          settings[k] ? "bg-gold" : "bg-slate-200")}>
        <div className={cn("absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform",
          settings[k] ? "translate-x-5.5" : "translate-x-0.5")} />
      </button>
    </div>
  );

  const sections = [
    {
      icon: Globe, title: "Umumiy ma'lumotlar",
      content: (
        <div className="space-y-4">
          <Field label="Akademiya nomi" k="academy_name" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Telefon" k="phone" ph="+998 90 000 00 00" />
            <Field label="Email" k="email" ph="info@sahih.uz" />
          </div>
          <Field label="Manzil" k="address" />
          <Field label="Ish vaqti" k="working_hours" ph="08:00 – 20:00" />
        </div>
      )
    },
    {
      icon: Bell, title: "Bildirishnomalar",
      content: (
        <div className="divide-y divide-slate-100">
          <Toggle label="Telegram bot" desc="O'quvchi va ota-onalarga bildirishnomalar" k="telegram_bot" />
          <Toggle label="Davomat bildirishnomasi" desc="Dars qoldirilganda ota-onaga xabar" k="notify_attendance" />
          <Toggle label="To'lov eslatmasi" desc="To'lov muddati yaqinlashganda xabar" k="notify_payment" />
          <Toggle label="Vazifa bildirishnomasi" desc="Yangi uy vazifasi berilganda xabar" k="notify_homework" />
        </div>
      )
    },
    {
      icon: Database, title: "Ma'lumotlar bazasi",
      content: (
        <div className="space-y-3">
          <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl px-4 py-3">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <div>
              <div className="text-sm font-semibold text-green-700">Supabase ulangan</div>
              <div className="text-xs text-green-600">wvtctrosyjlxlypeongq.supabase.co</div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {["students", "courses", "payments", "leads"].map(t => (
              <div key={t} className="bg-slate-50 rounded-xl p-3 text-center">
                <div className="text-xs text-slate-400 mb-1 capitalize">{t}</div>
                <div className="w-2 h-2 bg-green-400 rounded-full mx-auto" />
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      icon: Shield, title: "Xavfsizlik",
      content: (
        <div className="space-y-3">
          <div className="bg-slate-50 rounded-xl p-4">
            <div className="text-sm font-semibold text-primary mb-1">Demo rejimi</div>
            <p className="text-xs text-slate-400">Hozirda demo autentifikatsiya ishlatilmoqda. Ishga tushirishdan oldin Supabase Auth sozlang.</p>
          </div>
          <div className="space-y-2">
            {[
              { label: "Admin", email: "admin@sahih.uz" },
              { label: "Menejer", email: "manager@sahih.uz" },
              { label: "O'qituvchi", email: "teacher@sahih.uz" },
              { label: "Ota-ona", email: "parent@sahih.uz" },
            ].map(u => (
              <div key={u.email} className="flex items-center justify-between bg-white border border-slate-100 rounded-xl px-4 py-2.5">
                <span className="text-sm font-semibold text-primary">{u.label}</span>
                <span className="text-xs text-slate-400">{u.email}</span>
              </div>
            ))}
          </div>
        </div>
      )
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-primary">Sozlamalar</h1>
          <p className="text-slate-500 text-sm">Tizim sozlamalari</p>
        </div>
        <button onClick={save} disabled={saving}
          className="bg-primary text-white font-bold px-5 py-2.5 rounded-xl hover:bg-primary-light transition-all flex items-center gap-2">
          {saving ? <Loader2 size={15} className="animate-spin" /> : saved ? "✅" : <Save size={15} />}
          {saved ? "Saqlandi!" : "Saqlash"}
        </button>
      </div>

      <div className="space-y-4">
        {/* ── Theme section ── */}
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
            <div className="w-8 h-8 bg-primary/5 rounded-xl flex items-center justify-center">
              <Palette size={16} className="text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-primary">Interfeys mavzusi</h3>
              <p className="text-xs text-slate-400">Barcha sahifalar va varaqlar uchun</p>
            </div>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-3 gap-4">
              {THEMES.map((t) => {
                const active = theme === t.id;
                return (
                  <button key={t.id} onClick={() => setTheme(t.id)}
                    className={cn(
                      "rounded-2xl overflow-hidden border-2 transition-all hover:-translate-y-0.5",
                      active ? "border-gold shadow-gold" : "border-slate-100 hover:border-slate-200"
                    )}>
                    {/* Preview */}
                    <div className="flex h-20">
                      {/* Sidebar preview */}
                      <div className="w-10 flex flex-col gap-1 p-1.5 flex-shrink-0"
                        style={{ background: t.sbColor }}>
                        <div className="w-5 h-5 rounded-md mx-auto" style={{ background: t.id === "light" ? "#0B2C5C" : "#C9A227", opacity: 0.8 }} />
                        {[1,2,3,4].map(i => (
                          <div key={i} className="h-1.5 rounded-full mx-auto w-full opacity-40"
                            style={{ background: "white" }} />
                        ))}
                      </div>
                      {/* Content preview */}
                      <div className="flex-1 p-2 space-y-1.5" style={{ background: t.pageBg }}>
                        <div className="h-2 rounded-full w-3/4" style={{ background: t.cardBg, opacity: t.id === "dark" ? 1 : 0.7, border: "1px solid rgba(0,0,0,0.06)" }} />
                        <div className="h-6 rounded-lg" style={{ background: t.cardBg, border: "1px solid rgba(0,0,0,0.06)" }} />
                        <div className="grid grid-cols-2 gap-1">
                          <div className="h-4 rounded" style={{ background: t.cardBg, border: "1px solid rgba(0,0,0,0.06)" }} />
                          <div className="h-4 rounded" style={{ background: t.cardBg, border: "1px solid rgba(0,0,0,0.06)" }} />
                        </div>
                      </div>
                    </div>
                    {/* Label */}
                    <div className={cn("px-3 py-2 flex items-center justify-between",
                      active ? "bg-gold" : "bg-slate-50")}>
                      <span className={cn("text-sm font-semibold",
                        active ? "text-primary" : "text-slate-600")}>
                        {t.label}
                      </span>
                      {active && (
                        <span className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                          <Check size={11} className="text-white" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {sections.map(s => (
          <div key={s.title} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
              <div className="w-8 h-8 bg-primary/5 rounded-xl flex items-center justify-center">
                <s.icon size={16} className="text-primary" />
              </div>
              <h3 className="font-bold text-primary">{s.title}</h3>
            </div>
            <div className="p-5">{s.content}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
