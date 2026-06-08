export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "groups.json");
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const groups = read();
  const group = groups.find((g: any) => g.id === params.id);
  if (!group) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  return NextResponse.json(group);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const groups = read();
  const idx = groups.findIndex((g: any) => g.id === params.id);
  if (idx === -1) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  groups[idx] = { ...groups[idx], ...body };
  write(groups);
  return NextResponse.json(groups[idx]);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const groups = read();
  const filtered = groups.filter((g: any) => g.id !== params.id);
  write(filtered);
  return NextResponse.json({ ok: true });
}
