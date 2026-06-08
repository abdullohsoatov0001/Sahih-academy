export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const gFile = path.join(process.cwd(), "data", "groups.json");
const pFile = path.join(process.cwd(), "data", "payments.json");
const aFile = path.join(process.cwd(), "data", "accounts.json");

const readJSON = (f: string) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return []; } };
const writeJSON = (f: string, d: any[]) => fs.writeFileSync(f, JSON.stringify(d, null, 2));

// POST /api/payments/generate  { month: "2026-06" }
// Creates a pending payment for every student in every active group
// for the given month — skips if record already exists.
export async function POST(req: NextRequest) {
  const { month } = await req.json();
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json({ error: "month majburiy (YYYY-MM)" }, { status: 400 });
  }

  const groups   = readJSON(gFile) as any[];
  const accounts = readJSON(aFile) as any[];
  const payments = readJSON(pFile) as any[];

  const accountMap = Object.fromEntries(accounts.map((a: any) => [a.login, a]));
  const today = new Date().toISOString().split("T")[0];

  let created = 0;
  let skipped = 0;

  for (const group of groups) {
    if (!group.isActive) continue;
    for (const login of (group.studentLogins as string[])) {
      const exists = payments.some(
        (p: any) => p.studentLogin === login && p.groupId === group.id && p.month === month
      );
      if (exists) { skipped++; continue; }

      const acc = accountMap[login];
      payments.push({
        id: `pay_${Date.now()}_${created}`,
        studentLogin: login,
        studentName: acc?.name || login,
        groupId: group.id,
        groupName: group.name,
        month,
        amount: group.priceMonthly || 0,
        status: "pending",
        paidAt: null,
        method: null,
        note: "",
        createdAt: today,
      });
      created++;
    }
  }

  writeJSON(pFile, payments);
  return NextResponse.json({ created, skipped, month });
}
