export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "homework.json");
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function GET(req: NextRequest) {
  const groupId      = req.nextUrl.searchParams.get("groupId");
  const teacherLogin = req.nextUrl.searchParams.get("teacher");
  let hw = read();
  if (groupId)      hw = hw.filter((h: any) => h.groupId === groupId);
  if (teacherLogin) hw = hw.filter((h: any) => h.teacherLogin === teacherLogin);
  return NextResponse.json(hw);
}

export async function POST(req: NextRequest) {
  const { groupId, teacherLogin, title, description, dueDate } = await req.json();
  if (!groupId || !teacherLogin || !title || !dueDate) {
    return NextResponse.json({ error: "Majburiy maydonlar to'ldirilmagan" }, { status: 400 });
  }
  const hw = read();
  const newHW = {
    id: Date.now().toString(),
    groupId, teacherLogin, title,
    description: description || "",
    dueDate,
    createdAt: new Date().toISOString().split("T")[0],
  };
  hw.push(newHW);
  write(hw);
  return NextResponse.json(newHW);
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  const hw = read().filter((h: any) => h.id !== id);
  write(hw);
  return NextResponse.json({ ok: true });
}
