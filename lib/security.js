import crypto from "crypto";

// Clé secrète des sessions : obligatoire en production (32 caractères minimum).
export function getSecret() {
  const s = process.env.SESSION_SECRET || "";
  if (s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET manquant ou trop court (32 caractères minimum).");
  return s || "dev-only-secret-not-for-production";
}

export function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const ha = crypto.createHash("sha256").update(a).digest(), hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb) && a.length === b.length;
}

export const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function clientIp(req) {
  const xf = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "";
  return xf.split(",")[0].trim() || "unknown";
}
