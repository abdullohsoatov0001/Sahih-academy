"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, AlertTriangle, Loader2, Phone, Wallet } from "lucide-react";

const STATUS_CFG = {
  paid:    { label: "To'langan",      color: "#059669", bg: "#ECFDF5", dot: "#10B981" },
  pending: { label: "Kutilmoqda",     color: "#D97706", bg: "#FEFCE8", dot: "#F59E0B" },
  overdue: { label: "Muddati o'tgan", color: "#DC2626", bg: "#FFF1F2", dot: "#EF4444" },
} as const;

const METHOD_LABELS: Record<string, string> = { naqd: "Naqd", karta: "Karta", transfer: "O'tkazma" };
const fmt = (n: number) => n.toLocaleString("uz-UZ") + " so'm";

export default function StudentPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const load = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me?.login) { setLoading(false); return; }
      const pays = await fetch(`/api/payments?studentLogin=${me.login}`).then(r => r.json());
      setPayments(pays);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-28 gap-3">
      <Loader2 size={18} className="animate-spin text-primary" />
      <span className="text-slate-400 text-sm">Yuklanmoqda...</span>
    </div>
  );

  const paid    = payments.filter(p => p.status === "paid");
  const pending = payments.filter(p => p.status !== "paid");
  const totalPaid = paid.reduce((s, p) => s + p.amount, 0);
  const totalDebt = pending.reduce((s, p) => s + p.amount, 0);

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <div style={{ width: 3, height: 20, background: "linear-gradient(180deg,#C9A227,#B45309)", borderRadius: 2 }} />
        <h1 className="text-2xl font-black text-primary">To'lovlar</h1>
      </div>

      {payments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-14 text-center">
          <Wallet size={40} className="mx-auto mb-3 text-slate-200" />
          <h3 className="font-bold text-primary mb-1">To'lov ma'lumotlari yo'q</h3>
          <p className="text-slate-400 text-sm mb-5">To'lov qo'shilgach bu yerda ko'rinadi</p>
          <a href="tel:+998901234567"
            className="inline-flex items-center gap-2 font-bold px-5 py-2.5 rounded-xl text-sm transition-all hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg,#C9A227,#E0BD4F)", color: "#0B2C5C", boxShadow: "0 8px 20px rgba(201,162,39,0.3)" }}>
            <Phone size={14} /> Qo'ng'iroq qilish
          </a>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="rounded-2xl p-4" style={{ background: "linear-gradient(135deg,#ECFDF5,#D1FAE5)", border: "1px solid rgba(5,150,105,0.1)" }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg,#059669,#34D399)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10, boxShadow: "0 4px 12px rgba(5,150,105,0.28)" }}>
                <CheckCircle2 size={15} color="white" />
              </div>
              <div className="font-black text-lg" style={{ color: "#059669" }}>{fmt(totalPaid)}</div>
              <div className="text-[11px] mt-0.5" style={{ color: "#34A37C" }}>{paid.length} ta to'langan</div>
            </div>
            <div className="rounded-2xl p-4" style={totalDebt > 0
              ? { background: "linear-gradient(135deg,#FEFCE8,#FEF9C3)", border: "1px solid rgba(217,119,6,0.1)" }
              : { background: "#F8FAFC", border: "1px solid rgba(0,0,0,0.04)" }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: totalDebt > 0 ? "linear-gradient(135deg,#D97706,#FBBF24)" : "#E2E8F0", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10, boxShadow: totalDebt > 0 ? "0 4px 12px rgba(217,119,6,0.28)" : "none" }}>
                <Clock3 size={15} color={totalDebt > 0 ? "white" : "#94A3B8"} />
              </div>
              <div className="font-black text-lg" style={{ color: totalDebt > 0 ? "#B45309" : "#94A3B8" }}>{fmt(totalDebt)}</div>
              <div className="text-[11px] mt-0.5" style={{ color: totalDebt > 0 ? "#D97706" : "#94A3B8" }}>{pending.length} ta kutilmoqda</div>
            </div>
          </div>

          {payments.some(p => p.status === "overdue") && (
            <div className="rounded-2xl p-4 mb-5 flex items-start gap-3" style={{ background: "#FFF1F2", border: "1px solid rgba(220,38,38,0.1)" }}>
              <AlertTriangle size={16} style={{ color: "#DC2626" }} className="flex-shrink-0 mt-0.5" />
              <p className="text-sm font-medium" style={{ color: "#DC2626" }}>Muddati o'tgan to'lovingiz bor. Iltimos administrator bilan bog'laning.</p>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
            <div className="divide-y divide-slate-50">
              {payments.map(p => {
                const cfg = STATUS_CFG[p.status as keyof typeof STATUS_CFG] || STATUS_CFG.pending;
                return (
                  <div key={p.id} className="flex items-start justify-between gap-3 px-5 py-3.5 hover:bg-slate-50/70 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-800 text-sm mb-1 truncate">{p.groupName || "Guruh"}</div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] text-slate-400 font-mono">{p.month}</span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ color: cfg.color, background: cfg.bg }}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
                          {cfg.label}
                        </span>
                        {p.paidAt && <span className="text-[11px] text-slate-400">{p.paidAt}</span>}
                        {p.method && <span className="text-[11px] text-slate-400">· {METHOD_LABELS[p.method]}</span>}
                      </div>
                      {p.note && <p className="text-[11px] text-slate-400 mt-1">{p.note}</p>}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-black text-primary text-sm">{p.amount.toLocaleString("uz-UZ")}</div>
                      <div className="text-[10px] text-slate-400">so'm</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
