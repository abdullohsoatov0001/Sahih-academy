export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "leads.json");
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const write = (d: any[]) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

export async function GET() {
  const leads = read().sort((a: any, b: any) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  return NextResponse.json(leads);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const leads = read();
    const newLead = {
      id: crypto.randomUUID(),
      full_name: body.full_name || "",
      phone: body.phone || "",
      email: body.email || null,
      course_interest: body.course_interest || null,
      message: body.message || null,
      trial_requested: body.trial_requested || false,
      status: "new",
      notes: body.notes || null,
      source: body.source || "website",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    leads.unshift(newLead);
    write(leads);
    return NextResponse.json({ success: true, id: newLead.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
