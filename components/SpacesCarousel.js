"use client";
import { useEffect, useRef } from "react";
import Slides from "./Slides";
import { initCarousel } from "@/lib/carousel";

export default function SpacesCarousel({ spaces }) {
  const ref = useRef(null);
  useEffect(() => initCarousel(ref.current, { interval: 7000 }), []);
  // « Demander un devis » : choisit le type dans le formulaire sans recharger la page
  const pick = (e) => {
    const a = e.target.closest("[data-type]"); if (!a) return;
    e.preventDefault();
    dispatchEvent(new CustomEvent("ptc:type", { detail: a.dataset.type }));
    document.getElementById("reserver")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <div className="car" ref={ref} onClick={pick} aria-roledescription="carrousel" aria-label="Nos espaces">
      <div className="car-track" data-track tabIndex={0}>
        {spaces.map((s, i) => (
          <article key={s.id} className="car-slide" aria-roledescription="diapositive" aria-label={`${i + 1} sur ${spaces.length} : ${s.title}`}>
            <Slides images={s.images} seconds={4} className="car-bg" sizes="(max-width: 1200px) 100vw, 1160px" />
            <div className="car-text">
              <h3>{s.title}</h3><span className="rule" /><p>{s.text}</p>
              <a className="btn" href={`?type=${s.id}#reserver`} data-type={s.id}>Demander un devis</a>
            </div>
          </article>))}
      </div>
      <div className="car-nav">
        <button data-prev aria-label="Espace précédent">‹</button>
        <div className="car-dots">{spaces.map((s, i) => <button key={s.id} data-dot={i} aria-label={s.title} aria-current={i === 0 ? "true" : "false"} />)}</div>
        <button data-next aria-label="Espace suivant">›</button>
      </div>
    </div>
  );
}
