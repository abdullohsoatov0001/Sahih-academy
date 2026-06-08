export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "leads.json");
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const leads = read();
  const idx = leads.findIndex((l: any) => l.id === params.id);
  if (idx === -1) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  leads[idx] = { ...leads[idx], ...body, updated_at: new Date().toISOString() };
  write(leads);
  return NextResponse.json(leads[idx]);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const leads = read();
  const filtered = leads.filter((l: any) => l.id !== params.id);
  write(filtered);
  return NextResponse.json({ ok: true });
}
