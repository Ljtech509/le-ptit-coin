"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { playReceived, playSent } from "@/lib/sound";
const J = { "Content-Type": "application/json" };
// ✓ envoyé, ✓✓ reçu, ✓✓ or lu
const TICK = { sent: "Envoyé", delivered: "Reçu", read: "Lu" };
function Ticks({ status }) {
  if (!status) return null;
  const two = status !== "sent";
  return (<span className={"tick t-" + status} role="img" aria-label={TICK[status]} title={TICK[status]}>
    <svg width={two ? 18 : 12} height="11" viewBox={two ? "0 0 18 11" : "0 0 12 11"} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 6l3.5 3.5L11 2" />{two && <path d="M7.5 9.5L14 2" />}</svg></span>);
}
const time = (d) => new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// Conversation client ↔ bar. side : "user" ou "admin". Rafraîchissement toutes les 10 s quand la page est visible.
export default function Chat({ url, deleteUrl, title, subtitle, emptyText, onRead, avatar }) {
  const [msgs, setMsgs] = useState(null), [text, setText] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [menu, setMenu] = useState(null);
  const end = useRef(null), first = useRef(true), readCb = useRef(onRead), read = useRef(false), seenIds = useRef(null);
  readCb.current = onRead;
  // onRead est gardé dans une référence : un nouveau rendu du parent ne relance pas le chargement
  const load = useCallback(async () => {
    const r = await fetch(url).catch(() => null);
    if (!r?.ok) { if (r?.status === 401) setErr("Connectez-vous pour voir vos messages."); return; }
    const d = await r.json(), list = d.messages || [];
    // Nouveau message de l'autre pendant que la conversation est ouverte : son
    const seen = seenIds.current;
    if (seen && list.some((m) => !m.mine && !seen.has(m.id))) playReceived();
    seenIds.current = new Set(list.map((m) => m.id));
    setMsgs(list);
    if (!read.current) { read.current = true; readCb.current?.(); }
  }, [url]);
  useEffect(() => {
    const onSw = (e) => { if (e.data?.type === "ptc-push" && !document.hidden) load(); };
    navigator.serviceWorker?.addEventListener("message", onSw);
    return () => navigator.serviceWorker?.removeEventListener("message", onSw);
  }, [load]);
  useEffect(() => { setMsgs(null); read.current = false; seenIds.current = null; load(); const t = setInterval(() => { if (!document.hidden) load(); }, 10000); return () => clearInterval(t); }, [load]);
  useEffect(() => { if (msgs) { end.current?.scrollIntoView({ behavior: first.current ? "auto" : "smooth", block: "end" }); first.current = false; } }, [msgs?.length]);
  async function send(e) {
    e.preventDefault(); if (!text.trim() || busy) return;
    setBusy(true); setErr("");
    const r = await fetch(url, { method: "POST", headers: J, body: JSON.stringify({ body: text }) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r?.ok) return setErr(d.error || "Envoi impossible. Vérifiez votre connexion.");
    setText(""); playSent(); seenIds.current?.add(d.message.id); setMsgs((m) => [...(m || []), d.message]);
  }
  async function remove(id, scope) {
    setMenu(null);
    const r = await fetch(deleteUrl(id), { method: "DELETE", headers: J, body: JSON.stringify({ scope }) }).catch(() => null);
    if (!r?.ok) { const d = r ? await r.json().catch(() => ({})) : {}; return setErr(d.error || "Suppression impossible."); }
    load();
  }
  return (
    <div className="chat">
      {title && <div className="chat-head"><div className="av sm" aria-hidden="true">{avatar || title.slice(0, 2).toUpperCase()}</div><div><b>{title}</b>{subtitle && <small>{subtitle}</small>}</div></div>}
      <div className="chat-body" aria-live="polite">
        {msgs === null && !err && <p className="small chat-wait">Chargement…</p>}
        {msgs && !msgs.length && <p className="chat-empty">{emptyText}</p>}
        {msgs?.map((m) => (
          <div key={m.id} className={"bub" + (m.mine ? " mine" : "") + (m.deleted ? " gone" : "")}>
            <p>{m.deleted ? "Message supprimé" : m.text}</p>
            <span className="bub-meta">{time(m.createdAt)}{!m.deleted && <Ticks status={m.status} />}
              {!m.deleted && <button className="bub-more" aria-label="Options du message" aria-expanded={menu === m.id} onClick={() => setMenu(menu === m.id ? null : m.id)}>⋯</button>}</span>
            {menu === m.id && (<div className="bub-menu" role="menu">
              <button role="menuitem" onClick={() => remove(m.id, "me")}>Supprimer pour moi</button>
              {m.mine && <button role="menuitem" onClick={() => remove(m.id, "all")}>Supprimer pour tous</button>}
              <button role="menuitem" onClick={() => setMenu(null)}>Annuler</button></div>)}
          </div>))}
        <div ref={end} />
      </div>
      {err && <p className="err chat-err" role="alert">{err}</p>}
      <form className="chat-form" onSubmit={send}>
        <label className="sr" htmlFor="chat-input">Votre message</label>
        <textarea id="chat-input" rows={1} maxLength={2000} placeholder="Écrivez votre message…" value={text}
          onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && matchMedia("(min-width:900px)").matches) send(e); }} />
        <button className="btn" disabled={busy || !text.trim()} aria-label="Envoyer">{busy ? "…" : "Envoyer"}</button>
      </form>
    </div>
  );
}
