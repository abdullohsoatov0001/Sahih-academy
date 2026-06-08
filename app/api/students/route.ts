export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "students.json");
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function GET() {
  return NextResponse.json(read());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.full_name || !body.phone) {
    return NextResponse.json({ error: "Ism va telefon kerak" }, { status: 400 });
  }
  const students = read();
  const maxId = students.reduce((max: number, s: any) => Math.max(max, Number(s.id) || 0), 0);
  const newStudent = {
    id: maxId + 1,
    full_name: body.full_name,
    phone: body.phone,
    email: null,
    parent_name: body.parent_name || null,
    parent_phone: body.parent_phone || null,
    address: body.address || null,
    status: "active",
    courses: [],
    created_at: new Date().toISOString().split("T")[0],
  };
  students.unshift(newStudent);
  write(students);
  return NextResponse.json(newStudent, { status: 201 });
}
