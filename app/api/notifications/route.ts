export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const read = (name: string) => {
  try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", name), "utf8")); }
  catch { return []; }
};

export async function GET() {
  const payments   = read("payments.json")   as any[];
  const attendance = read("attendance.json") as any[];
  const leads      = read("leads.json")      as any[];
  const readIds    = new Set<string>(read("notifications-read.json") as string[]);

  const notifs: any[] = [];

  // 1. Muddati o'tgan to'lovlar
  for (const p of payments.filter(p => p.status === "overdue")) {
    const id = `pay_overdue_${p.id}`;
    notifs.push({
      id, type: "payment_overdue",
      icon: "💳",
      title: "Muddati o'tgan to'lov",
      body: `${p.studentName} — ${p.groupName} (${p.month})`,
      link: "/admin/finance",
      time: p.createdAt,
      read: readIds.has(id),
    });
  }

  // 2. Kelmagan va qo'ng'iroq qilinmagan o'quvchilar
  for (const a of attendance.filter(a => a.status === "absent" && !a.called)) {
    const id = `absent_${a.id}`;
    notifs.push({
      id, type: "absence",
      icon: "📵",
      title: "Qo'ng'iroq qilinmagan",
      body: `${a.studentName} — ${a.courseName} (${a.date})`,
      link: "/teacher/calls",
      time: a.savedAt || a.date,
      read: readIds.has(id),
    });
  }

  // 3. Yangi arizalar (CRM)
  for (const l of leads.filter(l => l.status === "new")) {
    const id = `lead_new_${l.id}`;
    notifs.push({
      id, type: "new_lead",
      icon: "🆕",
      title: "Yangi ariza",
      body: `${l.full_name} — ${l.course_interest}`,
      link: "/admin/crm",
      time: l.created_at,
      read: readIds.has(id),
    });
  }

  // 4. Kutilayotgan to'lovlar (faqat oxirgi 7 kunda yaratilganlar)
  const week = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0];
  for (const p of payments.filter(p => p.status === "pending" && p.createdAt >= week)) {
    const id = `pay_pending_${p.id}`;
    notifs.push({
      id, type: "payment_pending",
      icon: "⏳",
      title: "To'lov kutilmoqda",
      body: `${p.studentName} — ${p.groupName} (${p.month})`,
      link: "/admin/finance",
      time: p.createdAt,
      read: readIds.has(id),
    });
  }

  // Sort: unread first, then by time desc
  notifs.sort((a, b) => {
    if (a.read !== b.read) return a.read ? 1 : -1;
    return (b.time || "").localeCompare(a.time || "");
  });

  const unread = notifs.filter(n => !n.read).length;
  return NextResponse.json({ notifs: notifs.slice(0, 30), unread });
}
