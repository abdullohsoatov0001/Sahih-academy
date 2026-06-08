export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "fs";
import path from "path";

export async function GET(req: NextRequest) {
  const cookieStore = cookies();
  const loginCookie = cookieStore.get("sahih_login");
  if (!loginCookie) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const FILE = path.join(process.cwd(), "data", "accounts.json");
  let accounts: any[] = [];
  try { accounts = JSON.parse(fs.readFileSync(FILE, "utf8")); } catch {}

  const acc = accounts.find((a) => a.login === loginCookie.value);
  if (!acc) return NextResponse.json({ error: "User not found" }, { status: 401 });

  let studentName = acc.name;
  if (acc.role === "parent" && acc.studentId) {
    const student = accounts.find((a: any) => a.role === "student" && a.studentId === acc.studentId);
    if (student) studentName = student.name;
  }

  return NextResponse.json({
    name: acc.name,
    login: acc.login,
    role: acc.role,
    studentId: acc.studentId || null,
    studentName: (acc.role === "parent" || acc.role === "student") ? studentName : null,
  });
}
