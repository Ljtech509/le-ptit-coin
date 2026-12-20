"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import AppShell, { Icon } from "@/components/AppShell";
import MediaManager from "@/components/admin/MediaManager";
import AdminMessages from "@/components/admin/AdminMessages";
import AdminSettings from "@/components/admin/AdminSettings";
import PushControls from "@/components/PushControls";
import LiveAlerts from "@/components/LiveAlerts";
import "./admin.css";

const TYPES = { piscine: "Espace piscine", reunion: "Réunion / Conférence", anniversaire: "Anniversaire", autre: "Autre événement" };
const ICONS = { piscine: "pool", reunion: "meet", anniversaire: "cake", autre: "star" };
const ST = { pending: "En attente", verifying: "En cours de vérification", confirmed: "Confirmée", cancelled: "Annulée" };
const PAY = { cash: "Espèces", moncash: "MonCash", natcash: "NatCash" };
const H = { "Content-Type": "application/json" };
const evDate = (d) => new Date(d + "T12:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const when = (d) => new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const htg = (n) => n.toLocaleString("fr-FR");

export default function Admin() {
  const [rows, setRows] = useState(null), [tab, setTab] = useState("all"), [filter, setFilter] = useState("tous"), [q, setQ] = useState("");
  const [notifs, setNotifs] = useState({ items: [], unread: 0, unreadMessages: 0 }), [conv, setConv] = useState(null), [ask, setAsk] = useState(null);
  const load = useCallback(async () => {
    const r = await fetch("/api/reservations");
    if (r.status === 401) { location.href = "/compte"; return; }
    setRows(await r.json());
  }, []);
  const loadN = useCallback(async () => { const r = await fetch("/api/admin/notifications").catch(() => null); if (r?.ok) setNotifs(await r.json()); }, []);
  useEffect(() => {
    load(); loadN();
    const OK = ["all", "piscine", "reunion", "anniversaire", "autre", "messages", "notif", "photos", "compte"];
    const h = () => { const k = location.hash.slice(1); if (OK.includes(k)) setTab(k); };
    h(); addEventListener("hashchange", h);
    return () => removeEventListener("hashchange", h);
  }, [load, loadN]);
  const go = (k) => { setTab(k); history.replaceState(null, "", "#" + k); };
  const patch = async (id, d) => { await fetch("/api/reservations/" + id, { method: "PATCH", headers: H, body: JSON.stringify(d) }); load(); };
  const del = async (id) => { await fetch("/api/reservations/" + id, { method: "DELETE" }); setAsk(null); load(); };
  const all = rows || [];
  const isType = Object.keys(TYPES).includes(tab);
  const list = useMemo(() => all.filter((r) => (tab === "all" || r.type === tab) && (filter === "tous" || r.status === filter)
    && (!q || (r.name + " " + r.whatsapp + " " + (r.email || "")).toLowerCase().includes(q.toLowerCase()))), [all, tab, filter, q]);
  const scope = all.filter((r) => tab === "all" || r.type === tab), live = scope.filter((r) => r.status !== "cancelled");
  const dep = live.reduce((s, r) => s + r.deposit, 0), bal = live.reduce((s, r) => s + Math.max(0, r.price - r.deposit), 0);
  const todo = scope.filter((r) => r.status === "pending" || r.status === "verifying").length;
  const n = (t) => all.filter((r) => r.type === t && r.status !== "cancelled").length;
  const items = [
    { key: "all", label: "Vue d’ensemble", icon: "overview", badge: all.filter((r) => r.status === "pending").length },
    { key: "s1", sep: true, label: "Réservations" },
    ...Object.keys(TYPES).map((t) => ({ key: t, label: TYPES[t], icon: ICONS[t], badge: 0, count: n(t) })),
    { key: "s2", sep: true, label: "Échanges" },
    { key: "messages", label: "Messages", icon: "msg", badge: notifs.unreadMessages },
    { key: "notif", label: "Notifications", icon: "bell", badge: notifs.unread },
    { key: "s3", sep: true, label: "Site" },
    { key: "photos", label: "Photos du site", icon: "photo" },
    { key: "compte", label: "Infos personnelles et sécurité", icon: "user" },
  ];
  const title = tab === "all" ? "Vue d’ensemble" : TYPES[tab] || { messages: "Messages", notif: "Notifications", photos: "Photos du site", compte: "Informations personnelles et sécurité" }[tab];
  return (
    <AppShell items={items} active={tab} onSelect={go} subtitle="Gestion"
      footer={<><PushControls role="admin" /><a href="/"><Icon name="site" />Voir le site</a>
        <button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "/compte"; }}><Icon name="out" />Se déconnecter</button></>}>
      <div className="pg-head"><div><h1>{title}</h1><span className="rule" /></div>
        {tab === "notif" && notifs.unread > 0 && <button className="btn sm dark" onClick={async () => { await fetch("/api/admin/notifications", { method: "PATCH", headers: H, body: "{}" }); loadN(); }}>Tout marquer comme lu</button>}</div>

      {(tab === "all" || isType) && (<>
        <div className="kpis">
          <div className="kpi"><b>{scope.length}</b><span>réservations</span></div>
          <div className="kpi"><b>{todo}</b><span>à traiter</span></div>
          <div className="kpi"><b>{htg(dep)}</b><span>acomptes (HTG)</span></div>
          <div className="kpi"><b>{htg(bal)}</b><span>reste à encaisser (HTG)</span></div>
        </div>
        <div className="am-tools">
          <div className="am-filters" role="group" aria-label="Filtrer par statut">
            {[["tous", "Toutes"], ...Object.entries(ST)].map(([k, l]) => <button key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{l}</button>)}</div>
          <input className="am-search" type="search" placeholder="Rechercher un nom, un numéro…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" />
        </div>
        {rows === null && <p>Chargement…</p>}
        {rows && !list.length && <div className="empty"><h2>Aucune réservation</h2><p>Rien ne correspond à ce filtre pour l’instant.</p></div>}
        <ul className="am-rows">{list.map((r) => (<li key={r.id} className={"rr st-b-" + r.status}>
          <div className="rr-top"><div><h3>{r.name}</h3>
            <p className="small">{TYPES[r.type]}, {evDate(r.date)}{r.arrive ? `, ${r.arrive}` : ""}{r.depart ? ` – ${r.depart}` : ""}, {r.adults + r.kids} pers.</p></div>
            <span className={"st st-" + r.status}>{ST[r.status]}</span></div>
          <p className="rr-contact">WhatsApp {r.whatsapp}{r.phone ? `, tél. ${r.phone}` : ""}{r.email ? `, ${r.email}` : ""}{r.userId ? "" : ", sans compte"}</p>
          {r.services.length > 0 && <p className="small">{r.services.join(", ")}</p>}
          {r.notes && <p className="rr-note">« {r.notes} »</p>}
          <div className="rr-edit">
            <label>Prix (HTG)<input type="number" min="0" defaultValue={r.price} onBlur={(e) => +e.target.value !== r.price && patch(r.id, { price: e.target.value })} /></label>
            <label>Acompte (HTG)<input type="number" min="0" defaultValue={r.deposit} onBlur={(e) => +e.target.value !== r.deposit && patch(r.id, { deposit: e.target.value })} /></label>
            <label>Payé par<select value={r.payMode} onChange={(e) => patch(r.id, { payMode: e.target.value })}>{Object.entries(PAY).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
            <label>Statut<select value={r.status} onChange={(e) => patch(r.id, { status: e.target.value })}>{Object.entries(ST).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          </div>
          <div className="rr-cta">
            {r.userId && <button className="btn sm dark" onClick={() => { setConv(r.userId); go("messages"); }}>Message</button>}
            <a className="btn sm wa" href={`https://wa.me/${r.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            {ask === r.id ? (<><button className="btn sm del" onClick={() => del(r.id)}>Confirmer la suppression</button><button className="btn sm ghost" onClick={() => setAsk(null)}>Annuler</button></>)
              : <button className="btn sm del" onClick={() => setAsk(r.id)}>Supprimer</button>}
          </div>
        </li>))}</ul>
      </>)}

      {tab === "messages" && <AdminMessages open={conv} onOpen={setConv} onRead={loadN} />}

      {tab === "notif" && (!notifs.items.length ? <div className="empty"><h2>Aucune notification</h2><p>Vous serez prévenu ici à chaque nouvelle réservation et chaque nouveau message.</p></div> :
        <ul className="notif-list">{notifs.items.map((x) => (<li key={x.id} className={"notif" + (x.read ? " read" : "") + (x.title.includes("message") ? " st-wait" : " st-ok")}>
          <span className="ico" aria-hidden="true"><Icon name={x.title.includes("message") ? "msg" : "resa"} /></span>
          <div><b>{x.title}</b><p>{x.body}</p><small>{when(x.createdAt)}</small></div>
          <div className="nt-a">
            {x.link && <button className="lu" onClick={async () => { if (!x.read) await fetch("/api/admin/notifications", { method: "PATCH", headers: H, body: JSON.stringify({ id: x.id }) });
              if (x.link.startsWith("messages:")) { setConv(x.link.slice(9)); go("messages"); } else go("all"); loadN(); }}>Voir</button>}
            {!x.read && <button className="lu" onClick={async () => { await fetch("/api/admin/notifications", { method: "PATCH", headers: H, body: JSON.stringify({ id: x.id }) }); loadN(); }}>Lu</button>}
            <button className="lu" aria-label="Supprimer la notification" onClick={async () => { await fetch("/api/admin/notifications", { method: "DELETE", headers: H, body: JSON.stringify({ id: x.id }) }); loadN(); }}>×</button>
          </div></li>))}</ul>)}

      {tab === "photos" && <MediaManager />}
      {tab === "compte" && <AdminSettings />}
      <LiveAlerts role="admin" onChange={() => loadN()} />
    </AppShell>);
}
