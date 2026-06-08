export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "payments.json");
const read = (): any[] => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const studentLogin = searchParams.get("studentLogin");
  const month        = searchParams.get("month");
  const status       = searchParams.get("status");

  let payments = read();
  if (studentLogin) payments = payments.filter((p) => p.studentLogin === studentLogin);
  if (month)        payments = payments.filter((p) => p.month === month);
  if (status)       payments = payments.filter((p) => p.status === status);

  // stats
  if (searchParams.get("stats") === "1") {
    const all = read();
    return NextResponse.json({
      total:   all.reduce((s: number, p: any) => s + (p.amount || 0), 0),
      paid:    all.filter((p: any) => p.status === "paid").reduce((s: number, p: any) => s + p.amount, 0),
      pending: all.filter((p: any) => p.status === "pending").length,
      overdue: all.filter((p: any) => p.status === "overdue").length,
      count:   all.length,
    });
  }

  return NextResponse.json(payments.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { studentLogin, studentName, groupId, groupName, month, amount, method, note } = body;
  if (!studentLogin || !month || !amount) {
    return NextResponse.json({ error: "studentLogin, month va amount majburiy" }, { status: 400 });
  }
  const payments = read();
  const newPayment = {
    id: `pay_${Date.now()}`,
    studentLogin, studentName: studentName || studentLogin,
    groupId: groupId || "", groupName: groupName || "",
    month, amount: Number(amount),
    status: "pending",
    paidAt: null, method: method || null, note: note || "",
    createdAt: new Date().toISOString().split("T")[0],
  };
  payments.push(newPayment);
  write(payments);
  return NextResponse.json(newPayment, { status: 201 });
}
