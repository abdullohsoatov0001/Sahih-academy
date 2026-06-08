export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import http from "http";

const GRADES_FILE   = path.join(process.cwd(), "data", "grades.json");
const ACCOUNTS_FILE = path.join(process.cwd(), "data", "accounts.json");
const CHATS_FILE    = path.join(process.cwd(), "bot", "chats.json");

const readJSON = (f: string) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return []; } };
const writeJSON = (f: string, d: any) => fs.writeFileSync(f, JSON.stringify(d, null, 2));

const TYPE_LABEL: Record<string, string> = {
  test: "Test", quiz: "Quiz", homework: "Uy vazifasi", exam: "Imtihon",
};

function notifyTelegram(chatId: number, message: string) {
  const body = JSON.stringify({ chatId, message });
  const req = http.request({ host: "127.0.0.1", port: 3001, path: "/notify", method: "POST",
    headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) }
  });
  req.write(body);
  req.end();
}

export async function GET(req: NextRequest) {
  const groupId      = req.nextUrl.searchParams.get("groupId");
  const studentLogin = req.nextUrl.searchParams.get("studentLogin");
  const teacherLogin = req.nextUrl.searchParams.get("teacherLogin");
  const grades = readJSON(GRADES_FILE);
  let result = grades;
  if (groupId)      result = result.filter((g: any) => g.groupId === groupId);
  if (studentLogin) result = result.filter((g: any) => g.studentLogin === studentLogin);
  if (teacherLogin) result = result.filter((g: any) => g.teacherLogin === teacherLogin);
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const { groupId, studentLogin, teacherLogin, type, score, maxScore, comment } = await req.json();
  if (!groupId || !studentLogin || !type || score == null || !maxScore) {
    return NextResponse.json({ error: "Barcha maydonlar majburiy" }, { status: 400 });
  }

  const grade = {
    id: Date.now().toString(),
    groupId, studentLogin, teacherLogin,
    type, score: Number(score), maxScore: Number(maxScore),
    comment: comment || "",
    date: new Date().toISOString().split("T")[0],
  };

  const grades = readJSON(GRADES_FILE);
  grades.push(grade);
  writeJSON(GRADES_FILE, grades);

  // ─── Telegram notification to parent ───────────────────────────────────────
  try {
    const accounts = readJSON(ACCOUNTS_FILE);
    const studentAcc = accounts.find((a: any) => a.login === studentLogin);
    if (studentAcc?.studentId) {
      const parentAcc = accounts.find((a: any) => a.role === "parent" && a.studentId === studentAcc.studentId);
      if (parentAcc) {
        const chats = readJSON(CHATS_FILE);
        const chat = chats.find((c: any) => c.login === parentAcc.login);
        if (chat?.id) {
          const pct = Math.round((score / maxScore) * 100);
          const emoji = pct >= 85 ? "🟢" : pct >= 70 ? "🟡" : "🔴";
          const msg =
            `${emoji} *Yangi baho!*\n\n` +
            `👤 O'quvchi: *${studentAcc.name}*\n` +
            `📝 Tur: ${TYPE_LABEL[type] || type}\n` +
            `🏆 Ball: *${score}/${maxScore}* (${pct}%)\n` +
            (comment ? `💬 Izoh: ${comment}\n` : "") +
            `📅 Sana: ${grade.date}`;
          notifyTelegram(chat.id, msg);
        }
      }
    }
  } catch {}

  return NextResponse.json(grade);
}
