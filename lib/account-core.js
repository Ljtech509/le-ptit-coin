const str = (v, n) => String(v ?? "").trim().slice(0, n);

export function validateProfile(b = {}) {
  const name = str(b.name, 80), whatsapp = str(b.whatsapp, 30);
  if (name.length < 2) return { ok: false, error: "Indiquez votre nom." };
  if (whatsapp && whatsapp.replace(/\D/g, "").length < 8) return { ok: false, error: "Numéro WhatsApp invalide (8 chiffres minimum)." };
  return { ok: true, data: { name, whatsapp: whatsapp || null } };
}
export function notifKind(title = "") {
  if (/confirm/i.test(title)) return "ok";
  if (/annul/i.test(title)) return "bad";
  if (/vérif|attente/i.test(title)) return "wait";
  return "info";
}
export function money(r) {
  const price = Math.max(0, +r.price || 0), deposit = Math.max(0, +r.deposit || 0);
  return { price, deposit, balance: Math.max(0, price - deposit) };
}
export function initials(name = "") {
  const w = String(name).trim().split(/\s+/).filter(Boolean);
  return w.length ? w.slice(0, 2).map((x) => x[0].toUpperCase()).join("") : "?";
}
