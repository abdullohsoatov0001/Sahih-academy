"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, AlertTriangle, Loader2, Phone, Wallet } from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";

const STATUS_CFG = {
  paid:    { label: "To'langan",      color: "#059669", bg: "#ECFDF5", dot: "#10B981" },
  pending: { label: "Kutilmoqda",     color: "#D97706", bg: "#FEFCE8", dot: "#F59E0B" },
  overdue: { label: "Muddati o'tgan", color: "#DC2626", bg: "#FFF1F2", dot: "#EF4444" },
} as const;

const METHOD_LABELS: Record<string, string> = { naqd: "Naqd", karta: "Karta", transfer: "O'tkazma" };
const fmt = (n: number) => n.toLocaleString("uz-UZ") + " so'm";

export default function ParentPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [child,    setChild]    = useState<any>(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const load = async () => {
      const me = await fetch("/api/me").then(r => r.ok ? r.json() : null);
      if (!me?.studentId) { setLoading(false); return; }
      const accounts = await fetch("/api/accounts").then(r => r.json());
      const childAcc = accounts.find((a: any) => Number(a.studentId) === Number(me.studentId) && a.role === "student");
      if (!childAcc) { setLoading(false); return; }
      setChild(childAcc);
      const pays = await fetch(`/api/payments?studentLogin=${childAcc.login}`).then(r => r.json());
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

  if (!child) return (
    <div className="bg-white rounded-2xl border border-slate-100 py-16 text-center">
      <div className="text-4xl mb-3">👤</div>
      <p className="text-slate-400 text-sm">Farzand akkaunt topilmadi</p>
    </div>
  );

  const paid    = payments.filter(p => p.status === "paid");
  const pending = payments.filter(p => p.status !== "paid");
  const totalPaid = paid.reduce((s, p) => s + p.amount, 0);
  const totalDebt = pending.reduce((s, p) => s + p.amount, 0);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0", getAvatarColor(child.name))}>
          {getInitials(child.name)}
        </div>
        <div>
          <h1 className="text-2xl font-black text-primary leading-tight">To'lovlar</h1>
          <p className="text-slate-400 text-[12px]">{child.name} ning to'lov tarixi</p>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-14 text-center">
          <Wallet size={40} className="mx-auto mb-3 text-slate-200" />
          <h3 className="font-bold text-primary mb-1">To'lov ma'lumotlari yo'q</h3>
          <p className="text-slate-400 text-sm mb-5">Administrator to'lov qo'shgandan keyin bu yerda ko'rinadi</p>
          <a href="tel:+998901234567"
            className="inline-flex items-center gap-2 font-bold px-5 py-2.5 rounded-xl text-sm transition-all hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg,#C9A227,#E0BD4F)", color: "#0B2C5C", boxShadow: "0 8px 20px rgba(201,162,39,0.3)" }}>
            <Phone size={14} /> Qo'ng'iroq qilish
          </a>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="rounded-2xl p-4" style={{ background: "linear-gradient(135deg,#ECFDF5,#D1FAE5)", border: "1px solid rgba(5,150,105,0.1)" }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg,#059669,#34D399)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10, boxShadow: "0 4px 12px rgba(5,150,105,0.28)" }}>
                <CheckCircle2 size={15} color="white" />
              </div>
              <div className="font-black text-lg" style={{ color: "#059669" }}>{fmt(totalPaid)}</div>
              <div className="text-[11px] mt-0.5" style={{ color: "#34A37C" }}>{paid.length} ta to'lov</div>
            </div>
            <div className="rounded-2xl p-4" style={totalDebt > 0
              ? { background: "linear-gradient(135deg,#FEFCE8,#FEF9C3)", border: "1px solid rgba(217,119,6,0.1)" }
              : { background: "#F8FAFC", border: "1px solid rgba(0,0,0,0.04)" }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: totalDebt > 0 ? "linear-gradient(135deg,#D97706,#FBBF24)" : "#E2E8F0", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10, boxShadow: totalDebt > 0 ? "0 4px 12px rgba(217,119,6,0.28)" : "none" }}>
                <Clock3 size={15} color={totalDebt > 0 ? "white" : "#94A3B8"} />
              </div>
              <div className="font-black text-lg" style={{ color: totalDebt > 0 ? "#B45309" : "#94A3B8" }}>{fmt(totalDebt)}</div>
              <div className="text-[11px] mt-0.5" style={{ color: totalDebt > 0 ? "#D97706" : "#94A3B8" }}>{pending.length} ta to'lov</div>
            </div>
          </div>

          {payments.some(p => p.status === "overdue") && (
            <div className="rounded-2xl p-4 mb-5 flex items-start gap-3" style={{ background: "#FFF1F2", border: "1px solid rgba(220,38,38,0.1)" }}>
              <AlertTriangle size={18} style={{ color: "#DC2626" }} className="flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-sm" style={{ color: "#DC2626" }}>Muddati o'tgan to'lovlar bor!</div>
                <p className="text-[12px] mt-0.5" style={{ color: "#DC2626" }}>Iltimos, imkon qadar tezroq to'lovni amalga oshiring.</p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
            <div className="divide-y divide-slate-50">
              {payments.map(p => {
                const cfg = STATUS_CFG[p.status as keyof typeof STATUS_CFG] || STATUS_CFG.pending;
                return (
                  <div key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50/70 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-slate-800 text-sm truncate">{p.groupName || "Guruh"}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{p.month}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ color: cfg.color, background: cfg.bg }}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
                          {cfg.label}
                        </span>
                        {p.paidAt && <span className="text-[11px] text-slate-400">{p.paidAt}</span>}
                        {p.method && <span className="text-[11px] text-slate-400">{METHOD_LABELS[p.method]}</span>}
                      </div>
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

          <div className="mt-6 text-center">
            <p className="text-[12px] text-slate-400 mb-3">Savollar bo'lsa administratsiya bilan bog'laning</p>
            <a href="tel:+998901234567"
              className="inline-flex items-center gap-2 font-bold px-5 py-2.5 rounded-xl text-sm transition-all hover:-translate-y-0.5"
              style={{ background: "linear-gradient(135deg,#C9A227,#E0BD4F)", color: "#0B2C5C", boxShadow: "0 8px 20px rgba(201,162,39,0.3)" }}>
              <Phone size={14} /> +998 90 123 45 67
            </a>
          </div>
        </>
      )}
    </div>
  );
}
