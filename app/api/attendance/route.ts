export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "attendance.json");
const read = (): any[] => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const teacher = searchParams.get("teacher");
  const student = searchParams.get("student");
  let data = read();
  if (teacher) data = data.filter(r => r.teacherLogin === teacher);
  if (student) data = data.filter(r => r.studentLogin === student);
  return NextResponse.json(data);
}

// PATCH: mark as called / uncalled
export async function PATCH(req: NextRequest) {
  const { id, called } = await req.json();
  const data = read();
  const idx = data.findIndex(r => r.id === id);
  if (idx !== -1) { data[idx].called = called; write(data); }
  return NextResponse.json({ ok: true });
}
