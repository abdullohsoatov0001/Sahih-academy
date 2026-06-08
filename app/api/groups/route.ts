export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "groups.json");
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function GET(req: NextRequest) {
  const teacher = req.nextUrl.searchParams.get("teacher");
  const groups = read();
  if (teacher) return NextResponse.json(groups.filter((g: any) => g.teacherLogin === teacher));
  return NextResponse.json(groups);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, subject, teacherLogin, schedule, room, maxStudents } = body;
  if (!name || !teacherLogin) {
    return NextResponse.json({ error: "Ism va o'qituvchi majburiy" }, { status: 400 });
  }
  const groups = read();
  const newGroup = {
    id: `g${Date.now()}`,
    name, subject: subject || "other", teacherLogin,
    schedule: schedule || "", room: room || "",
    studentLogins: [],
    maxStudents: Number(maxStudents) || 15,
    priceMonthly: Number(body.priceMonthly) || 0,
    isActive: true,
    createdAt: new Date().toISOString().split("T")[0],
  };
  groups.push(newGroup);
  write(groups);
  return NextResponse.json(newGroup);
}
