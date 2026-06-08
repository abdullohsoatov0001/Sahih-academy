"use client";

import { useState, useEffect } from "react";
import { Plus, Phone, Trash2, Loader2 } from "lucide-react";
import type { Subject } from "@/types";
import { cn, subjectLabel, subjectEmoji, leadStatusColor, getInitials, getAvatarColor } from "@/lib/utils";

type LeadStatus = "new" | "contacted" | "trial_scheduled" | "trial_done" | "enrolled" | "rejected";

type LeadRow = {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  course_interest: string | null;
  message: string | null;
  trial_requested: boolean;
  status: LeadStatus;
  notes: string | null;
  source: string;
  created_at: string;
  updated_at: string;
};

const leadStatusLabel: Record<LeadStatus, string> = {
  new:             "Yangi",
  contacted:       "Bog'lanildi",
  trial_scheduled: "Trial belgilandi",
  trial_done:      "Trial o'tdi",
  enrolled:        "O'quvchi bo'ldi",
  rejected:        "Rad etildi",
};

const COLUMNS: { id: LeadStatus; label: string; color: string; headerBg: string }[] = [
  { id: "new",             label: "🆕 Yangi",            color: "border-blue-200",   headerBg: "bg-blue-50"   },
  { id: "contacted",       label: "📞 Bog'lanildi",      color: "border-orange-200", headerBg: "bg-orange-50" },
  { id: "trial_scheduled", label: "📅 Trial belgilandi", color: "border-purple-200", headerBg: "bg-purple-50" },
  { id: "trial_done",      label: "✅ Trial o'tdi",      color: "border-teal-200",   headerBg: "bg-teal-50"   },
  { id: "enrolled",        label: "🎓 O'quvchi bo'ldi",  color: "border-green-200",  headerBg: "bg-green-50"  },
  { id: "rejected",        label: "❌ Rad etildi",       color: "border-red-200",    headerBg: "bg-red-50"    },
];

function daysAgo(dateStr: string) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

export default function CRMPage() {
  const [leads, setLeads]               = useState<LeadRow[]>([]);
  const [loading, setLoading]           = useState(true);
  const [draggingId, setDraggingId]     = useState<string | null>(null);
  const [filter, setFilter]             = useState<Subject | "">("");
  const [showModal, setShowModal]       = useState(false);
  const [selectedLead, setSelectedLead] = useState<LeadRow | null>(null);
  const [newLead, setNewLead]           = useState({ full_name: "", phone: "", course_interest: "english" as Subject, message: "" });
  const [saving, setSaving]             = useState(false);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/leads");
      if (r.ok) setLeads(await r.json());
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLeads(); }, []);

  const filtered = filter ? leads.filter((l) => l.course_interest === filter) : leads;

  const total      = leads.length;
  const enrolled   = leads.filter((l) => l.status === "enrolled").length;
  const conversion = total > 0 ? Math.round((enrolled / total) * 100) : 0;
  const newCount   = leads.filter((l) => l.status === "new").length;

  const handleDrop = async (e: React.DragEvent, colId: LeadStatus) => {
    e.preventDefault();
    if (!draggingId) return;
    setLeads((prev) => prev.map((l) => l.id === draggingId ? { ...l, status: colId } : l));
    setDraggingId(null);
    try {
      await fetch(`/api/leads/${draggingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: colId }),
      });
    } catch {}
  };

  const changeStatus = async (leadId: string, status: LeadStatus) => {
    setLeads((prev) => prev.map((l) => l.id === leadId ? { ...l, status } : l));
    setSelectedLead((prev) => prev ? { ...prev, status } : null);
    try {
      await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    } catch {}
  };

  const addLead = async () => {
    if (!newLead.full_name || !newLead.phone) return;
    setSaving(true);
    const tempLead: LeadRow = {
      id: crypto.randomUUID(), ...newLead, email: null, message: newLead.message || null,
      trial_requested: false, status: "new", notes: null, source: "manual",
      created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    };
    setLeads((prev) => [tempLead, ...prev]);
    setNewLead({ full_name: "", phone: "", course_interest: "english", message: "" });
    setShowModal(false);
    setSaving(false);
    try {
      const r = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newLead, status: "new", trial_requested: false, source: "manual" }),
      });
      const saved = await r.json();
      if (saved.id) {
        setLeads((prev) => prev.map((l) => l.id === tempLead.id ? { ...l, id: saved.id } : l));
      }
    } catch {}
  };

  const deleteLead = async (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
    setSelectedLead(null);
    try { await fetch(`/api/leads/${id}`, { method: "DELETE" }); } catch {}
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-slate-400 gap-2">
      <Loader2 size={22} className="animate-spin" /> Yuklanmoqda...
    </div>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-black text-primary">CRM — Arizalar</h1>
          <p className="text-slate-500 text-sm">Kanban-doska orqali arizalarni boshqaring</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={filter} onChange={(e) => setFilter(e.target.value as Subject | "")}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-gold bg-white">
            <option value="">Barcha kurslar</option>
            {(Object.keys(subjectLabel) as Subject[]).map((s) => (
              <option key={s} value={s}>{subjectEmoji[s]} {subjectLabel[s]}</option>
            ))}
          </select>
          <button onClick={() => setShowModal(true)} className="bg-gold text-primary font-bold text-sm px-4 py-2 rounded-xl shadow-gold hover:bg-gold-light flex items-center gap-2">
            <Plus size={15} /> Yangi ariza
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Jami arizalar",   value: total,            color: "text-primary",   bg: "bg-slate-50",  icon: "📋", border: "border-slate-200" },
          { label: "Yangi",           value: newCount,         color: "text-blue-600",  bg: "bg-blue-50",   icon: "🆕", border: "border-blue-200"  },
          { label: "O'quvchi bo'ldi", value: enrolled,         color: "text-green-600", bg: "bg-green-50",  icon: "🎓", border: "border-green-200" },
          { label: "Konversiya",      value: `${conversion}%`, color: "text-amber-600", bg: "bg-amber-50",  icon: "📈", border: "border-amber-200" },
        ].map((s) => (
          <div key={s.label} className={cn("rounded-2xl border px-5 py-4 flex items-center gap-4", s.bg, s.border)}>
            <div className="text-2xl">{s.icon}</div>
            <div>
              <div className={cn("text-2xl font-black leading-none", s.color)}>{s.value}</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4">
        {COLUMNS.map((col) => {
          const colLeads = filtered.filter((l) => l.status === col.id);
          return (
            <div key={col.id} className={cn("flex-shrink-0 w-64 rounded-2xl border-2 transition-colors bg-slate-50/80", col.color)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, col.id)}>
              <div className={cn("px-3 py-2.5 rounded-t-xl border-b border-slate-200/60", col.headerBg)}>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs text-slate-700">{col.label}</span>
                  <span className="bg-white/70 text-slate-600 text-xs font-bold px-2 py-0.5 rounded-full">{colLeads.length}</span>
                </div>
              </div>
              <div className="p-2 space-y-2 min-h-[200px]">
                {colLeads.map((lead) => (
                  <div key={lead.id} draggable
                    onDragStart={(e) => { setDraggingId(lead.id); e.dataTransfer.effectAllowed = "move"; }}
                    onDragEnd={() => setDraggingId(null)}
                    onClick={() => setSelectedLead(lead)}
                    className={cn("bg-white rounded-xl p-3 cursor-grab active:cursor-grabbing border border-slate-100 hover:border-gold/40 hover:shadow-card transition-all",
                      draggingId === lead.id && "opacity-40 rotate-1")}>
                    <div className="flex items-start gap-2.5 mb-2">
                      <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-[10px] flex-shrink-0 mt-0.5", getAvatarColor(lead.full_name))}>
                        {getInitials(lead.full_name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-primary text-xs truncate">{lead.full_name}</div>
                        <div className="text-slate-400 text-[10px]">{lead.phone}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-gold-pale text-gold">
                        {lead.course_interest ? `${(subjectEmoji as any)[lead.course_interest]} ${(subjectLabel as any)[lead.course_interest]}` : "—"}
                      </span>
                      <span className="text-[10px] text-slate-400">{daysAgo(lead.created_at)}d</span>
                    </div>
                    {lead.notes && (
                      <div className="mt-2 text-[10px] text-slate-400 bg-slate-50 rounded-lg px-2 py-1 truncate">{lead.notes}</div>
                    )}
                    {lead.trial_requested && (
                      <div className="mt-1.5"><span className="text-[10px] bg-gold-pale text-gold font-medium px-1.5 py-0.5 rounded-full">🎯 Trial so'radi</span></div>
                    )}
                  </div>
                ))}
                {colLeads.length === 0 && (
                  <div className="flex items-center justify-center h-16 text-slate-300 text-xs">Ariza yo'q</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {selectedLead && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedLead(null)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn("w-11 h-11 rounded-full flex items-center justify-center text-white font-bold", getAvatarColor(selectedLead.full_name))}>
                    {getInitials(selectedLead.full_name)}
                  </div>
                  <div>
                    <h3 className="font-bold text-primary">{selectedLead.full_name}</h3>
                    <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full border", leadStatusColor[selectedLead.status])}>
                      {leadStatusLabel[selectedLead.status]}
                    </span>
                  </div>
                </div>
                <button onClick={() => setSelectedLead(null)} className="text-slate-400 hover:text-slate-600">✕</button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-slate-400 mb-1">Telefon</div><div className="font-medium text-primary">{selectedLead.phone}</div></div>
                <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-slate-400 mb-1">Kurs</div><div className="font-medium">{selectedLead.course_interest ? `${(subjectEmoji as any)[selectedLead.course_interest]} ${(subjectLabel as any)[selectedLead.course_interest]}` : "—"}</div></div>
                <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-slate-400 mb-1">Ariza sanasi</div><div className="font-medium">{new Date(selectedLead.created_at).toLocaleDateString("uz")}</div></div>
                <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-slate-400 mb-1">Manba</div><div className="font-medium capitalize">{selectedLead.source}</div></div>
              </div>
              {selectedLead.message && (
                <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-slate-400 mb-1">Xabar</div><div className="text-sm text-slate-600">{selectedLead.message}</div></div>
              )}
              <div>
                <div className="text-xs text-slate-400 mb-2 font-medium">Statusni o'zgartirish:</div>
                <div className="flex flex-wrap gap-2">
                  {COLUMNS.map((col) => (
                    <button key={col.id} onClick={() => changeStatus(selectedLead.id, col.id)}
                      className={cn("text-xs px-2.5 py-1.5 rounded-xl border font-medium transition-all",
                        selectedLead.status === col.id ? "bg-primary text-white border-primary" : "bg-white border-slate-200 hover:border-gold hover:text-gold")}>
                      {col.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <a href={`tel:${selectedLead.phone}`} className="flex-1 bg-green-500 text-white font-bold text-sm py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-green-600">
                  <Phone size={14} /> Qo'ng'iroq
                </a>
                <button onClick={() => deleteLead(selectedLead.id)} className="bg-red-50 text-red-500 font-bold text-sm px-4 py-2.5 rounded-xl hover:bg-red-500 hover:text-white flex items-center gap-1.5">
                  <Trash2 size={14} /> O'chirish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-primary text-lg mb-5">Yangi ariza qo'shish</h3>
            <div className="space-y-3">
              {[
                { key: "full_name", label: "Ism Familiya *", ph: "To'liq ism" },
                { key: "phone",     label: "Telefon *",       ph: "+998 90 000 00 00" },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">{f.label}</label>
                  <input value={(newLead as any)[f.key]} onChange={(e) => setNewLead({ ...newLead, [f.key]: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder={f.ph} />
                </div>
              ))}
              <div>
                <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Kurs qiziqishi</label>
                <select value={newLead.course_interest} onChange={(e) => setNewLead({ ...newLead, course_interest: e.target.value as Subject })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold">
                  {(Object.keys(subjectLabel) as Subject[]).map((s) => (
                    <option key={s} value={s}>{subjectEmoji[s]} {subjectLabel[s]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-primary mb-1 uppercase tracking-wide">Izoh</label>
                <textarea value={newLead.message} onChange={(e) => setNewLead({ ...newLead, message: e.target.value })} rows={2}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold resize-none" placeholder="Ixtiyoriy..." />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 border border-slate-200 text-slate-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-slate-50">Bekor</button>
              <button onClick={addLead} disabled={saving} className="flex-1 bg-gold text-primary font-bold text-sm py-2.5 rounded-xl shadow-gold hover:bg-gold-light flex items-center justify-center gap-2">
                {saving && <Loader2 size={14} className="animate-spin" />} Qo'shish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
