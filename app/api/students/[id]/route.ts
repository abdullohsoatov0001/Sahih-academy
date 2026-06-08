export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "students.json");
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const students = read();
  const idx = students.findIndex((s: any) => String(s.id) === params.id);
  if (idx === -1) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  students[idx] = { ...students[idx], ...body };
  write(students);
  return NextResponse.json(students[idx]);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const students = read();
  const filtered = students.filter((s: any) => String(s.id) !== params.id);
  write(filtered);
  return NextResponse.json({ ok: true });
}
