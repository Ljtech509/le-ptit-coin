import { NextResponse } from "next/server";
import { revokeAdmin } from "@/lib/auth";
export async function POST(req) {
  const res = NextResponse.json({ ok: true });
  await revokeAdmin(req, res);
  return res;
}
