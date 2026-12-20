"use client";
import { useEffect, useState } from "react";
const J = { "Content-Type": "application/json" };
const sameKey = (sub, key) => { try { const a = new Uint8Array(sub.options.applicationServerKey), k = b64(key); return a.length === k.length && a.every((x, i) => x === k[i]); } catch { return true; } };
const b64 = (s) => { const p = "=".repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))); };
let deferred = null;
if (typeof window !== "undefined") addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; dispatchEvent(new Event("ptc:installable")); });

// role : "admin" | "user" | null (accueil : installation seulement)
export default function PushControls({ role = null, compact = false }) {
  const [st, setSt] = useState({ installed: true, canInstall: false, ios: false, push: "off", key: "", msg: "", showIos: false });
  const set = (o) => setSt((s) => ({ ...s, ...o }));
  useEffect(() => {
    const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    set({ installed, ios, canInstall: !!deferred });
    const on = () => set({ canInstall: true }); addEventListener("ptc:installable", on);
    if (role && "serviceWorker" in navigator && "PushManager" in window) {
      fetch("/api/push/key").then((r) => r.json()).then(async (d) => {
        if (!d.enabled) return;
        const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
        // Clé changée côté serveur : l'ancien abonnement ne marche plus, on le refait
        if (sub && !sameKey(sub, d.key)) { await sub.unsubscribe().catch(() => {}); sub = null; }
        let on = false;
        if (sub && Notification.permission === "granted") {
          const r = await fetch("/api/push/subscribe", { method: "POST", headers: J, body: JSON.stringify({ subscription: sub.toJSON(), role }) }).catch(() => null);
          on = !!r?.ok;
        }
        set({ key: d.key, push: on ? "on" : Notification.permission === "denied" ? "denied" : "ready" });
      }).catch(() => {});
    }
    return () => removeEventListener("ptc:installable", on);
  }, [role]);

  async function install() {
    if (deferred) { deferred.prompt(); const r = await deferred.userChoice.catch(() => null); deferred = null; set({ canInstall: false, installed: r?.outcome === "accepted" }); }
    else if (st.ios) set({ showIos: !st.showIos });
  }
  async function enable() {
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return set({ push: perm === "denied" ? "denied" : "ready", msg: "Autorisation refusée : activez les notifications du site dans les réglages du téléphone." });
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(st.key) }));
      const r = await fetch("/api/push/subscribe", { method: "POST", headers: J, body: JSON.stringify({ subscription: sub.toJSON(), role }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return set({ msg: d.error || "Activation impossible." });
      set({ push: "on", msg: "Notifications activées sur cet appareil." });
    } catch (e) { set({ msg: "Activation impossible sur cet appareil." }); }
  }
  async function test() {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    const r = await fetch("/api/push/test", { method: "POST", headers: J, body: JSON.stringify({ endpoint: sub?.endpoint }) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    set({ msg: r?.ok ? "Notification d’essai envoyée : elle arrive dans quelques secondes." : d.error || "Envoi impossible." });
  }
  async function off() {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if (sub) {
      const r = await fetch("/api/push/subscribe", { method: "DELETE", headers: J, body: JSON.stringify({ endpoint: sub.endpoint, role }) }).catch(() => null);
      const d = r ? await r.json().catch(() => ({})) : {};
      // L'appareil garde l'abonnement s'il sert encore à l'autre rôle (admin ou client)
      if (!d.remaining || (!d.remaining.isAdmin && !d.remaining.userId)) await sub.unsubscribe().catch(() => {});
    }
    set({ push: "ready", msg: "Notifications coupées sur cet appareil." });
  }
  const showInstall = !st.installed && (st.canInstall || st.ios);
  if (!showInstall && (!role || st.push === "off")) return null;
  return (<div className={"push" + (compact ? " compact" : "")}>
    {showInstall && <button className="btn sm push-install" onClick={install}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>Installer l’application</button>}
    {st.showIos && <p className="push-ios">Sur iPhone : touchez <b>Partager</b> <span aria-hidden="true">⬆︎</span> en bas de Safari, puis <b>« Sur l’écran d’accueil »</b>. Ouvrez ensuite l’application depuis son icône pour activer les notifications.</p>}
    {role && st.push === "ready" && <button className="btn sm dark" onClick={enable}>Activer les notifications</button>}
    {role && st.push === "on" && <span className="push-on"><span>Notifications activées</span><button onClick={test}>Tester</button><button onClick={off}>Couper</button></span>}
    {role && st.push === "denied" && <p className="push-msg">Notifications bloquées : autorisez-les pour ce site dans les réglages du téléphone.</p>}
    {st.msg && <p className="push-msg" role="status">{st.msg}</p>}
  </div>);
}
