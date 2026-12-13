import { safeEqual } from "./security.js";
const norm = (e) => String(e || "").trim().toLowerCase();
export function checkAdminCredentials(email, password, env = process.env) {
  const e = norm(env.ADMIN_EMAIL), p = env.ADMIN_PASSWORD || "";
  if (!e || !p) return false;
  const okEmail = safeEqual(norm(email) || "-", e), okPw = safeEqual(String(password || "") || "-", p);
  return okEmail && okPw;
}
export function tokenFromReq(req) {
  const h = req.headers.get("authorization") || "";
  return (h.startsWith("Bearer ") ? h.slice(7) : req.cookies.get("ptc")?.value) || "";
}
export const adminLimitKey = (ip, email) => `admin:${ip}:${norm(email)}`;
