export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "accounts.json");
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const accounts = read();
  const filtered = accounts.filter((a: any) => a.id !== params.id);
  write(filtered);
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const accounts = read();
  const idx = accounts.findIndex((a: any) => a.id === params.id);
  if (idx === -1) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  accounts[idx] = { ...accounts[idx], ...body };
  write(accounts);
  return NextResponse.json({ ok: true });
}
