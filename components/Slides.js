import Image from "next/image";
// Fondu enchaîné en boucle + zoom lent, en CSS (fonctionne sans JavaScript).
// Images servies à la bonne taille pour chaque écran (next/image). Une seule photo : affichage fixe.
export default function Slides({ images, seconds = 6, className = "", label, priority = false, sizes = "100vw" }) {
  const list = (images || []).filter(Boolean);
  const n = list.length, fade = 1.4, s = Math.max(3, Math.round(seconds)), T = n * s;
  const pct = (x) => ((x / T) * 100).toFixed(3) + "%";
  const name = `fade${n}x${s}`;
  const css = n > 1 ? `@keyframes ${name}{0%{opacity:0;transform:scale(1)}${pct(fade)}{opacity:1}${pct(s)}{opacity:1}${pct(s + fade)}{opacity:0;transform:scale(1.04)}100%{opacity:0;transform:scale(1.04)}}` : "";
  return (
    <div className={"slides " + className} role={label ? "img" : undefined} aria-label={label}>
      {css && <style>{css}</style>}
      {list.map((src, i) => (
        <div key={src + i} className="slide" style={n > 1 ? { animation: `${name} ${T}s linear ${i * s - fade}s infinite`, opacity: i === 0 ? 1 : 0 } : { opacity: 1 }}>
          <Image src={src} alt="" fill sizes={sizes} quality={82} priority={priority && i === 0} loading={priority && i === 0 ? undefined : "lazy"} style={{ objectFit: "cover" }} />
        </div>
      ))}
    </div>
  );
}
