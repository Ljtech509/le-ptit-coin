"use client";
import { useCallback, useEffect, useState } from "react";
export default function Gallery({ images }) {
  const [i, setI] = useState(-1);
  const close = () => setI(-1);
  const move = useCallback((d) => setI((v) => (v + d + images.length) % images.length), [images.length]);
  useEffect(() => {
    if (i < 0) return;
    const k = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); };
    addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [i, move]);
  if (!images.length) return <p className="small">Les photos arrivent bientôt.</p>;
  return (<>
    <div className="gal">{images.map((src, n) => (
      <button key={src} className="gal-item" onClick={() => setI(n)} aria-label={`Agrandir la photo ${n + 1}`}>
        <img src={src} alt="" loading="lazy" decoding="async" /></button>))}</div>
    {i >= 0 && (<div className="lb" role="dialog" aria-modal="true" aria-label="Photo agrandie" onClick={close}>
      <img src={images[i]} alt={`Photo ${i + 1} sur ${images.length}`} onClick={(e) => e.stopPropagation()} />
      <button className="lb-x" onClick={close} aria-label="Fermer">×</button>
      {images.length > 1 && (<>
        <button className="lb-nav prev" onClick={(e) => { e.stopPropagation(); move(-1); }} aria-label="Photo précédente">‹</button>
        <button className="lb-nav next" onClick={(e) => { e.stopPropagation(); move(1); }} aria-label="Photo suivante">›</button></>)}
      <p className="lb-count">{i + 1} / {images.length}</p>
    </div>)}
  </>);
}
