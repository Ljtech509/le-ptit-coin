"use client";
import { useEffect, useState } from "react";
const LABELS = { hero: "Photo principale (accueil)", piscine: "Espace piscine", reunion: "Réunion / Conférence", anniversaire: "Anniversaire", autre: "Autre événement" };

// Réduit les photos du téléphone (1920 px, JPEG) avant l'envoi : plus rapide et sous la limite de 4 Mo.
async function shrink(file) {
  try {
    const img = await createImageBitmap(file);
    const k = Math.min(1, 1920 / Math.max(img.width, img.height));
    const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file;
  } catch { return file; }
}

export default function MediaAdmin() {
  const [data, setData] = useState(null), [msg, setMsg] = useState(""), [busy, setBusy] = useState("");
  async function load() {
    const r = await fetch("/api/admin/media");
    if (r.status === 401) { location.href = "/compte"; return; }
    const d = await r.json().catch(() => ({ configured: true, slots: [], gallery: [], error: "Réponse invalide du serveur." }));
    setData(d); if (d.error) setMsg(d.error);
  }
  useEffect(() => { load(); }, []);
  async function upload(slot, file) {
    if (!file) return;
    setBusy(slot); setMsg("");
    const fd = new FormData(); fd.append("file", await shrink(file)); fd.append("slot", slot);
    const r = await fetch("/api/admin/media", { method: "POST", body: fd });
    const d = await r.json().catch(() => ({}));
    setMsg(r.ok ? "Photo enregistrée. Le site est mis à jour." : d.error || "Erreur pendant l’envoi.");
    setBusy(""); if (r.ok) load();
  }
  async function remove(url) {
    if (!confirm("Supprimer cette photo de la galerie ?")) return;
    const r = await fetch("/api/admin/media", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
    const d = await r.json().catch(() => ({}));
    setMsg(r.ok ? "Photo supprimée." : d.error || "Erreur."); if (r.ok) load();
  }
  const pick = (slot) => (e) => upload(slot, e.target.files?.[0]);
  return (<main className="am media-admin">
    <a className="btn sm ghost" href="/admin">← Retour aux réservations</a>
    <h2>Gestion des photos</h2>
    <p className="small">JPG, PNG ou WebP. Les grandes photos sont réduites automatiquement. Les changements apparaissent sur le site en moins d’une minute.</p>
    {msg && <p role="status" className="notice">{msg}</p>}
    {data === null && <p>Chargement…</p>}
    {data && !data.configured && <div className="notice warn"><b>Stockage photos non configuré.</b> Dans Vercel : Storage → Create → Blob → connectez-le à ce projet, puis redéployez.</div>}
    {data?.configured && (<>
      <h3>Photos des sections</h3>
      <div className="media-grid">{data.slots.map((s) => (
        <article className="media-card" key={s.slot}><img src={s.url} alt={LABELS[s.slot]} />
          <div><strong>{LABELS[s.slot]}</strong>
            <label className="btn sm">{busy === s.slot ? "Envoi…" : "Remplacer"}<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={pick(s.slot)} disabled={!!busy} /></label></div></article>))}</div>
      <h3>Galerie ({data.gallery.length})</h3>
      <label className="btn">{busy === "gallery" ? "Envoi…" : "+ Ajouter une photo"}<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={pick("gallery")} disabled={!!busy} /></label>
      <div className="media-grid" style={{ marginTop: 16 }}>{data.gallery.map((g) => (
        <article className="media-card" key={g.id}><img src={g.url} alt="Photo de la galerie" />
          <div><button className="btn sm del" onClick={() => remove(g.url)}>Supprimer</button></div></article>))}</div>
    </>)}
  </main>);
}
