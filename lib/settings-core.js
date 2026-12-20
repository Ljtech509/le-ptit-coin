const norm = (e) => String(e || "").trim().toLowerCase();
const digits = (s) => String(s || "").replace(/\D/g, "");

// Identifiants admin effectifs : la base est prioritaire, Vercel sert de secours.
export function effectiveAdmin(row, env = process.env) {
  const email = norm(row?.email) || norm(env.ADMIN_EMAIL);
  if (row?.passwordHash) return { email, passwordHash: row.passwordHash, plainPassword: null };
  return { email, passwordHash: null, plainPassword: env.ADMIN_PASSWORD || null };
}
export function validateContact(b = {}) {
  const whatsapp = digits(b.whatsapp), phone = digits(b.phone);
  if (whatsapp && (whatsapp.length < 8 || whatsapp.length > 15)) return { ok: false, error: "Numéro WhatsApp invalide : indiquez l’indicatif, par exemple 509 3700 0000." };
  if (phone && (phone.length < 8 || phone.length > 15)) return { ok: false, error: "Numéro de téléphone invalide." };
  return { ok: true, data: { whatsapp, phone } };
}
// Numéros affichés sur le site
export function contactFrom(row, env = process.env) {
  if (row && (row.whatsapp != null || row.phone != null)) {
    const wa = digits(row.whatsapp), tel = digits(row.phone) || wa;
    return { wa, tel };
  }
  const wa = digits(env.NEXT_PUBLIC_WHATSAPP);
  return { wa, tel: digits(env.NEXT_PUBLIC_PHONE) || wa };
}
