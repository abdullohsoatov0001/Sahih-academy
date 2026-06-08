export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "accounts.json");
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function GET() {
  return NextResponse.json(read());
}

export async function POST(req: NextRequest) {
  const { name, login, password, role, studentId, phone } = await req.json();
  if (!name || !login || !password || !role) {
    return NextResponse.json({ error: "Barcha maydonlarni to'ldiring" }, { status: 400 });
  }
  const accounts = read();
  if (accounts.find((a: any) => a.login === login)) {
    return NextResponse.json({ error: "Bu login allaqachon mavjud" }, { status: 400 });
  }
  const newAcc: any = {
    id: Date.now().toString(),
    login, password, role, name,
    studentId: studentId || null,
    createdAt: new Date().toISOString().split("T")[0],
  };
  if (phone) newAcc.phone = phone;
  accounts.push(newAcc);
  write(accounts);
  return NextResponse.json({ ...newAcc, password: "••••••" });
}
