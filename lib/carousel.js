// Diaporama sans dépendance : défilement natif (scroll-snap), flèches, points, clavier,
// lecture automatique en boucle avec pause (survol, toucher, onglet caché, mouvement réduit).
// Utilisé par les composants React et par la simulation.
export function initCarousel(root, { interval = 7000 } = {}) {
  const track = root.querySelector("[data-track]");
  const slides = [...track.children];
  const dots = [...root.querySelectorAll("[data-dot]")];
  if (slides.length < 2) return () => {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0, timer = 0, paused = false;
  const go = (i) => {
    index = (i + slides.length) % slides.length;
    track.scrollTo({ left: slides[index].offsetLeft - track.offsetLeft, behavior: reduce ? "auto" : "smooth" });
  };
  const mark = () => {
    const x = track.scrollLeft, w = track.clientWidth || 1;
    index = Math.max(0, Math.min(slides.length - 1, Math.round(x / w)));
    dots.forEach((d, k) => d.setAttribute("aria-current", k === index ? "true" : "false"));
    slides.forEach((s, k) => s.toggleAttribute("inert", k !== index));
  };
  const tick = () => { if (!paused && !document.hidden) go(index + 1); };
  const start = () => { if (!reduce) { clearInterval(timer); timer = setInterval(tick, interval); } };
  const onClick = (e) => {
    const b = e.target.closest("[data-prev],[data-next],[data-dot]");
    if (!b || !root.contains(b)) return;
    if (b.hasAttribute("data-prev")) go(index - 1);
    else if (b.hasAttribute("data-next")) go(index + 1);
    else go(+b.dataset.dot);
    start();
  };
  const onKey = (e) => { if (e.key === "ArrowRight") { go(index + 1); start(); } if (e.key === "ArrowLeft") { go(index - 1); start(); } };
  const pause = () => { paused = true; }, resume = () => { paused = false; };
  let raf = 0; const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(mark); };
  root.addEventListener("click", onClick); root.addEventListener("keydown", onKey);
  root.addEventListener("pointerenter", pause); root.addEventListener("pointerleave", resume);
  root.addEventListener("focusin", pause); root.addEventListener("focusout", resume);
  track.addEventListener("touchstart", pause, { passive: true }); track.addEventListener("touchend", () => setTimeout(resume, 4000), { passive: true });
  track.addEventListener("scroll", onScroll, { passive: true });
  mark(); start();
  return () => { clearInterval(timer); root.removeEventListener("click", onClick); root.removeEventListener("keydown", onKey); track.removeEventListener("scroll", onScroll); };
}
