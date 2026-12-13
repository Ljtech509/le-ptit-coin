const DEFAULT = "https://le-ptit-coin.vercel.app";
export function siteUrl(v = process.env.NEXT_PUBLIC_SITE_URL) {
  const s = String(v || "").trim();
  for (const c of [s, "https://" + s]) { try { const u = new URL(c); if (/^https?:$/.test(u.protocol) && u.hostname.includes(".")) return u; } catch {} }
  return new URL(DEFAULT);
}
