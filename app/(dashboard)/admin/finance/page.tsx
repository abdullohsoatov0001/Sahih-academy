"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DollarSign, CheckCircle, Clock, AlertTriangle,
  Plus, X, Loader2, Trash2, Check, RefreshCw, ChevronDown,
} from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";

const STATUS_CFG = {
  paid:    { label: "To'langan",       cls: "bg-green-50 text-green-700",  dot: "bg-green-500"  },
  pending: { label: "Kutilmoqda",      cls: "bg-amber-50 text-amber-700",  dot: "bg-amber-400"  },
  overdue: { label: "Muddati o'tgan",  cls: "bg-red-50 text-red-600",      dot: "bg-red-500"    },
} as const;

const METHOD_LABELS: Record<string, string> = { naqd: "Naqd", karta: "Karta", transfer: "O'tkazma" };

const MONTHS = (() => {
  const list = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(2026, 3 + i, 1);
    list.push(d.toISOString().slice(0, 7));
  }
  return list;
})();

const CURRENT_MONTH = new Date().toISOString().slice(0, 7);
const fmt = (n: number) => n.toLocaleString("uz-UZ") + " so'm";

export default function FinancePage() {
  const [payments,     setPayments]     = useState<any[]>([]);
  const [students,     setStudents]     = useState<any[]>([]);
  const [groups,       setGroups]       = useState<any[]>([]);
  const [stats,        setStats]        = useState<any>(null);
  const [loading,      setLoading]      = useState(true);
  const [generating,   setGenerating]   = useState(false);
  const [filterMonth,  setFilterMonth]  = useState(CURRENT_MONTH);
  const [filterStatus, setFilterStatus] = useState("");
  const [showModal,    setShowModal]    = useState(false);
  const [saving,       setSaving]       = useState(false);
  const [toast,        setToast]        = useState("");

  const [form, setForm] = useState({
    studentLogin: "", groupId: "", month: CURRENT_MONTH,
    amount: "", method: "naqd", note: "",
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterMonth)  params.set("month",  filterMonth);
    if (filterStatus) params.set("status", filterStatus);

    const [pays, accs, grps, st] = await Promise.all([
      fetch(`/api/payments?${params}`).then(r => r.json()),
      fetch("/api/accounts").then(r => r.json()),
      fetch("/api/groups").then(r => r.json()),
      fetch(`/api/payments?stats=1&month=${filterMonth}`).then(r => r.json()),
    ]);
    setPayments(Array.isArray(pays) ? pays : []);
    setStudents(Array.isArray(accs) ? accs.filter((a: any) => a.role === "student") : []);
    setGroups(Array.isArray(grps) ? grps : []);
    setStats(st);
    setLoading(false);
  }, [filterMonth, filterStatus]);

  useEffect(() => { load(); }, [load]);

  // Auto-fill amount when group selected
  useEffect(() => {
    if (form.groupId) {
      const g = groups.find(g => g.id === form.groupId);
      if (g?.priceMonthly) setForm(f => ({ ...f, amount: String(g.priceMonthly) }));
    }
  }, [form.groupId, groups]);

  // Generate monthly invoices for all enrolled students
  const generateInvoices = async () => {
    setGenerating(true);
    const res = await fetch("/api/payments/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ month: filterMonth }),
    });
    const data = await res.json();
    await load();
    showToast(`✓ ${data.created} ta yangi schyot yaratildi, ${data.skipped} ta mavjud edi`);
    setGenerating(false);
  };

  const markStatus = async (id: string, status: string) => {
    setPayments(ps => ps.map(p => p.id === id
      ? { ...p, status, paidAt: status === "paid" ? new Date().toISOString().split("T")[0] : null }
      : p
    ));
    await fetch(`/api/payments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const st = await fetch(`/api/payments?stats=1&month=${filterMonth}`).then(r => r.json());
    setStats(st);
  };

  const deletePayment = async (id: string) => {
    if (!confirm("O'chirishni tasdiqlang")) return;
    setPayments(ps => ps.filter(p => p.id !== id));
    await fetch(`/api/payments/${id}`, { method: "DELETE" });
    const st = await fetch(`/api/payments?stats=1&month=${filterMonth}`).then(r => r.json());
    setStats(st);
  };

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const student = students.find(s => s.login === form.studentLogin);
    const group   = groups.find(g => g.id === form.groupId);
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentLogin: form.studentLogin,
        studentName:  student?.name || form.studentLogin,
        groupId:      form.groupId,
        groupName:    group?.name || "",
        month:        form.month,
        amount:       Number(form.amount),
        method:       form.method,
        note:         form.note,
      }),
    });
    const newPay = await res.json();
    if (newPay.id) {
      if (!filterMonth || newPay.month === filterMonth) setPayments(ps => [newPay, ...ps]);
      showToast("✓ To'lov qo'shildi");
    }
    setShowModal(false);
    setForm({ studentLogin: "", groupId: "", month: CURRENT_MONTH, amount: "", method: "naqd", note: "" });
    setSaving(false);
    const st = await fetch(`/api/payments?stats=1&month=${filterMonth}`).then(r => r.json());
    setStats(st);
  };

  // Derived stats for current filter
  const totalAmount  = payments.reduce((s, p) => s + (p.amount || 0), 0);
  const paidAmount   = payments.filter(p => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const paidCount    = payments.filter(p => p.status === "paid").length;
  const pendingCount = payments.filter(p => p.status === "pending").length;
  const overdueCount = payments.filter(p => p.status === "overdue").length;
  const paidPct      = payments.length > 0 ? Math.round(paidCount / payments.length * 100) : 0;

  // Students with no payment this month (for the current filter)
  const enrolledStudentLogins = new Set(
    groups.flatMap((g: any) => g.studentLogins as string[])
  );
  const paidStudentLogins = new Set(payments.map((p: any) => p.studentLogin));
  const unpaidCount = [...enrolledStudentLogins].filter(l => !paidStudentLogins.has(l)).length;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-primary">Moliya</h1>
          <p className="text-slate-500 text-sm">To'lovlar boshqaruvi</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={generateInvoices} disabled={generating}
            className="flex items-center gap-2 border border-slate-200 bg-white text-slate-700 font-semibold px-4 py-2.5 rounded-xl text-sm hover:border-gold hover:text-primary transition-all disabled:opacity-60">
            <RefreshCw size={14} className={generating ? "animate-spin" : ""} />
            {generating ? "Yaratilmoqda..." : `${filterMonth} schyot yaratish`}
          </button>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gold hover:bg-gold-light text-primary font-bold px-4 py-2.5 rounded-xl text-sm transition-all shadow-gold hover:-translate-y-0.5">
            <Plus size={16} /> To'lov qo'shish
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-5">
          <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center mb-3">
            <DollarSign size={18} />
          </div>
          <div className="text-lg font-black text-primary">{fmt(paidAmount)}</div>
          <div className="text-xs text-slate-400 mt-0.5">Tushgan pul</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
            <CheckCircle size={18} />
          </div>
          <div className="text-xl font-black text-primary">{paidPct}%</div>
          <div className="text-xs text-slate-400 mt-0.5">{paidCount} / {payments.length} to'langan</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
            <Clock size={18} />
          </div>
          <div className="text-xl font-black text-primary">{pendingCount}</div>
          <div className="text-xs text-slate-400 mt-0.5">Kutilmoqda</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center mb-3">
            <AlertTriangle size={18} />
          </div>
          <div className="text-xl font-black text-primary">{overdueCount}</div>
          <div className="text-xs text-slate-400 mt-0.5">Muddati o'tgan</div>
        </div>
      </div>

      {/* Progress bar */}
      {payments.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5 mb-5">
          <div className="flex items-center justify-between mb-2 text-sm">
            <span className="font-semibold text-primary">{filterMonth} — to'lov holati</span>
            <span className="text-slate-400">{fmt(paidAmount)} / {fmt(totalAmount)}</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full transition-all duration-500"
              style={{ width: `${paidPct}%` }} />
          </div>
          <div className="flex gap-4 mt-3 text-xs text-slate-500">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" />To'langan: {paidCount}</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />Kutilmoqda: {pendingCount}</span>
            {overdueCount > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" />Muddati o'tgan: {overdueCount}</span>}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap items-center">
        <div className="relative">
          <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)}
            className="appearance-none bg-white border border-slate-200 rounded-xl px-4 py-2 pr-8 text-sm font-medium text-slate-700 focus:outline-none focus:border-gold cursor-pointer">
            {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
        <div className="relative">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="appearance-none bg-white border border-slate-200 rounded-xl px-4 py-2 pr-8 text-sm font-medium text-slate-700 focus:outline-none focus:border-gold cursor-pointer">
            <option value="">Barcha holat</option>
            <option value="paid">To'langan</option>
            <option value="pending">Kutilmoqda</option>
            <option value="overdue">Muddati o'tgan</option>
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
        {filterStatus && (
          <button onClick={() => setFilterStatus("")} className="text-sm text-slate-400 hover:text-red-500 transition-colors">
            Tozalash ✕
          </button>
        )}
        <span className="text-xs text-slate-400 ml-auto">{payments.length} ta yozuv</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 gap-2 text-slate-400">
            <Loader2 size={18} className="animate-spin" /> Yuklanmoqda...
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <DollarSign size={44} className="mx-auto mb-3 opacity-20" />
            <p className="font-medium mb-1">Bu oy uchun to'lovlar yo'q</p>
            <p className="text-xs mb-4">"{filterMonth} schyot yaratish" tugmasini bosing</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-slate-400 text-xs uppercase tracking-wide border-b border-slate-100">
                  <th className="text-left px-5 py-3 font-semibold">O'quvchi</th>
                  <th className="text-left px-4 py-3 font-semibold">Guruh</th>
                  <th className="text-left px-4 py-3 font-semibold">Oy</th>
                  <th className="text-right px-4 py-3 font-semibold">Summa</th>
                  <th className="text-left px-4 py-3 font-semibold">Holat</th>
                  <th className="text-left px-4 py-3 font-semibold">To'langan</th>
                  <th className="text-left px-4 py-3 font-semibold">Usul</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => {
                  const cfg = STATUS_CFG[p.status as keyof typeof STATUS_CFG] || STATUS_CFG.pending;
                  return (
                    <tr key={p.id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0", getAvatarColor(p.studentName))}>
                            {getInitials(p.studentName)}
                          </div>
                          <span className="font-semibold text-primary">{p.studentName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs max-w-[140px] truncate">{p.groupName || "—"}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.month}</td>
                      <td className="px-4 py-3 text-right font-bold text-primary">{(p.amount || 0).toLocaleString("uz-UZ")}</td>
                      <td className="px-4 py-3">
                        <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full", cfg.cls)}>
                          <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", cfg.dot)} />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{p.paidAt || "—"}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{p.method ? METHOD_LABELS[p.method] || p.method : "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {p.status !== "paid" && (
                            <button onClick={() => markStatus(p.id, "paid")} title="To'langan"
                              className="w-7 h-7 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 flex items-center justify-center transition-colors">
                              <Check size={13} />
                            </button>
                          )}
                          {p.status === "paid" && (
                            <button onClick={() => markStatus(p.id, "pending")} title="Kutilmoqda"
                              className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 flex items-center justify-center transition-colors">
                              <Clock size={13} />
                            </button>
                          )}
                          {p.status === "pending" && (
                            <button onClick={() => markStatus(p.id, "overdue")} title="Muddati o'tgan"
                              className="w-7 h-7 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors">
                              <AlertTriangle size={13} />
                            </button>
                          )}
                          <button onClick={() => deletePayment(p.id)} title="O'chirish"
                            className="w-7 h-7 rounded-lg bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-colors">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Payment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <h2 className="font-bold text-primary text-lg">Yangi to'lov</h2>
              <button onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 transition-colors">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={submitPayment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-primary uppercase tracking-wide mb-1.5">O'quvchi *</label>
                <select required value={form.studentLogin}
                  onChange={e => setForm(f => ({ ...f, studentLogin: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white">
                  <option value="">Tanlang...</option>
                  {students.map(s => <option key={s.id} value={s.login}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-primary uppercase tracking-wide mb-1.5">Guruh</label>
                <select value={form.groupId}
                  onChange={e => setForm(f => ({ ...f, groupId: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white">
                  <option value="">Tanlang...</option>
                  {groups.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.name}{g.priceMonthly ? ` — ${g.priceMonthly.toLocaleString()} so'm` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-primary uppercase tracking-wide mb-1.5">Oy *</label>
                  <select required value={form.month}
                    onChange={e => setForm(f => ({ ...f, month: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white">
                    {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-primary uppercase tracking-wide mb-1.5">Summa (so'm) *</label>
                  <input type="number" required value={form.amount}
                    onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white"
                    placeholder="450000" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-primary uppercase tracking-wide mb-1.5">To'lov usuli</label>
                <div className="flex gap-2">
                  {["naqd","karta","transfer"].map(m => (
                    <button type="button" key={m}
                      onClick={() => setForm(f => ({ ...f, method: m }))}
                      className={cn("flex-1 py-2 rounded-xl text-xs font-semibold border-2 transition-all",
                        form.method === m
                          ? "border-gold bg-gold-pale text-primary"
                          : "border-slate-200 text-slate-500 hover:border-slate-300")}>
                      {METHOD_LABELS[m]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-primary uppercase tracking-wide mb-1.5">Izoh</label>
                <input type="text" value={form.note}
                  onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white"
                  placeholder="Ixtiyoriy..." />
              </div>
              <button type="submit" disabled={saving}
                className="w-full bg-gold hover:bg-gold-light text-primary font-bold py-3 rounded-xl text-sm transition-all shadow-gold hover:-translate-y-0.5 disabled:opacity-60 flex items-center justify-center gap-2">
                {saving && <Loader2 size={14} className="animate-spin" />}
                {saving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-primary text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-xl z-50 animate-fade-up">
          {toast}
        </div>
      )}
    </div>
  );
}
