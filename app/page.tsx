"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  BookOpen, Star, Users, Trophy, Clock, Phone, Mail, MapPin,
  ChevronDown, ChevronRight, CheckCircle, Play, MessageCircle,
  GraduationCap, Globe, ArrowRight, Menu, X, Zap, Shield, Heart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import AIChatWidget from "@/components/AIChatWidget";
import { useTheme, THEMES } from "@/lib/theme";

// ─── NAVBAR ─────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const links = [
    { label: "Kurslar", href: "#courses" },
    { label: "O'qituvchilar", href: "#teachers" },
    { label: "Narxlar", href: "#pricing" },
    { label: "Sharhlar", href: "#testimonials" },
    { label: "Aloqa", href: "#contact" },
  ];

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
      scrolled ? "bg-primary/98 backdrop-blur-lg shadow-xl" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="SAHIH" className="w-10 h-10" />
          <div>
            <div className="text-white font-bold text-base leading-tight">SAHIH <span className="text-gold">Academy</span></div>
            <div className="text-white/40 text-[10px] font-medium uppercase tracking-wider">O'quv markazi</div>
          </div>
        </div>

        {/* Desktop links */}
        <div className="hidden lg:flex items-center gap-8">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-white/75 hover:text-gold text-sm font-medium transition-colors duration-200">
              {l.label}
            </a>
          ))}
        </div>

        {/* CTAs */}
        <div className="hidden lg:flex items-center gap-3">
          {/* Theme switcher */}
          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl border border-white/15 bg-white/5">
            {THEMES.map((t) => (
              <button key={t.id} title={t.label}
                onClick={() => setTheme(t.id)}
                className="w-5 h-5 rounded-full transition-all hover:scale-110 flex-shrink-0"
                style={{
                  background: t.color === "#eef2f7" ? "#e2e8f0" : t.color,
                  boxShadow: theme === t.id ? "0 0 0 2px rgba(255,255,255,0.9)" : "0 0 0 1px rgba(255,255,255,0.2)",
                  transform: theme === t.id ? "scale(1.25)" : "scale(1)",
                }} />
            ))}
          </div>
          <Link href="/login" className="text-white/80 hover:text-white text-sm font-medium px-4 py-2 rounded-lg border border-white/15 hover:border-white/30 transition-all">
            Kirish
          </Link>
          <a href="#contact" className="bg-gold hover:bg-gold-light text-primary font-bold text-sm px-5 py-2.5 rounded-xl transition-all shadow-gold hover:shadow-gold hover:-translate-y-0.5 active:translate-y-0">
            Bepul sinov darsi →
          </a>
        </div>

        {/* Hamburger */}
        <button className="lg:hidden text-white p-2" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-primary-dark border-t border-white/10 px-4 py-4 flex flex-col gap-3">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-white/80 text-sm py-2 border-b border-white/07" onClick={() => setMobileOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href="#contact" className="mt-2 bg-gold text-primary font-bold text-sm px-5 py-3 rounded-xl text-center">
            Bepul sinov darsi →
          </a>
        </div>
      )}
    </nav>
  );
}

// ─── HERO ────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="hero-bg pattern-dots relative min-h-screen flex items-center overflow-hidden">
      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary-light/30 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-16 grid lg:grid-cols-2 gap-12 items-center">
        {/* Left */}
        <div>
          <div className="inline-flex items-center gap-2 bg-gold/15 border border-gold/30 text-gold-light text-xs font-semibold px-4 py-2 rounded-full mb-6 uppercase tracking-wider">
            <Zap size={12} />
            Toshkentdagi #1 ta'lim markazi
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.1] mb-6">
            Kelajagingizni<br />
            <span className="gradient-text">Bilim</span> bilan<br />
            Quring
          </h1>

          <p className="text-white/70 text-lg leading-relaxed mb-8 max-w-md">
            Ingliz, rus, arab tili va matematika bo'yicha professional kurslar.
            Tajribali o'qituvchilar, zamonaviy metodlar va <strong className="text-white/90">kafolatlangan natija</strong>.
          </p>

          <div className="flex flex-wrap gap-3 mb-10">
            <a href="#contact" className="bg-gold hover:bg-gold-light text-primary font-bold px-8 py-4 rounded-xl text-base shadow-gold hover:-translate-y-1 transition-all active:translate-y-0">
              Bepul sinov darsi
            </a>
            <a href="#courses" className="glass text-white font-semibold px-8 py-4 rounded-xl text-base hover:bg-white/15 transition-all flex items-center gap-2">
              <Play size={16} className="text-gold" />
              Kurslarni ko'rish
            </a>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-6">
            {[
              { val: "500+", label: "O'quvchi" },
              { val: "15+", label: "O'qituvchi" },
              { val: "4", label: "Yo'nalish" },
              { val: "95%", label: "Muvaffaqiyat" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-black text-gold">{s.val}</div>
                <div className="text-white/50 text-xs uppercase tracking-wider">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — floating cards */}
        <div className="hidden lg:flex flex-col gap-4">
          {[
            { icon: "🇬🇧", title: "English A1 → B2", sub: "12 o'quvchi • Murod muallim", pct: 78, color: "text-blue-300" },
            { icon: "📖", title: "Arab tili — Qur'on", sub: "18 o'quvchi • Jasur muallim", pct: 92, color: "text-green-300" },
            { icon: "📐", title: "Matematika — DTM", sub: "11 o'quvchi • Nodira muallima", pct: 85, color: "text-yellow-300" },
          ].map((c, i) => (
            <div key={i} className={cn("glass rounded-2xl p-5 animate-float", i === 1 && "ml-10")} style={{ animationDelay: `${i * 0.7}s` }}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{c.icon}</span>
                <div>
                  <div className="text-white font-semibold text-sm">{c.title}</div>
                  <div className={cn("text-xs", c.color)}>{c.sub}</div>
                </div>
              </div>
              <div className="bg-white/10 rounded-full h-2 overflow-hidden">
                <div className="h-full bg-gold rounded-full transition-all" style={{ width: `${c.pct}%` }} />
              </div>
              <div className="text-right text-xs text-white/50 mt-1">{c.pct}% davomat</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/40 flex flex-col items-center gap-1 animate-bounce">
        <span className="text-xs">Pastga</span>
        <ChevronDown size={16} />
      </div>
    </section>
  );
}

// ─── COURSES ─────────────────────────────────────────────────────────────────
const COURSE_DATA = [
  { icon: "🇬🇧", subject: "Ingliz tili", color: "blue", levels: "A1 → C1", ielts: true, price: "450 000", schedule: "Hafta 3 kun", students: "8–15 kishi", features: ["Speaking & Listening", "Grammar & Writing", "IELTS tayyorgarlik", "Online materiallar"] },
  { icon: "🇷🇺", subject: "Rus tili", color: "red", levels: "Boshlang'ich → O'rta", price: "400 000", schedule: "Hafta 2–3 kun", students: "8–15 kishi", features: ["Kirill alifbosi", "Grammatika", "Suhbat ko'nikmalari", "Biznes rus tili"] },
  { icon: "📖", subject: "Arab tili", color: "green", levels: "Qur'on + Suhbat", price: "350 000", schedule: "Hafta 3–5 kun", students: "10–20 kishi", features: ["Harflar & tajvid", "Qur'on o'qish", "Modern arab tili", "Arab grammatikasi"] },
  { icon: "📐", subject: "Matematika", color: "yellow", levels: "5–11-sinf + DTM", dtm: true, price: "380 000", schedule: "Hafta 3 kun", students: "8–12 kishi", features: ["Algebra & Geometriya", "DTM tayyorgarlik", "Olimpiada masalalari", "Individual approach"] },
];

const colorMap: Record<string, string> = {
  blue: "border-blue-200 bg-blue-50 text-blue-600",
  red: "border-red-200 bg-red-50 text-red-600",
  green: "border-green-200 bg-green-50 text-green-600",
  yellow: "border-yellow-200 bg-yellow-50 text-yellow-600",
};

function Courses() {
  return (
    <section className="py-20 bg-slate-50" id="courses">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <div className="inline-block bg-gold-pale text-gold font-semibold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Kurslar</div>
          <h2 className="text-3xl sm:text-4xl font-black text-primary mb-3">Qaysi yo'nalishni tanlaysiz?</h2>
          <p className="text-slate-500 max-w-lg mx-auto">Har bir kurs uchun boshlang'ich, o'rta va yuqori daraja guruhlari mavjud.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {COURSE_DATA.map((c) => (
            <div key={c.subject} className="bg-white rounded-2xl shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all border border-slate-100 overflow-hidden group cursor-pointer" onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}>
              <div className={cn("p-6 border-b", colorMap[c.color].split(" ")[0], "border-opacity-30")}>
                <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center text-3xl mb-4", colorMap[c.color].split(" ")[1])}>
                  {c.icon}
                </div>
                <h3 className="font-bold text-primary text-lg mb-1">{c.subject}</h3>
                <div className="flex gap-2 flex-wrap">
                  <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", colorMap[c.color].split(" ")[1], colorMap[c.color].split(" ")[2])}>{c.levels}</span>
                  {"ielts" in c && <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-600">IELTS</span>}
                  {"dtm" in c && <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-600">DTM</span>}
                </div>
              </div>
              <div className="p-6">
                <ul className="space-y-2 mb-5">
                  {c.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                      <CheckCircle size={13} className="text-green-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="border-t border-slate-100 pt-4">
                  <div className="flex justify-between items-center text-sm text-slate-500 mb-1">
                    <span>⏱ {c.schedule}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm text-slate-500 mb-3">
                    <span>👥 {c.students}</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-black text-primary">{c.price}</span>
                    <span className="text-slate-400 text-xs"> so'm/oy</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── WHY SAHIH ───────────────────────────────────────────────────────────────
const BENEFITS = [
  { icon: Trophy,      title: "Tajribali o'qituvchilar",  desc: "Har bir o'qituvchi 5+ yillik tajribaga va xalqaro sertifikatlarga ega." },
  { icon: Users,       title: "Kichik guruhlar",           desc: "8–15 nafar o'quvchi. Har bir o'quvchiga individual e'tibor." },
  { icon: Shield,      title: "Kafolatlangan natija",      desc: "3 oy ichida natija bo'lmasa — pulingizni qaytaramiz." },
  { icon: Clock,       title: "Qulay jadval",              desc: "Ertalab, kechki va weekend guruhlari. Maktab bilan to'qnashmaydi." },
  { icon: Globe,       title: "Zamonaviy metodlar",        desc: "Kommunikativ yondashuv, interaktiv materiallar, real hayot vaziyatlari." },
  { icon: Heart,       title: "Ota-ona nazorati",          desc: "Davomat va baholash natijalari haqida SMS-xabarlar." },
  { icon: GraduationCap, title: "Sertifikat",              desc: "Kursni tamomlaganlar SAHIH Academy rasmiy sertifikatini oladi." },
  { icon: Zap,         title: "Online portal",             desc: "Ota-onalar va o'quvchilar uchun shaxsiy kabinet." },
];

function WhySAHIH() {
  return (
    <section className="py-20 bg-white" id="about">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <div className="inline-block bg-gold-pale text-gold font-semibold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Afzalliklar</div>
          <h2 className="text-3xl sm:text-4xl font-black text-primary mb-3">Nima uchun SAHIH Academy?</h2>
          <p className="text-slate-500 max-w-md mx-auto">Biz shunchaki dars bermaymiz — natijaga erishtiramiz.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BENEFITS.map((b) => (
            <div key={b.title} className="p-6 rounded-2xl border border-slate-100 hover:border-gold/40 hover:shadow-card transition-all group">
              <div className="w-12 h-12 bg-gold-pale rounded-xl flex items-center justify-center mb-4 group-hover:bg-gold/15 transition-colors">
                <b.icon size={22} className="text-gold" />
              </div>
              <h4 className="font-bold text-primary text-sm mb-2">{b.title}</h4>
              <p className="text-slate-500 text-sm leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── HOW IT WORKS ────────────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    { n: "01", title: "Ariza qoldiring", desc: "Saytdagi formani to'ldiring yoki telefon raqamingizni qoldiring. 1 soat ichida bog'lanamiz.", icon: Phone },
    { n: "02", title: "Bepul sinov darsi", desc: "O'qituvchi bilan tanishing, o'z darajangizni bilib oling. Hech qanday majburiyatsiz.", icon: BookOpen },
    { n: "03", title: "O'qishni boshlang", desc: "Sizga mos guruhga yoziling va natijalar yo'lida davom eting.", icon: GraduationCap },
  ];
  return (
    <section className="py-20 bg-primary pattern-dots relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-14">
          <div className="inline-block bg-gold/15 text-gold-light font-semibold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Qanday ishlaydi</div>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-3">3 qadamda boshlang</h2>
          <p className="text-white/60 max-w-md mx-auto">Hozir boshlash uchun faqat 3 daqiqa vaqt kerak.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8 relative">
          {steps.map((s, i) => (
            <div key={s.n} className="relative">
              <div className="glass rounded-2xl p-8 h-full hover:bg-white/10 transition-all">
                <div className="text-6xl font-black text-gold/20 mb-4">{s.n}</div>
                <div className="w-12 h-12 bg-gold/15 rounded-xl flex items-center justify-center mb-4">
                  <s.icon size={22} className="text-gold" />
                </div>
                <h3 className="text-white font-bold text-lg mb-3">{s.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{s.desc}</p>
              </div>
              {i < 2 && (
                <div className="hidden md:block absolute top-12 -right-4 z-10 text-gold/40">
                  <ChevronRight size={32} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── TEACHERS ────────────────────────────────────────────────────────────────
const TEACHER_DATA = [
  { name: "Murod Aliyev",    subject: "Ingliz tili",    exp: "8 yil", badge: "IELTS 8.0",  students: 45,  bg: "bg-blue-100",   icon: "🇬🇧", rating: 4.9 },
  { name: "Dilnoza Karimova",subject: "Rus tili",       exp: "6 yil", badge: "MDU bitiruvchisi", students: 32, bg: "bg-red-100", icon: "🇷🇺", rating: 4.8 },
  { name: "Jasur Toshmatov", subject: "Arab tili",      exp: "10 yil",badge: "Al-Azhar",   students: 58,  bg: "bg-green-100",  icon: "📖", rating: 4.9 },
  { name: "Nodira Yusupova", subject: "Matematika",     exp: "7 yil", badge: "DTM expert", students: 38,  bg: "bg-yellow-100", icon: "📐", rating: 4.7 },
];

function Teachers() {
  return (
    <section className="py-20 bg-slate-50" id="teachers">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <div className="inline-block bg-gold-pale text-gold font-semibold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">O'qituvchilar</div>
          <h2 className="text-3xl sm:text-4xl font-black text-primary mb-3">Professional mutaxassislar</h2>
          <p className="text-slate-500 max-w-md mx-auto">Har biri o'z sohasida eng yaxshi natijalar ko'rsatib kelayotgan o'qituvchilar.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TEACHER_DATA.map((t) => (
            <div key={t.name} className="bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all border border-slate-100">
              <div className={cn("h-32 flex items-center justify-center text-6xl", t.bg)}>{t.icon}</div>
              <div className="p-6">
                <div className="inline-block bg-gold-pale text-gold text-xs font-semibold px-2 py-0.5 rounded-full mb-3">{t.badge}</div>
                <h4 className="font-bold text-primary text-base mb-0.5">{t.name}</h4>
                <p className="text-slate-500 text-sm mb-3">{t.subject} • {t.exp}</p>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1 text-yellow-500">
                    <Star size={13} fill="currentColor" />
                    <span className="font-semibold text-slate-700">{t.rating}</span>
                  </div>
                  <span className="text-slate-400">{t.students}+ o'quvchi</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── TESTIMONIALS ─────────────────────────────────────────────────────────────
const TESTIMONIALS = [
  { name: "Aziz Karimov",   course: "Ingliz tili B2",  text: "6 oy ichida A1 dan B2 ga chiqib oldim. Murod muallimning dars berish uslubi juda samarali. Endi ish uchrashuvlarini inglizcha olib boraman!",  initials: "AK", color: "bg-blue-500" },
  { name: "Malika Yusupova",course: "Matematika DTM",  text: "O'g'lim DTM dan 87 ball oldi. Nodira muallima har bir mavzuni shunchalik yaxshi tushuntiradiki, o'g'lim matematikani sevib qoldi.",              initials: "MY", color: "bg-purple-500" },
  { name: "Farida Toshmatova",course: "Arab tili",     text: "3 oyda Qur'on harflari va tajvid qoidalarini o'rgandim. Jasur muallimga katta rahmat! Endi o'zim o'qiy olyapman.",                                initials: "FT", color: "bg-green-500" },
];

function Testimonials() {
  return (
    <section className="py-20 bg-primary-dark" id="testimonials">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <div className="inline-block bg-gold/15 text-gold-light font-semibold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Sharhlar</div>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-3">Ular SAHIH Academy haqida</h2>
          <p className="text-white/50 max-w-md mx-auto">500+ o'quvchimizning ba'zi fikrlari</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="glass rounded-2xl p-7">
              <div className="flex gap-1 mb-4">
                {Array(5).fill(0).map((_, i) => <Star key={i} size={14} className="text-gold" fill="#C9A227" />)}
              </div>
              <p className="text-white/80 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm", t.color)}>
                  {t.initials}
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">{t.name}</div>
                  <div className="text-white/40 text-xs">{t.course}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── PRICING ──────────────────────────────────────────────────────────────────
const PLANS = [
  { name: "Boshlang'ich", price: "350 000 – 400 000", popular: false, desc: "Arab tili yoki Rus tili", features: ["Hafta 2–3 kun", "8–15 kishi guruh", "Sertifikat", "Online materiallar", "SMS-xabarlar"] },
  { name: "Asosiy",       price: "450 000 – 480 000", popular: true,  desc: "Ingliz yoki Arab suhbat", features: ["Hafta 3 kun", "8–12 kishi guruh", "Sertifikat", "Online materiallar", "SMS-xabarlar", "Ota-ona portali", "Bepul trial"] },
  { name: "Premium",      price: "500 000 – 550 000", popular: false, desc: "Math DTM yoki English B1+", features: ["Hafta 3–5 kun", "6–10 kishi guruh", "Sertifikat", "Online materiallar", "SMS-xabarlar", "Ota-ona portali", "Bepul trial", "Individual topshiriqlar"] },
];

function Pricing() {
  return (
    <section className="py-20 bg-white" id="pricing">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <div className="inline-block bg-gold-pale text-gold font-semibold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Narxlar</div>
          <h2 className="text-3xl sm:text-4xl font-black text-primary mb-3">Shaffof narxlar</h2>
          <p className="text-slate-500">Yashirin to'lovlar yo'q. Har oy, bekor qilish istagan vaqtda.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((p) => (
            <div key={p.name} className={cn("rounded-2xl overflow-hidden border transition-all", p.popular ? "border-gold shadow-gold scale-[1.03] relative" : "border-slate-200 hover:border-gold/40 hover:shadow-card")}>
              {p.popular && (
                <div className="bg-gold text-primary text-xs font-bold text-center py-2 uppercase tracking-widest">
                  ⭐ Eng mashhur
                </div>
              )}
              <div className={cn("p-7", p.popular ? "bg-primary text-white" : "bg-white")}>
                <div className={cn("text-xs font-semibold uppercase tracking-wider mb-2", p.popular ? "text-gold" : "text-slate-400")}>{p.desc}</div>
                <h3 className={cn("text-xl font-black mb-1", p.popular ? "text-white" : "text-primary")}>{p.name}</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className={cn("text-2xl font-black", p.popular ? "text-gold" : "text-primary")}>{p.price}</span>
                  <span className={cn("text-sm", p.popular ? "text-white/50" : "text-slate-400")}> so'm/oy</span>
                </div>
                <ul className="space-y-2.5 mb-7">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle size={14} className={p.popular ? "text-gold" : "text-green-500"} />
                      <span className={p.popular ? "text-white/80" : "text-slate-600"}>{f}</span>
                    </li>
                  ))}
                </ul>
                <a href="#contact" className={cn("block text-center font-bold py-3 rounded-xl text-sm transition-all", p.popular ? "bg-gold text-primary hover:bg-gold-light shadow-gold" : "border-2 border-primary text-primary hover:bg-primary hover:text-white")}>
                  Boshlash →
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────
const FAQ_ITEMS = [
  { q: "Sinov darsi pullikmi?",                ans: "Yo'q! Birinchi sinov darsi mutlaqo bepul va majburiyatsiz. Siz o'qituvchi va guruh bilan tanishib, o'z darajangizni aniqlab olasiz." },
  { q: "O'qish muddati qancha?",               ans: "Kurslarga qarab 3 oydan 6 oygacha. Ko'pchilik o'quvchilar 3 oyda sezilarli natijaga erishadi." },
  { q: "Agar darsni o'tkazib yuborsam?",        ans: "Har bir dars yozib olinadi va siz keyinroq ko'rishingiz mumkin. Shuningdek, o'qituvchingiz alohida quvvatlaydi." },
  { q: "Onlayn dars bo'ladimi?",               ans: "Ha, oflayn va onlayn formatlar mavjud. Onlayn darslar Zoom orqali o'tkaziladi, materiallar Telegram guruhida bo'ladi." },
  { q: "To'lov qanday amalga oshiriladi?",      ans: "Har oyning boshida to'lov qilasiz. Naqd pul, plastik karta yoki bank o'tkazmasi orqali." },
  { q: "Guruhda nechta o'quvchi bo'ladi?",     ans: "Kursga qarab 8 dan 20 nafargacha. Kichik guruhlar individual e'tiborni ta'minlaydi." },
];

function FAQ() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="py-20 bg-slate-50" id="faq">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <div className="inline-block bg-gold-pale text-gold font-semibold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">FAQ</div>
          <h2 className="text-3xl sm:text-4xl font-black text-primary">Ko'p so'raladigan savollar</h2>
        </div>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-100 overflow-hidden">
              <button className="w-full flex items-center justify-between px-6 py-4 text-left" onClick={() => setOpen(open === i ? null : i)}>
                <span className="font-semibold text-primary text-sm">{item.q}</span>
                <ChevronDown size={16} className={cn("text-slate-400 flex-shrink-0 transition-transform", open === i && "rotate-180")} />
              </button>
              {open === i && (
                <div className="px-6 pb-4 text-slate-600 text-sm leading-relaxed border-t border-slate-50 pt-3">
                  {item.ans}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CONTACT ─────────────────────────────────────────────────────────────────
function Contact() {
  const [form, setForm] = useState({ name: "", phone: "", course: "", message: "", trial: false });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: form.name, phone: form.phone, course_interest: form.course, message: form.message, trial_requested: form.trial }),
      });
    } catch { /* mock */ }
    setTimeout(() => { setLoading(false); setSent(true); }, 800);
  };

  return (
    <section className="py-20 bg-white" id="contact">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Info */}
          <div>
            <div className="inline-block bg-gold-pale text-gold font-semibold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full mb-6">Aloqa</div>
            <h2 className="text-3xl sm:text-4xl font-black text-primary mb-4">Bugun ro'yxatdan o'ting</h2>
            <p className="text-slate-500 mb-8">Formani to'ldiring yoki qo'ng'iroq qiling — 1 soat ichida javob beramiz.</p>
            <div className="space-y-5">
              {[
                { icon: MapPin,  label: "Manzil",    val: "Toshkent, Yunusobod tumani, Amir Temur ko'chasi 15" },
                { icon: Phone,  label: "Telefon",   val: "+998 90 123 45 67 | +998 71 200 00 00" },
                { icon: Clock,  label: "Ish vaqti", val: "Du–Shan: 08:00–20:00 | Yak: 09:00–15:00" },
                { icon: Mail,   label: "Email",     val: "info@sahih.uz" },
              ].map((c) => (
                <div key={c.label} className="flex gap-4">
                  <div className="w-11 h-11 bg-gold-pale rounded-xl flex items-center justify-center flex-shrink-0">
                    <c.icon size={18} className="text-gold" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-primary uppercase tracking-wide">{c.label}</div>
                    <div className="text-slate-600 text-sm mt-0.5">{c.val}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl shadow-card-hover border border-slate-100 p-8">
            {sent ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-4">✅</div>
                <h4 className="text-xl font-black text-primary mb-2">Arizangiz qabul qilindi!</h4>
                <p className="text-slate-500 text-sm">Tez orada siz bilan bog'lanamiz.<br />Telefon: <strong>+998 90 123 45 67</strong></p>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-black text-primary mb-1">Ariza yuborish</h3>
                <p className="text-slate-500 text-sm mb-6">Formani to'ldiring — biz siz bilan bog'lanamiz.</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-primary mb-1.5 uppercase tracking-wide">Ism Familiya *</label>
                      <input required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white transition-colors" placeholder="Abdulloh Rahimov" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-primary mb-1.5 uppercase tracking-wide">Telefon *</label>
                      <input required value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white transition-colors" placeholder="+998 90 000 00 00" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-primary mb-1.5 uppercase tracking-wide">Kurs *</label>
                    <select required value={form.course} onChange={(e) => setForm({...form, course: e.target.value})} className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white transition-colors">
                      <option value="">Tanlang...</option>
                      <option value="english">🇬🇧 Ingliz tili</option>
                      <option value="russian">🇷🇺 Rus tili</option>
                      <option value="arabic">📖 Arab tili</option>
                      <option value="mathematics">📐 Matematika</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-primary mb-1.5 uppercase tracking-wide">Xabar</label>
                    <textarea value={form.message} onChange={(e) => setForm({...form, message: e.target.value})} rows={3} className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white transition-colors resize-none" placeholder="Savol yoki izoh..." />
                  </div>
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input type="checkbox" checked={form.trial} onChange={(e) => setForm({...form, trial: e.target.checked})} className="w-4 h-4 accent-gold" />
                    <span className="text-sm text-slate-600">Bepul sinov darsiga yozilmoqchiman</span>
                  </label>
                  <button type="submit" disabled={loading} className="w-full bg-gold hover:bg-gold-light text-primary font-bold py-3.5 rounded-xl text-sm shadow-gold hover:-translate-y-0.5 transition-all disabled:opacity-60">
                    {loading ? "Yuborilmoqda..." : "Ariza Yuborish →"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── FOOTER ──────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="bg-primary-dark border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img src="/logo.svg" alt="SAHIH" className="w-10 h-10" />
              <div>
                <div className="text-white font-bold text-base">SAHIH <span className="text-gold">Academy</span></div>
                <div className="text-white/40 text-xs">Zamonaviy ta'lim markazi</div>
              </div>
            </div>
            <p className="text-white/50 text-sm leading-relaxed max-w-xs">Toshkentdagi yetakchi ta'lim markazi. Ingliz, rus, arab tili va matematika. Sifatli ta'lim — kelajak uchun investitsiya.</p>
          </div>
          <div>
            <h5 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">Kurslar</h5>
            <ul className="space-y-2">
              {["Ingliz tili","Rus tili","Arab tili","Matematika"].map((c) => (
                <li key={c}><a href="#courses" className="text-white/50 text-sm hover:text-gold transition-colors">{c}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h5 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">Aloqa</h5>
            <ul className="space-y-2">
              {["+998 90 123 45 67","info@sahih.uz","Yunusobod, Toshkent"].map((c) => (
                <li key={c}><span className="text-white/50 text-sm">{c}</span></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-white/30 text-xs">© 2024 SAHIH Academy. Barcha huquqlar himoyalangan.</p>
          <Link href="/login" className="text-white/30 text-xs hover:text-gold transition-colors">Admin kirish</Link>
        </div>
      </div>
    </footer>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <>
      <Navbar />
      <Hero />
      <Courses />
      <WhySAHIH />
      <HowItWorks />
      <Teachers />
      <Testimonials />
      <Pricing />
      <FAQ />
      <Contact />
      <Footer />
      <AIChatWidget />
    </>
  );
}
