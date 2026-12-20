"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
// Bande de photos qui défile en continu (pause au survol / toucher), agrandissement plein écran.
export default function GalleryLoop({ images }) {
  const [i, setI] = useState(-1);
  const n = images.length;
  const move = useCallback((d) => setI((v) => (v + d + n) % n), [n]);
  useEffect(() => {
    if (i < 0) return;
    const k = (e) => { if (e.key === "Escape") setI(-1); if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); };
    addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [i, move]);
  if (!n) return <p className="small">Les photos arrivent bientôt.</p>;
  const loop = n >= 3;
  const item = (src, k, clone) => (
    <button key={k} className="gl-item" onClick={() => setI(k % n)} aria-label={`Agrandir la photo ${(k % n) + 1}`} tabIndex={clone ? -1 : 0} aria-hidden={clone || undefined}>
      <Image src={src} alt="" width={480} height={600} sizes="(max-width: 760px) 60vw, 280px" quality={80} /></button>);
  return (<>
    <div className={loop ? "gl loop" : "gl"} style={{ "--dur": `${n * 5}s` }}>
      <div className="gl-track">{images.map((s, k) => item(s, k))}{loop && images.map((s, k) => item(s, k + n, true))}</div>
    </div>
    {i >= 0 && (<div className="lb" role="dialog" aria-modal="true" aria-label="Photo agrandie" onClick={() => setI(-1)}>
      <img key={images[i]} src={images[i]} alt={`Photo ${i + 1} sur ${n}`} className="lb-img" onClick={(e) => e.stopPropagation()} />
      <button className="lb-x" onClick={() => setI(-1)} aria-label="Fermer">×</button>
      {n > 1 && (<><button className="lb-nav prev" onClick={(e) => { e.stopPropagation(); move(-1); }} aria-label="Photo précédente">‹</button>
        <button className="lb-nav next" onClick={(e) => { e.stopPropagation(); move(1); }} aria-label="Photo suivante">›</button></>)}
      <p className="lb-count">{i + 1} / {n}</p></div>)}
  </>);
}
