"use client";
import { useEffect, useState } from "react";
const J = { "Content-Type": "application/json" };
async function call(body) {
  const r = await fetch("/api/admin/settings", { method: "PATCH", headers: J, body: JSON.stringify(body) }).catch(() => null);
  const d = r ? await r.json().catch(() => ({})) : {};
  return { ok: !!r?.ok, d, error: d.error || (r ? "Une erreur est survenue." : "Connexion impossible.") };
}
function Note({ m }) { return m ? <p className={m.ok ? "ok" : "err"} role="status">{m.text}</p> : null; }

export default function AdminSettings() {
  const [s, setS] = useState(null), [msg, setMsg] = useState({});
  const [contact, setContact] = useState({ whatsapp: "", phone: "" });
  const [mail, setMail] = useState({ email: "", current: "" }), [pw, setPw] = useState({ current: "", next: "", again: "" });
  const say = (k, ok, text) => setMsg((m) => ({ ...m, [k]: { ok, text } }));
  async function load() {
    const r = await fetch("/api/admin/settings").catch(() => null);
    if (!r?.ok) return say("load", false, "Réglages indisponibles.");
    const d = await r.json(); setS(d); setContact({ whatsapp: d.whatsapp || "", phone: d.phone || "" }); setMail({ email: d.email || "", current: "" });
  }
  useEffect(() => { load(); }, []);
  if (!s) return msg.load ? <Note m={msg.load} /> : <p>Chargement…</p>;
  const warn = [!s.secretOk && "SESSION_SECRET manque ou fait moins de 32 caractères : les clients ne peuvent ni créer de compte ni se connecter.",
    !s.pushOk && "VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY manquent : les notifications sur téléphone sont désactivées.",
    !s.blobOk && "BLOB_READ_WRITE_TOKEN manque : impossible d’ajouter des photos."].filter(Boolean);
  return (<div className="set-grid">
    {warn.length > 0 && <div className="notice warn" style={{ gridColumn: "1/-1", margin: 0 }}><b>Réglages Vercel à compléter :</b><ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>{warn.map((w) => <li key={w}>{w}</li>)}</ul><p className="small" style={{ margin: "6px 0 0" }}>Vercel → Settings → Environment Variables, puis Redeploy.</p></div>}
    <form className="panel" onSubmit={async (e) => { e.preventDefault(); const r = await call({ action: "contact", ...contact }); say("c", r.ok, r.ok ? "Numéros enregistrés : le site est mis à jour." : r.error); if (r.ok) setContact({ whatsapp: r.d.whatsapp, phone: r.d.phone }); }}>
      <h2>Numéros affichés sur le site</h2>
      <p className="small">Les boutons WhatsApp et Appeler du site utilisent ces numéros. Laissez vide pour masquer le bouton.</p>
      <label>WhatsApp (avec l’indicatif)<input inputMode="tel" placeholder="509 3700 0000" value={contact.whatsapp} onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })} /></label>
      <label>Téléphone (facultatif)<input inputMode="tel" placeholder="Sinon le numéro WhatsApp" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></label>
      <button className="btn">Enregistrer les numéros</button><Note m={msg.c} />
    </form>
    <form className="panel" onSubmit={async (e) => { e.preventDefault(); const r = await call({ action: "email", ...mail }); say("e", r.ok, r.ok ? "E-mail changé. Utilisez-le à la prochaine connexion." : r.error); if (r.ok) setMail({ email: r.d.email, current: "" }); }}>
      <h2>E-mail de connexion</h2>
      <p className="small">C’est l’e-mail à taper dans « Mot de passe oublié » pour entrer dans la gestion.</p>
      <label>Nouvel e-mail<input type="email" required value={mail.email} onChange={(e) => setMail({ ...mail, email: e.target.value })} autoComplete="email" /></label>
      <label>Mot de passe actuel<input type="password" required value={mail.current} onChange={(e) => setMail({ ...mail, current: e.target.value })} autoComplete="current-password" /></label>
      <button className="btn dark">Changer l’e-mail</button><Note m={msg.e} />
    </form>
    <form className="panel" onSubmit={async (e) => {
      e.preventDefault();
      if (pw.next !== pw.again) return say("p", false, "Les deux nouveaux mots de passe ne sont pas identiques.");
      const r = await call({ action: "password", current: pw.current, next: pw.next });
      say("p", r.ok, r.ok ? "Mot de passe changé. Les autres appareils ont été déconnectés." : r.error); if (r.ok) setPw({ current: "", next: "", again: "" }); }}>
      <h2>Mot de passe</h2>
      <label>Mot de passe actuel<input type="password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" /></label>
      <label>Nouveau mot de passe<input type="password" required minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" /></label>
      <label>Confirmer le nouveau mot de passe<input type="password" required minLength={8} value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} autoComplete="new-password" /></label>
      <p className="small">8 caractères minimum. Notez-le dans un endroit sûr.</p>
      <button className="btn dark">Changer le mot de passe</button><Note m={msg.p} />
    </form>
    <div className="panel">
      <h2>Sécurité</h2>
      <p className="small">Vous avez prêté votre téléphone ou oublié de vous déconnecter ailleurs ? Fermez la gestion sur tous les autres appareils.</p>
      <button className="btn ghost" onClick={async () => { const r = await call({ action: "logoutOthers" }); say("o", r.ok, r.ok ? "Les autres appareils sont déconnectés." : r.error); }}>Déconnecter les autres appareils</button>
      <Note m={msg.o} />
      {!s.passwordInBase && <p className="small" style={{ marginTop: 14 }}>Le mot de passe actuel est encore celui réglé dans Vercel. Dès que vous le changez ici, c’est celui-ci qui compte.</p>}
    </div>
  </div>);
}
