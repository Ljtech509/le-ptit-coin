import { prisma } from "./db";
import { effectiveAdmin, contactFrom } from "./settings-core";
import { safeEqual } from "./security";
import { verifyPassword } from "./users";

export const getAdminRow = () => prisma.adminSetting.findUnique({ where: { id: "main" } }).catch(() => null);
export async function getContact() { return contactFrom(await getAdminRow()); }
export async function adminEmail() { return effectiveAdmin(await getAdminRow()).email; }

// Vérifie l'e-mail et le mot de passe admin (base d'abord, Vercel en secours), en temps constant
export async function verifyAdmin(email, password) {
  const a = effectiveAdmin(await getAdminRow());
  const okEmail = safeEqual(String(email || "").trim().toLowerCase() || "-", a.email || "--");
  const pw = String(password || "");
  const okPw = a.passwordHash ? (pw.length > 0 && pw.length <= 200 && verifyPassword(pw, a.passwordHash)) : safeEqual(pw || "-", a.plainPassword || "--");
  return okEmail && okPw;
}
