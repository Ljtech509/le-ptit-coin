export const WA = (process.env.NEXT_PUBLIC_WHATSAPP || "").replace(/\D/g, "");
export const TEL = (process.env.NEXT_PUBLIC_PHONE || process.env.NEXT_PUBLIC_WHATSAPP || "").replace(/[^\d+]/g, "");
export const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
export const ADDRESS = "Route Nationale #2, km 48, Fauché, Grand-Goâve";
