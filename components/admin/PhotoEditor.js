"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { sharpness } from "@/lib/photo-core";
// Recadrer et tourner une photo avant l'envoi. Sortie : JPEG jusqu'à 2560 px, qualité 0,9.
const RATIOS = { hero: [16, 9], piscine: [3, 2], reunion: [3, 2], anniversaire: [3, 2], autre: [3, 2], gallery: [4, 5] };

export default function PhotoEditor({ file, slot, onDone, onCancel }) {
  const [img, setImg] = useState(null), [rot, setRot] = useState(0), [zoom, setZoom] = useState(1), [pan, setPan] = useState({ x: 0, y: 0 }), [free, setFree] = useState(false);
  const box = useRef(null), drag = useRef(null);
  useEffect(() => { const u = URL.createObjectURL(file); const i = new Image(); i.onload = () => setImg(i); i.src = u; return () => URL.revokeObjectURL(u); }, [file]);
  if (!img) return null;
  const sw = rot % 180 ? img.naturalHeight : img.naturalWidth, sh = rot % 180 ? img.naturalWidth : img.naturalHeight;
  const [rw, rh] = free ? [sw, sh] : RATIOS[slot] || [3, 2];
  // Taille de la zone d'aperçu
  const W = Math.min(560, typeof window !== "undefined" ? window.innerWidth - 64 : 560), H = Math.round((W * rh) / rw);
  const base = Math.max(W / sw, H / sh), s = base * zoom; // échelle aperçu
  const clamp = (p) => ({ x: Math.min(0, Math.max(W - sw * s, p.x)), y: Math.min(0, Math.max(H - sh * s, p.y)) });
  const pos = clamp({ x: (W - sw * s) / 2 + pan.x, y: (H - sh * s) / 2 + pan.y });
  const down = (e) => { drag.current = { x: e.clientX, y: e.clientY, p: pan }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { if (drag.current) setPan({ x: drag.current.p.x + e.clientX - drag.current.x, y: drag.current.p.y + e.clientY - drag.current.y }); };
  const up = () => { drag.current = null; };
  function draw(ctx, scale, ox, oy) {
    ctx.save(); ctx.translate(ox + (sw * scale) / 2, oy + (sh * scale) / 2); ctx.rotate((rot * Math.PI) / 180);
    ctx.drawImage(img, (-img.naturalWidth * scale) / 2, (-img.naturalHeight * scale) / 2, img.naturalWidth * scale, img.naturalHeight * scale); ctx.restore();
  }
  async function save() {
    // Zone visible, en pixels de la photo d'origine
    const cw = W / s, ch = H / s, k = Math.min(1, 2560 / Math.max(cw, ch));
    const c = document.createElement("canvas"); c.width = Math.round(cw * k); c.height = Math.round(ch * k);
    const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high";
    draw(ctx, k, (pos.x / s) * k, (pos.y / s) * k);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
    onDone(new File([blob], "photo.jpg", { type: "image/jpeg" }), { width: c.width, height: c.height });
  }
  // Affiché au niveau de la page (la zone animée de la gestion décalerait une fenêtre fixe)
  return createPortal(<div className="pe" role="dialog" aria-modal="true" aria-label="Recadrer la photo">
    <div className="pe-card">
      <h2>Recadrer et tourner</h2>
      <p className="small">Faites glisser la photo pour la placer, réglez le zoom, puis enregistrez.</p>
      <div className="pe-box" ref={box} style={{ width: W, height: H }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <canvas width={W} height={H} ref={(c) => { if (c) { const x = c.getContext("2d"); x.clearRect(0, 0, W, H); draw(x, s, pos.x, pos.y); } }} />
      </div>
      <div className="pe-tools">
        <label className="pe-zoom">Zoom<input type="range" min="1" max="3" step="0.01" value={zoom} onChange={(e) => setZoom(+e.target.value)} /></label>
        <button type="button" className="btn sm ghost" onClick={() => { setRot((rot + 90) % 360); setPan({ x: 0, y: 0 }); }}>Tourner ⟳</button>
        <button type="button" className="btn sm ghost" onClick={() => { setFree(!free); setPan({ x: 0, y: 0 }); setZoom(1); }}>{free ? `Format ${RATIOS[slot].join(":")}` : "Format d’origine"}</button>
      </div>
      {(() => { const cw = W / s, ch = H / s, k = Math.min(1, 2560 / Math.max(cw, ch)), ow = Math.round(cw * k), oh = Math.round(ch * k);
        return <p className="small">Taille finale : {ow} × {oh} px{sharpness(slot, ow, oh) === "low" ? ". La photo risque d’être floue en grand : zoomez moins ou choisissez une photo plus grande." : "."}</p>; })()}
      <div className="pe-cta"><button type="button" className="btn ghost" onClick={onCancel}>Annuler</button><button type="button" className="btn" onClick={save}>Enregistrer</button></div>
    </div>
  </div>, document.body);
}
