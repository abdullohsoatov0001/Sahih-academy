export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

type AttendanceRecord = {
  studentId: number;
  studentLogin?: string;
  studentName: string;
  status: string;
  courseName: string;
  groupId?: string;
  teacherLogin?: string;
  date: string;
};

const STATUS_UZ: Record<string, string> = {
  absent:  "❌ Kelmadi",
  late:    "⚠️ Kech keldi",
  excused: "📋 Sababli",
};

export async function POST(req: NextRequest) {
  const { records }: { records: AttendanceRecord[] } = await req.json();

  // ── Save all non-present records to attendance.json ──────────────────────
  const attFile = path.join(process.cwd(), "data", "attendance.json");
  try {
    const existing: any[] = JSON.parse(fs.readFileSync(attFile, "utf8"));
    const toSave = records
      .filter(r => r.status !== "present")
      .map(r => ({
        id:            Date.now().toString() + Math.random().toString(36).slice(2, 7),
        teacherLogin:  r.teacherLogin  || "",
        groupId:       r.groupId       || "",
        courseName:    r.courseName,
        studentLogin:  r.studentLogin  || "",
        studentId:     r.studentId,
        studentName:   r.studentName,
        status:        r.status,
        date:          r.date,
        called:        false,
        savedAt:       new Date().toISOString(),
      }));
    // Remove duplicates: same student + date + status (re-save overwrites)
    const filtered = existing.filter(e =>
      !toSave.some(s => s.studentLogin === e.studentLogin && s.date === e.date && s.groupId === e.groupId)
    );
    fs.writeFileSync(attFile, JSON.stringify([...toSave, ...filtered].slice(0, 2000), null, 2));
  } catch {}

  // ── Send Telegram notifications ───────────────────────────────────────────
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || token === "your_telegram_bot_token") {
    return NextResponse.json({ notified: 0, saved: true });
  }

  const chatsFile    = path.join(process.cwd(), "bot", "chats.json");
  const accountsFile = path.join(process.cwd(), "data", "accounts.json");

  let chats: any[]    = [];
  let accounts: any[] = [];
  try { chats    = JSON.parse(fs.readFileSync(chatsFile, "utf8")); }    catch {}
  try { accounts = JSON.parse(fs.readFileSync(accountsFile, "utf8")); } catch {}

  const toNotify = records.filter(r => r.status !== "present");
  let notified = 0;

  for (const rec of toNotify) {
    const parentAccounts = accounts.filter(
      (a: any) => a.role === "parent" && Number(a.studentId) === Number(rec.studentId)
    );
    let targetChats = chats.filter(
      (c: any) => parentAccounts.some((p: any) => p.login === c.login)
    );
    if (targetChats.length === 0) targetChats = chats.filter((c: any) => c.role === "parent");
    if (targetChats.length === 0) continue;

    const statusText = STATUS_UZ[rec.status] || rec.status;
    const message =
      `🔔 *SAHIH Academy — Davomat bildirishi*\n\n` +
      `Hurmatli ota-ona!\n\n` +
      `Bugun *${rec.date}* farzandingiz\n` +
      `👤 *${rec.studentName}*\n` +
      `📚 *${rec.courseName}* darsiga:\n` +
      `${statusText}\n\n` +
      `📞 Savol uchun: +998901234567`;

    for (const chat of targetChats) {
      try {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chat.id, text: message, parse_mode: "Markdown" }),
        });
        if ((await res.json()).ok) notified++;
      } catch (e: any) { console.error("[notify]", e.message); }
    }
  }

  return NextResponse.json({ notified, total: toNotify.length });
}
