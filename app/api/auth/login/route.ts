export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const REDIRECTS: Record<string, string> = {
  admin: "/admin", manager: "/admin/crm", teacher: "/teacher", parent: "/parent", student: "/student",
};

export async function POST(req: NextRequest) {
  const { login, password } = await req.json();
  const FILE = path.join(process.cwd(), "data", "accounts.json");
  let accounts: any[] = [];
  try { accounts = JSON.parse(fs.readFileSync(FILE, "utf8")); } catch {}

  const acc = accounts.find((a) => a.login === login && a.password === password);
  if (!acc) {
    return NextResponse.json({ error: "Login yoki parol noto'g'ri" }, { status: 401 });
  }
  // For parent: find the linked student's name
  let studentName = acc.name;
  if (acc.role === "parent" && acc.studentId) {
    const student = accounts.find((a: any) => a.role === "student" && a.studentId === acc.studentId);
    if (student) studentName = student.name;
  }

  const res = NextResponse.json({
    name: acc.name, login: acc.login, role: acc.role,
    studentId: acc.studentId || null,
    studentName: (acc.role === "parent" || acc.role === "student") ? studentName : null,
    redirect: REDIRECTS[acc.role] || "/admin",
  });
  res.cookies.set("sahih_login", acc.login, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    sameSite: "lax",
  });
  return res;
}
