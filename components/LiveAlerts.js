"use client";
import { useEffect, useRef, useState } from "react";
import { alertDiff } from "@/lib/alerts-core";
import { playReceived } from "@/lib/sound";

// Surveille les non-lus quand l'application est ouverte : son, bandeau en haut de l'écran, pastille sur l'icône.
// role : "admin" (gestion) ou "user" (client connecté ; sur l'accueil, s'arrête si personne n'est connecté).
export default function LiveAlerts({ role = "user", onChange }) {
  const prev = useRef(null), [toast, setToast] = useState(null), cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    let stop = false, timer, busy = false;
    const url = role === "admin" ? "/api/unread?role=admin" : "/api/unread";
    async function check() {
      if (stop || busy || document.hidden) return;
      busy = true; try { await run(); } finally { busy = false; }
    }
    async function run() {
      const r = await fetch(url).catch(() => null);
      if (r?.status === 401) { stop = true; return; }
      if (!r?.ok) return;
      const cur = await r.json(), d = alertDiff(prev.current, cur);
      const changed = prev.current && (prev.current.messages !== cur.messages || prev.current.notifications !== cur.notifications);
      prev.current = cur;
      try { if ("setAppBadge" in navigator) (d.total ? navigator.setAppBadge(d.total) : navigator.clearAppBadge()).catch(() => {}); } catch {}
      if (d.ring) {
        playReceived();
        // Client : une seule conversation ; si elle est ouverte, le message s'y affiche déjà
        const inChat = role === "user" && !!document.querySelector(".chat-body");
        if (!inChat || !d.newMessages) setToast(d.newMessages
          ? { title: role === "admin" ? "Nouveau message d’un client" : "Nouveau message du P’tit Coin", href: role === "admin" ? "/admin#messages" : "/compte#messages" }
          : { title: "Nouvelle notification", href: role === "admin" ? "/admin#notif" : "/compte#notif" });
      }
      if (changed) cb.current?.(cur);
    }
    // Toutes les 30 s (les notifications du téléphone déclenchent une vérification immédiate)
    const loop = async () => { await check(); if (!stop) timer = setTimeout(loop, 30000); };
    loop();
    // Le téléphone vient de recevoir une notification : on vérifie tout de suite
    const onSw = (e) => { if (e.data?.type === "ptc-push") check(); };
    navigator.serviceWorker?.addEventListener("message", onSw);
    const onVis = () => { if (!document.hidden) check(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { stop = true; clearTimeout(timer); navigator.serviceWorker?.removeEventListener("message", onSw); document.removeEventListener("visibilitychange", onVis); };
  }, [role]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 6000); return () => clearTimeout(t); }, [toast]);
  if (!toast) return null;
  return (<a className="live-toast" href={toast.href} role="status" onClick={() => setToast(null)}>
    <span className="lt-ico" aria-hidden="true">PC</span>
    <span className="lt-txt"><b>{toast.title}</b><small>Touchez pour ouvrir</small></span>
  </a>);
}
