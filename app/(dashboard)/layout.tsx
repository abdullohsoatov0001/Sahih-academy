"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Users, BookOpen, CheckSquare, CreditCard,
  BarChart3, FileText, Settings, LogOut, Menu, X, Bell,
  GraduationCap, Home, Calendar, ClipboardList, TrendingUp,
  MessageSquare, UserCircle, Bot, Phone, CheckCheck,
} from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";
import { useTheme } from "@/lib/theme";

type NavItem = { label: string; href: string; icon: React.ElementType; badge?: number };

/* ─────────────────────────────────────────────────────────────
   BELL DROPDOWN
───────────────────────────────────────────────────────────── */
const TABS = [
  { key: "all",     label: "Hammasi",   types: null },
  { key: "payment", label: "To'lovlar", types: ["payment_overdue", "payment_pending"] },
  { key: "absence", label: "Davomat",   types: ["absence"] },
  { key: "lead",    label: "Arizalar",  types: ["new_lead"] },
] as const;

const TYPE_META: Record<string, { color: string; bg: string; bar: string }> = {
  payment_overdue: { color: "text-red-600",    bg: "bg-red-100",    bar: "bg-red-400"    },
  payment_pending: { color: "text-amber-600",  bg: "bg-amber-100",  bar: "bg-amber-400"  },
  absence:         { color: "text-orange-600", bg: "bg-orange-100", bar: "bg-orange-400" },
  new_lead:        { color: "text-blue-600",   bg: "bg-blue-100",   bar: "bg-blue-400"   },
};

function relativeTime(iso: string): string {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)   return "Hozir";
  if (m < 60)  return `${m} daq oldin`;
  const h = Math.floor(m / 60);
  if (h < 24)  return `${h} soat oldin`;
  const d = Math.floor(h / 24);
  if (d === 1) return "Kecha";
  return `${d} kun oldin`;
}

function BellDropdown({
  notifs, unread, onMarkAll, onClickNotif,
}: {
  notifs: Notif[]; unread: number;
  onMarkAll: () => void; onClickNotif: (n: Notif) => void;
}) {
  const [tab, setTab] = useState<string>("all");

  const filtered = tab === "all"
    ? notifs
    : notifs.filter(n => (TABS.find(t => t.key === tab)?.types as string[] | undefined)?.includes(n.type));

  const tabUnread = (types: readonly string[] | null) =>
    types === null
      ? notifs.filter(n => !n.read).length
      : notifs.filter(n => (types as string[]).includes(n.type) && !n.read).length;

  return (
    <div
      className="absolute right-0 top-full mt-2 z-50 overflow-hidden"
      style={{
        width: 360,
        background: "#fff",
        borderRadius: 20,
        boxShadow: "0 8px 40px rgba(11,44,92,0.14), 0 2px 8px rgba(0,0,0,0.06)",
        border: "1px solid #f1f5f9",
      }}>

      {/* ── Dark header ── */}
      <div style={{ background: "linear-gradient(135deg,#061A3A 0%,#0B2C5C 100%)", padding: "18px 20px 14px" }}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="text-white font-bold text-[15px] leading-tight">Bildirishnomalar</div>
            <div className="text-white/40 text-[11px] mt-0.5">
              {unread > 0 ? `${unread} ta yangi` : "Hammasi o'qilgan"}
            </div>
          </div>
          {unread > 0 && (
            <button onClick={onMarkAll}
              className="flex items-center gap-1.5 text-[11px] font-semibold transition-all"
              style={{ color: "#C9A227" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = "0.7"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = "1"}>
              <CheckCheck size={12} />
              O'qildi
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5">
          {TABS.map(t => {
            const cnt = tabUnread(t.types);
            const active = tab === t.key;
            return (
              <button key={t.key} onClick={() => setTab(t.key)}
                className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-lg transition-all flex-shrink-0"
                style={active
                  ? { background: "#C9A227", color: "#061A3A" }
                  : { background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.55)" }}>
                {t.label}
                {cnt > 0 && (
                  <span
                    className="text-[9px] font-black px-1.5 py-0.5 rounded-full leading-none"
                    style={active
                      ? { background: "rgba(6,26,58,0.25)", color: "#061A3A" }
                      : { background: "#ef4444", color: "#fff" }}>
                    {cnt}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── List ── */}
      <div style={{ maxHeight: 288, overflowY: "auto" }}>
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <div className="text-4xl mb-3 opacity-20">🔔</div>
            <div className="text-[12px] text-slate-400 font-medium">Bildirishnomalar yo'q</div>
          </div>
        ) : (
          filtered.map((n, i) => {
            const meta = TYPE_META[n.type] || { color: "text-slate-600", bg: "bg-slate-100", bar: "bg-slate-300" };
            return (
              <button key={n.id} onClick={() => onClickNotif(n)}
                className="w-full text-left flex items-start gap-0 group transition-colors"
                style={{
                  background: !n.read ? "rgba(59,130,246,0.03)" : "transparent",
                  borderBottom: i < filtered.length - 1 ? "1px solid #f8fafc" : "none",
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#f8fafc"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = !n.read ? "rgba(59,130,246,0.03)" : "transparent"}>

                {/* Left accent bar */}
                <div className={cn("w-[3px] self-stretch flex-shrink-0 transition-opacity", meta.bar, n.read && "opacity-20")} />

                <div className="flex items-start gap-3 px-4 py-3.5 flex-1 min-w-0">
                  {/* Icon */}
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center text-[17px] flex-shrink-0", meta.bg)}>
                    {n.icon}
                  </div>

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <div className={cn(
                      "text-[12.5px] font-semibold leading-tight",
                      n.read ? "text-slate-400" : "text-slate-800"
                    )}>
                      {n.title}
                    </div>
                    <div className="text-[11.5px] text-slate-400 mt-0.5 leading-snug line-clamp-1">
                      {n.body}
                    </div>
                    <div className={cn("text-[10px] font-medium mt-1.5", meta.color, n.read && "opacity-50")}>
                      {relativeTime(n.time)}
                    </div>
                  </div>

                  {/* Unread dot */}
                  {!n.read && (
                    <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5 ring-2 ring-blue-100" />
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* ── Footer ── */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100">
        <span className="text-[11px] text-slate-400">
          {filtered.length} ta · {tab === "all" ? "barcha turlari" : TABS.find(t => t.key === tab)?.label}
        </span>
        {unread === 0 && notifs.length > 0 && (
          <span className="text-[11px] text-emerald-500 font-semibold flex items-center gap-1">
            <CheckCheck size={11} /> Yangilangan
          </span>
        )}
      </div>
    </div>
  );
}

const NAV_CONFIG: Record<string, NavItem[]> = {
  admin: [
    { label: "Dashboard",    href: "/admin",           icon: LayoutDashboard },
    { label: "CRM",          href: "/admin/crm",       icon: MessageSquare,  badge: 4 },
    { label: "O'quvchilar",  href: "/admin/students",  icon: Users },
    { label: "O'qituvchilar",href: "/admin/teachers",  icon: GraduationCap },
    { label: "Guruhlar",     href: "/admin/groups",    icon: BookOpen },
    { label: "Kurslar",      href: "/admin/courses",   icon: BookOpen },
    { label: "Davomat",      href: "/admin/attendance",icon: CheckSquare },
    { label: "To'lovlar",    href: "/admin/finance",   icon: CreditCard },
    { label: "Analitika",    href: "/admin/analytics", icon: BarChart3 },
    { label: "Akkauntlar",   href: "/admin/accounts",  icon: Users },
    { label: "Telegram",     href: "/admin/telegram",  icon: Bot },
    { label: "Sozlamalar",   href: "/admin/settings",  icon: Settings },
  ],
  manager: [
    { label: "Dashboard",    href: "/admin",           icon: LayoutDashboard },
    { label: "CRM",          href: "/admin/crm",       icon: MessageSquare, badge: 4 },
    { label: "O'quvchilar",  href: "/admin/students",  icon: Users },
    { label: "Guruhlar",     href: "/admin/groups",    icon: BookOpen },
    { label: "Akkauntlar",   href: "/admin/accounts",  icon: GraduationCap },
    { label: "Analitika",    href: "/admin/analytics", icon: BarChart3 },
    { label: "Telegram",     href: "/admin/telegram",  icon: Bot },
  ],
  teacher: [
    { label: "Dashboard",      href: "/teacher",            icon: LayoutDashboard },
    { label: "Guruhlarim",     href: "/teacher/groups",     icon: Users },
    { label: "Jadval",         href: "/teacher/schedule",   icon: Calendar },
    { label: "Davomat",        href: "/teacher/attendance", icon: CheckSquare },
    { label: "Qo'ng'iroqlar",  href: "/teacher/calls",      icon: Phone },
    { label: "Baholar",        href: "/teacher/grades",     icon: ClipboardList },
    { label: "D/topshiriqlar", href: "/teacher/homework",   icon: FileText },
  ],
  parent: [
    { label: "Dashboard",   href: "/parent",           icon: LayoutDashboard },
    { label: "Farzandim",   href: "/parent/child",     icon: UserCircle },
    { label: "Davomat",     href: "/parent/attendance",icon: CheckSquare },
    { label: "Baholar",     href: "/parent/grades",    icon: TrendingUp },
    { label: "To'lovlar",   href: "/parent/payments",  icon: CreditCard },
  ],
  student: [
    { label: "Dashboard",   href: "/student",            icon: LayoutDashboard },
    { label: "Kurslarim",   href: "/student/courses",    icon: BookOpen },
    { label: "Davomat",     href: "/student/attendance", icon: CheckSquare },
    { label: "Baholar",     href: "/student/grades",     icon: TrendingUp },
    { label: "To'lovlar",   href: "/student/payments",   icon: CreditCard },
  ],
};

type Notif = {
  id: string; type: string; icon: string;
  title: string; body: string; link: string;
  time: string; read: boolean;
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen,  setSidebarOpen]  = useState(false);
  const [user,         setUser]         = useState<{ name: string; login: string; role: string } | null>(null);
  const [notifs,       setNotifs]       = useState<Notif[]>([]);
  const [unread,       setUnread]       = useState(0);
  const [bellOpen,     setBellOpen]     = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  const loadNotifs = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (!res.ok) return;
      const data = await res.json();
      setNotifs(data.notifs || []);
      setUnread(data.unread || 0);
    } catch {}
  }, []);

  // Close bell on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const markAllRead = async () => {
    const ids = notifs.filter(n => !n.read).map(n => n.id);
    if (!ids.length) return;
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    setNotifs(ns => ns.map(n => ({ ...n, read: true })));
    setUnread(0);
  };

  const markOneRead = async (notif: Notif) => {
    if (!notif.read) {
      await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [notif.id] }),
      });
      setNotifs(ns => ns.map(n => n.id === notif.id ? { ...n, read: true } : n));
      setUnread(u => Math.max(0, u - 1));
    }
    setBellOpen(false);
    router.push(notif.link);
  };

  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) { router.push("/login"); return; }
        setUser(data);
        loadNotifs();
      })
      .catch(() => router.push("/login"));
  }, [router, loadNotifs]);

  // Refresh notifications every 60 seconds
  useEffect(() => {
    const t = setInterval(loadNotifs, 60_000);
    return () => clearInterval(t);
  }, [loadNotifs]);

  const role = user?.role || "admin";
  const navItems = NAV_CONFIG[role] || NAV_CONFIG.admin;
  const rootPaths = ["/admin", "/teacher", "/parent", "/student"];

  const roleLabel: Record<string, string> = {
    admin: "Administrator", manager: "Menejer", teacher: "O'qituvchi",
    parent: "Ota-ona", student: "O'quvchi",
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  if (!user) return (
    <div className="min-h-screen hero-bg flex items-center justify-center">
      <div className="w-8 h-8 border-3 border-gold border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const initials = getInitials(user.name);
  const avatarColor = getAvatarColor(user.name);

  return (
    <div className="flex min-h-screen" style={{ background: "var(--page-bg)" }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── SIDEBAR ────────────────────────────────────────────── */}
      <aside
        style={{ background: "var(--sb)" }}
        className={cn(
          "fixed left-0 top-0 bottom-0 w-64 min-w-[256px] flex flex-col z-50 transition-transform duration-300",
          "lg:translate-x-0 lg:static lg:z-auto lg:flex-shrink-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}>

        {/* Header */}
        <div className="h-16 flex items-center gap-3 px-5 border-b flex-shrink-0"
          style={{ background: "var(--sb-head)", borderColor: "var(--sb-border)" }}>
          <img src="/logo.svg" alt="SAHIH" className="w-9 h-9 flex-shrink-0" />
          <div className="min-w-0">
            <div className="font-bold text-sm truncate" style={{ color: "var(--sb-text-bright)" }}>
              SAHIH <span style={{ color: "var(--sb-acc)" }}>Academy</span>
            </div>
            <div className="text-[10px] uppercase tracking-wider" style={{ color: "var(--sb-text-muted)" }}>
              Boshqaruv
            </div>
          </div>
          <button className="lg:hidden ml-auto transition-colors"
            style={{ color: "var(--sb-text-muted)" }}
            onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* Role badge */}
        <div className="px-4 py-3 border-b flex-shrink-0" style={{ borderColor: "var(--sb-border)" }}>
          <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full"
            style={{ background: "rgba(128,128,128,0.12)", color: "var(--sb-acc)" }}>
            {roleLabel[role]}
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 overflow-y-auto">
          {navItems.map((item) => {
            const active = pathname === item.href ||
              (!rootPaths.includes(item.href) && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-sm font-medium transition-all"
                style={active
                  ? { background: "var(--sb-acc)", color: "var(--sb-acc-fg)" }
                  : { color: "var(--sb-text)" }}
                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "var(--sb-hover)"; }}
                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                <item.icon size={17} className="flex-shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-500 text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t flex-shrink-0" style={{ borderColor: "var(--sb-border)" }}>
          <div className="flex items-center gap-3 mb-3">
            <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0", avatarColor)}>
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate" style={{ color: "var(--sb-text-bright)" }}>
                {user.name}
              </div>
              <div className="text-[10px] truncate" style={{ color: "var(--sb-text-muted)" }}>
                {user.login}
              </div>
            </div>
          </div>
          <button onClick={logout}
            className="flex items-center gap-2 w-full text-xs px-2 py-1.5 rounded-lg transition-all hover:bg-red-400/10"
            style={{ color: "var(--sb-text-muted)" }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#f87171"}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "var(--sb-text-muted)"}>
            <LogOut size={14} />
            Chiqish
          </button>
        </div>
      </aside>

      {/* ── MAIN ───────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 border-b flex items-center px-4 sm:px-6 gap-4 sticky top-0 z-30"
          style={{ background: "var(--topbar-bg)", borderColor: "var(--card-border)" }}>
          <button className="lg:hidden" style={{ color: "var(--text-muted)" }}
            onClick={() => setSidebarOpen(true)}>
            <Menu size={22} />
          </button>

          <div className="flex-1">
            <div className="text-sm font-semibold hidden sm:block" style={{ color: "var(--text-h)" }}>
              {navItems.find((n) =>
                n.href === pathname || (!rootPaths.includes(n.href) && pathname.startsWith(n.href))
              )?.label || "Dashboard"}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/" target="_blank"
              className="p-2 rounded-lg transition-all hover:bg-slate-100"
              style={{ color: "var(--text-muted)" }}
              title="Saytni ochish">
              <Home size={17} />
            </Link>
            {/* ── BELL ── */}
            <div ref={bellRef} className="relative">
              <button
                onClick={() => { setBellOpen(o => !o); if (!bellOpen) loadNotifs(); }}
                className="relative p-2 rounded-lg transition-all hover:bg-slate-100"
                style={{ color: "var(--text-muted)" }}>
                <Bell size={17} />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-0.5 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center leading-none">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </button>

              {bellOpen && (
                <BellDropdown
                  notifs={notifs}
                  unread={unread}
                  onMarkAll={markAllRead}
                  onClickNotif={markOneRead}
                />
              )}
            </div>
            <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs cursor-pointer", avatarColor)}>
              {initials}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-auto" style={{ background: "var(--page-bg)" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
