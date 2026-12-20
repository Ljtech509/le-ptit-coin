"use client";
// Sons du site (joués par la page, donc toujours audibles quand l'application est ouverte).
// Le navigateur exige un premier toucher ; sur iPhone le son se rebloque en arrière-plan → on réessaie à chaque toucher.
let ctx = null, last = 0;
const unlock = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== "running") ctx.resume(); } catch {} };
if (typeof window !== "undefined") ["pointerdown", "touchend", "keydown"].forEach((e) => addEventListener(e, unlock, { passive: true }));
function tones(list, vol) {
  try {
    if (!ctx) return; if (ctx.state !== "running") ctx.resume().catch(() => {});
    const t = ctx.currentTime;
    list.forEach(([f, d, len]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(vol, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.05);
    });
  } catch {}
}
// Message ou notification reçus : carillon or. Une seule fois par arrivée, même si la conversation
// et la surveillance des non-lus la détectent toutes les deux (fenêtre de 12 s).
export function playReceived() {
  if (Date.now() - last < 12000) return; last = Date.now();
  tones([[880, 0, 0.45], [1318.5, 0.12, 0.5]], 0.25);
  try { navigator.vibrate?.([120, 60, 120]); } catch {}
}
// Message envoyé : petit son bref
export function playSent() { tones([[1046.5, 0, 0.12], [1568, 0.06, 0.16]], 0.12); }
