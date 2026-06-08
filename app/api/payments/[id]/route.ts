export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "payments.json");
const read = (): any[] => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const payments = read();
  const idx = payments.findIndex((p) => p.id === params.id);
  if (idx === -1) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

  const updated = { ...payments[idx], ...body };

  // auto-set paidAt when marking as paid
  if (body.status === "paid" && !payments[idx].paidAt) {
    updated.paidAt = new Date().toISOString().split("T")[0];
  }
  // clear paidAt if reverting
  if (body.status && body.status !== "paid") {
    updated.paidAt = null;
  }

  payments[idx] = updated;
  write(payments);
  return NextResponse.json(updated);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const payments = read();
  const filtered = payments.filter((p) => p.id !== params.id);
  if (filtered.length === payments.length) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  write(filtered);
  return NextResponse.json({ ok: true });
}
