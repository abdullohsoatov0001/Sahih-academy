export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "notifications-read.json");
const readIds  = (): string[] => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const writeIds = (ids: string[]) => fs.writeFileSync(FILE, JSON.stringify([...new Set(ids)], null, 2));

// POST { ids: string[] }  — mark specific ids as read
// POST { all: true }      — mark all as read (pass all ids)
export async function POST(req: NextRequest) {
  const body = await req.json();
  const existing = readIds();

  if (body.ids && Array.isArray(body.ids)) {
    writeIds([...existing, ...body.ids]);
  }
  return NextResponse.json({ ok: true });
}
