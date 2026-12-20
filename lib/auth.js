import crypto from "crypto";
import { prisma } from "./db";
import { tokenFromReq } from "./admin-core";
export { verifyAdmin } from "./settings";

const DAYS = 30, hash = (t) => crypto.createHash("sha256").update(t).digest("hex");
const COOKIE = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAYS * 86400 };

// Session admin enregistrée en base : la déconnexion la supprime vraiment.
export async function newAdminToken() {
  const token = crypto.randomBytes(32).toString("hex");
  await prisma.adminSession.create({ data: { tokenHash: hash(token), expiresAt: new Date(Date.now() + DAYS * 864e5) } });
  return token;
}
export const setAdminCookie = (res, token) => res.cookies.set("ptc", token, COOKIE);
export async function createAdminSession(res) { const t = await newAdminToken(); setAdminCookie(res, t); return t; }
export async function isAdmin(req) {
  const t = tokenFromReq(req);
  if (!t || t.length > 200) return false;
  const s = await prisma.adminSession.findUnique({ where: { tokenHash: hash(t) } }).catch(() => null);
  return Boolean(s && s.expiresAt > new Date());
}
// Supprime toutes les sessions admin sauf celle de cet appareil
export async function revokeOtherAdmins(req) {
  const t = tokenFromReq(req);
  await prisma.adminSession.deleteMany({ where: t ? { tokenHash: { not: hash(t) } } : {} });
}
export async function revokeAdmin(req, res) {
  const t = tokenFromReq(req);
  if (t) await prisma.adminSession.deleteMany({ where: { tokenHash: hash(t) } }).catch(() => {});
  await prisma.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } }).catch(() => {});
  res.cookies.set("ptc", "", { path: "/", maxAge: 0 });
}
