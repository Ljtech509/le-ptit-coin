"use client";
import { useCallback, useEffect, useState } from "react";
import Chat from "@/components/Chat";
import { initials } from "@/lib/account-core";
const ago = (d) => new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function AdminMessages({ open, onOpen, onRead }) {
  const [convs, setConvs] = useState(null);
  const load = useCallback(async () => {
    const r = await fetch("/api/admin/messages").catch(() => null);
    if (r?.ok) setConvs((await r.json()).conversations);
  }, []);
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load(); }, 15000); return () => clearInterval(t); }, [load]);
  const cur = convs?.find((c) => c.user.id === open);
  return (<div className={"am-msg" + (open ? " has-open" : "")}>
    <aside className="am-list panel">
      {convs === null && <p className="small">Chargement…</p>}
      {convs && !convs.length && <p className="small">Aucune conversation. Les clients connectés peuvent vous écrire depuis leur espace.</p>}
      <ul>{convs?.map((c) => (<li key={c.user.id}>
        <button className={c.user.id === open ? "on" : ""} onClick={() => onOpen(c.user.id)}>
          <span className="av sm" aria-hidden="true">{initials(c.user.name)}</span>
          <span className="am-l"><b>{c.user.name}</b><small>{c.last ? (c.last.fromAdmin ? "Vous : " : "") + c.last.text : ""}</small></span>
          <span className="am-r"><small>{c.last ? ago(c.last.createdAt) : ""}</small>{c.unread > 0 && <i>{c.unread}</i>}</span>
        </button></li>))}</ul>
    </aside>
    <div className="am-thread">
      {open ? (<>
        <button className="btn sm ghost am-back" onClick={() => onOpen(null)}>← Conversations</button>
        <Chat key={open} url={"/api/admin/messages/" + open} deleteUrl={(id) => "/api/admin/messages/msg/" + id}
          title={cur?.user.name || "Client"} avatar={initials(cur?.user.name || "")} subtitle={[cur?.user.email, cur?.user.whatsapp].filter(Boolean).join(", ")}
          emptyText="Aucun message dans cette conversation." onRead={() => { load(); onRead?.(); }} />
      </>) : <div className="empty"><h2>Choisissez une conversation</h2><p>Les messages des clients arrivent ici. Vous êtes aussi prévenu dans Notifications.</p></div>}
    </div>
  </div>);
}
