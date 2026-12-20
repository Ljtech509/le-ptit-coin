export const TYPES = ["piscine", "reunion", "anniversaire", "autre"];
export const SERVICES = ["Accès piscine", "Sonorisation", "Repas / Menu", "Gâteau", "Tables et chaises", "Décoration", "Boissons", "Espace privé"];
export const PAY = ["cash", "moncash", "natcash"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const str = (v, n) => String(v ?? "").trim().slice(0, n);
const num = (v) => Math.floor(Number(v) || 0);

export const isHoneypot = (b) => Boolean(b && String(b.website || "").trim());

// today : "AAAA-MM-JJ" (date du jour en Haïti)
export function validateReservation(b, today) {
  if (!b || typeof b !== "object") return { ok: false, error: "Formulaire invalide." };
  const name = str(b.name, 120), whatsapp = str(b.whatsapp, 30), phone = str(b.phone, 30), email = str(b.email, 160).toLowerCase();
  const date = str(b.date, 10), arrive = str(b.arrive, 5), depart = str(b.depart, 5);
  const adults = num(b.adults), kids = num(b.kids);
  if (name.length < 2) return { ok: false, error: "Indiquez votre nom et prénom." };
  if (whatsapp.replace(/\D/g, "").length < 8) return { ok: false, error: "Indiquez un numéro WhatsApp valide." };
  if (email && !EMAIL.test(email)) return { ok: false, error: "Adresse e-mail invalide." };
  if (!DATE.test(date) || isNaN(Date.parse(date))) return { ok: false, error: "Choisissez une date valide." };
  if (date < today) return { ok: false, error: "La date choisie est déjà passée." };
  if (!TYPES.includes(b.type)) return { ok: false, error: "Choisissez un type d’événement." };
  if ((arrive && !TIME.test(arrive)) || (depart && !TIME.test(depart))) return { ok: false, error: "Heure invalide." };
  if (adults < 1 || adults > 500 || kids < 0 || kids > 500) return { ok: false, error: "Nombre de personnes invalide." };
  const payMode = b.payMode || "cash";
  if (!PAY.includes(payMode)) return { ok: false, error: "Mode d’acompte invalide." };
  const services = Array.isArray(b.services) ? [...new Set(b.services.filter((s) => SERVICES.includes(s)))] : [];
  return { ok: true, data: { name, whatsapp, phone: phone || null, email: email || null, date, type: b.type,
    arrive: arrive || null, depart: depart || null, adults, kids, services, notes: str(b.notes, 1000) || null, payMode } };
}

export function haitiToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Port-au-Prince" }).format(new Date());
}

export const STATUSES = ["pending", "verifying", "confirmed", "cancelled"];
export const STATUS_LABEL = { pending: "En attente", verifying: "En cours de vérification", confirmed: "Confirmée", cancelled: "Annulée" };
