import { NextResponse } from "next/server";
import { checkAdminCredentials, newAdminToken, setAdminCookie } from "@/lib/auth";
import { rateLimit, tooMany } from "@/lib/ratelimit";
import { clientIp } from "@/lib/security";
import { adminLimitKey } from "@/lib/admin-core";
// Connexion admin (utilisée aussi par la future app mobile : renvoie le jeton).
export async function POST(req) {
  const { email, password } = await req.json().catch(() => ({}));
  if (!(await rateLimit(adminLimitKey(clientIp(req), email), 5, 900e3))) return tooMany();
  if (!checkAdminCredentials(email, password)) {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: "Identifiants incorrects" }, { status: 401 });
  }
  const token = await newAdminToken();
  const res = NextResponse.json({ token });
  setAdminCookie(res, token);
  return res;
}
