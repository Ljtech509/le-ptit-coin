"use client";
import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { sharpness } from "@/lib/photo-core";
import PhotoEditor from "./PhotoEditor";

const J = { "Content-Type": "application/json" };
const GROUPS = [
  ["hero", "Accueil : photos d’arrière-plan", "Elles défilent en fondu derrière « Le P’tit Coin ». Idéal : photos larges, au moins 1600 px de large."],
  ["piscine", "Espace piscine", "Photos qui défilent dans la carte de l’espace."],
  ["reunion", "Réunion / Conférence", "Photos qui défilent dans la carte de l’espace."],
  ["anniversaire", "Anniversaire", "Photos qui défilent dans la carte de l’espace."],
  ["autre", "Autre événement", "Photos qui défilent dans la carte de l’espace."],
  ["gallery", "Galerie « En images »", "Toutes ces photos passent en boucle sur le site."],
];
const BADGE = { ok: ["ok", "Nette"], low: ["low", "Risque d’être floue"], unknown: ["unk", "Taille inconnue"] };

// Prépare la photo : garde l'original s'il est déjà raisonnable, sinon réduit à 2560 px (qualité 0,9)
async function prepare(file) {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
  if (!img) return { file, width: null, height: null };
  const big = Math.max(img.width, img.height);
  if (big <= 2560 && file.size <= 3 * 1024 * 1024 && /jpe?g|webp/.test(file.type)) return { file, width: img.width, height: img.height };
  const k = Math.min(1, 2560 / big), c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
  return { file: blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file, width: c.width, height: c.height };
}
async function send(slot, prepared) {
  const ext = prepared.file.type === "image/png" ? "png" : prepared.file.type === "image/webp" ? "webp" : "jpg";
  return upload(`${slot}/photo.${ext}`, prepared.file, { access: "public", handleUploadUrl: "/api/admin/media/upload", contentType: prepared.file.type });
}

export default function MediaManager() {
  const [data, setData] = useState(null), [msg, setMsg] = useState(""), [busy, setBusy] = useState(null), [edit, setEdit] = useState(null);
  const pick = useRef(null);
  async function load() {
    const r = await fetch("/api/admin/media").catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) { setMsg(d.error || "Photos indisponibles."); setData({ configured: false, slots: {} }); return; }
    setData(d);
  }
  useEffect(() => { load(); }, []);
  const api = (method, body) => fetch("/api/admin/media", { method, headers: J, body: JSON.stringify(body) }).then(async (r) => ({ ok: r.ok, d: await r.json().catch(() => ({})) })).catch(() => ({ ok: false, d: {} }));

  // Plusieurs photos, 3 envois à la fois, directement vers le stockage
  async function addMany(slot, files) {
    if (!files.length) return;
    setMsg(""); let done = 0, fail = 0, small = 0; setBusy({ slot, done: 0, total: files.length });
    const queue = [...files]; let chain = Promise.resolve();
    const register = (body) => (chain = chain.then(() => api("POST", body)));
    const worker = async () => {
      while (queue.length) {
        const f = queue.shift();
        try {
          const p = await prepare(f);
          if (sharpness(slot, p.width, p.height) === "low") small++;
          const b = await send(slot, p);
          const r = await register({ slot, url: b.url, width: p.width, height: p.height });
          if (!r.ok) throw new Error(r.d.error);
        } catch (e) { fail++; console.error(e); }
        done++; setBusy({ slot, done, total: files.length });
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    await api("POST", { refresh: true });
    setBusy(null); load();
    setMsg(`${done - fail} photo${done - fail > 1 ? "s" : ""} ajoutée${done - fail > 1 ? "s" : ""}.` + (fail ? ` ${fail} envoi${fail > 1 ? "s ont" : " a"} échoué : réessayez.` : "") + (small ? ` ${small} photo${small > 1 ? "s sont trop petites et risquent" : " est trop petite et risque"} d’être floue${small > 1 ? "s" : ""}.` : ""));
  }
  // Remplacer ou recadrer : passe par l'éditeur, puis remplace en gardant la place
  function startEdit(slot, row, file) { setEdit({ slot, row, file }); }
  async function finishEdit(file, size) {
    const { slot, row } = edit; setEdit(null);
    setBusy({ slot, done: 0, total: 1 });
    try {
      const b = await send(slot, { file });
      const r = row ? await api("PATCH", { id: row.id, url: b.url, ...size }) : await api("POST", { slot, url: b.url, ...size });
      if (!r.ok) throw new Error(r.d.error);
      if (!row) await api("POST", { refresh: true });
      setMsg(row ? "Photo modifiée." : "Photo ajoutée.");
    } catch (e) { setMsg(e.message || "Envoi impossible."); }
    setBusy(null); load();
  }
  async function cropExisting(slot, row) {
    const res = await fetch(row.url).catch(() => null);
    if (!res?.ok) return setMsg("Impossible d’ouvrir cette photo.");
    startEdit(slot, row, new File([await res.blob()], "photo.jpg", { type: "image/jpeg" }));
  }
  async function act(method, body, okText) {
    const r = await api(method, body);
    setMsg(r.ok ? okText || "" : r.d.error || "Action impossible."); if (r.ok) load();
  }
  if (!data) return <p>Chargement…</p>;
  return (<div className="mm">
    {msg && <p className="notice" role="status">{msg}</p>}
    {!data.configured && <div className="notice warn"><b>Stockage photos non configuré.</b> Dans Vercel : Storage → Create → Blob (accès Public, avec la case « read-write token » cochée) → connectez-le au projet, puis redéployez. En local, copiez BLOB_READ_WRITE_TOKEN dans le fichier .env.</div>}
    <input ref={pick} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const f = e.target.files?.[0]; const t = pick.current.dataset; e.target.value = ""; if (f) startEdit(t.slot, t.id ? data.slots[t.slot].find((r) => r.id === t.id) : null, f); }} />
    {GROUPS.map(([slot, title, help]) => {
      const rows = data.slots?.[slot] || [], b = busy?.slot === slot ? busy : null;
      return (<section key={slot} className="panel mm-g">
        <div className="mm-h"><div><h2>{title}</h2><p className="small">{help}</p></div>
          {data.configured && <div className="mm-add">
            <label className={"btn sm" + (busy ? " dim" : "")}>{b ? `Envoi ${b.done}/${b.total}…` : "Ajouter des photos"}
              <input hidden type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={!!busy} onChange={(e) => { const fs = [...e.target.files]; e.target.value = ""; addMany(slot, fs); }} /></label>
            <button className="btn sm ghost" disabled={!!busy} onClick={() => { pick.current.dataset.slot = slot; pick.current.dataset.id = ""; pick.current.click(); }}>Ajouter en recadrant</button>
          </div>}</div>
        {b && <div className="mm-bar" aria-hidden="true"><i style={{ width: `${(b.done / b.total) * 100}%` }} /></div>}
        {!rows.length ? <p className="small mm-none">Aucune photo ajoutée : le site utilise la photo d’origine.</p> : (
          <ol className="mm-grid">{rows.map((r, i) => {
            const q = BADGE[sharpness(slot, r.width, r.height)];
            return (<li key={r.id}>
              <img src={r.url} alt={`${title}, photo ${i + 1}`} loading="lazy" />
              <span className="mm-n">{i + 1}</span>
              <span className={"mm-q " + q[0]}>{q[1]}{r.width ? `, ${r.width}×${r.height}` : ""}</span>
              <div className="mm-a">
                <button onClick={() => act("PATCH", { id: r.id, dir: -1 })} disabled={i === 0 || !!busy} aria-label="Monter">↑</button>
                <button onClick={() => act("PATCH", { id: r.id, dir: 1 })} disabled={i === rows.length - 1 || !!busy} aria-label="Descendre">↓</button>
                <button onClick={() => cropExisting(slot, r)} disabled={!!busy}>Recadrer</button>
                <button onClick={() => { pick.current.dataset.slot = slot; pick.current.dataset.id = r.id; pick.current.click(); }} disabled={!!busy}>Remplacer</button>
                <button className="x" onClick={() => act("DELETE", { id: r.id }, "Photo supprimée.")} disabled={!!busy} aria-label="Supprimer">Supprimer</button></div>
            </li>);
          })}</ol>)}
      </section>);
    })}
    {edit && <PhotoEditor file={edit.file} slot={edit.slot} onCancel={() => setEdit(null)} onDone={finishEdit} />}
  </div>);
}
