"use client";
import { useEffect, useState } from "react";
import { notifKind, money, initials } from "@/lib/account-core";

const J = { "Content-Type": "application/json" };
const TYPES = { piscine: "Espace piscine", reunion: "Réunion / Conférence", anniversaire: "Anniversaire", autre: "Autre événement" };
const STATUS = { pending: ["En attente", "st-wait"], confirmed: ["Confirmée", "st-ok"], cancelled: ["Annulée", "st-bad"] };
const WA = (process.env.NEXT_PUBLIC_WHATSAPP || "").replace(/\D/g, "");
const day = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const month = (d) => new Date(d).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
const evDate = (d) => new Date(d + "T12:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const htg = (n) => n.toLocaleString("fr-FR") + " HTG";
async function call(url, method, body) {
  const r = await fetch(url, { method, headers: J, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
  const d = r ? await r.json().catch(() => ({})) : {};
  return { ok: !!r?.ok, error: d.error || (r ? "Une erreur est survenue." : "Connexion impossible."), data: d };
}

export default function Compte() {
  const [me, setMe] = useState(undefined);
  const [tab, setTab] = useState("resa");
  async function load() { const r = await fetch("/api/me").catch(() => null); setMe(r?.ok ? await r.json() : null); }
  useEffect(() => { load(); }, []);
  async function logout() { await fetch("/api/users/logout", { method: "POST" }); setMe(null); }

  return (<div className="cp">
    <header className="cbar"><div className="wrap"><a href="/">← Retour au site</a><strong>Mon compte</strong></div></header>
    {me === undefined && <main className="cmain"><p>Chargement…</p></main>}
    {me === null && <Auth onDone={load} />}
    {me && (<>
      <section className="acc-hero"><div className="acc-wrap">
        <div className="acc-id"><span className="avatar" aria-hidden="true">{initials(me.user.name)}</span>
          <div><h1>Bonjour {me.user.name.split(" ")[0]}</h1><p>Membre depuis {month(me.user.createdAt)}</p></div></div>
        <div className="acc-stats">
          <button onClick={() => setTab("resa")}><b>{me.reservations.length}</b>réservation{me.reservations.length > 1 ? "s" : ""}</button>
          <button onClick={() => setTab("notif")}><b>{me.unread}</b>non lue{me.unread > 1 ? "s" : ""}</button></div>
      </div></section>
      <nav className="acc-tabs" role="tablist" aria-label="Sections du compte"><div className="acc-wrap">
        {[["resa", "Réservations"], ["notif", "Notifications"], ["profil", "Profil"]].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
            {l}{k === "notif" && me.unread > 0 && <span className="dot">{me.unread}</span>}</button>))}
      </div></nav>
      <main className="acc-wrap acc-main">
        {tab === "resa" && <Reservations list={me.reservations} />}
        {tab === "notif" && <Notifications me={me} reload={load} />}
        {tab === "profil" && <Profile me={me} reload={load} logout={logout} onDeleted={() => setMe(null)} />}
      </main>
    </>)}
  </div>);
}

function Reservations({ list }) {
  if (!list.length) return (<div className="empty"><h2>Aucune réservation pour l’instant</h2>
    <p>Les réservations faites en étant connecté à votre compte apparaissent ici, avec leur statut et l’acompte.</p>
    <a className="btn" href="/#reserver">Réserver un espace</a></div>);
  return (<ul className="resa-list">{list.map((r) => {
    const [label, cls] = STATUS[r.status] || STATUS.pending, m = money(r);
    const msg = encodeURIComponent(`Bonjour, je vous écris au sujet de ma réservation (${TYPES[r.type]}) du ${evDate(r.date)}.`);
    return (<li key={r.id} className={"resa " + cls}>
      <div className="resa-top"><div><h3>{TYPES[r.type]}</h3>
        <p>{evDate(r.date)}{r.arrive ? `, ${r.arrive}` : ""}{r.depart ? `–${r.depart}` : ""} · {r.adults + r.kids} pers.</p></div>
        <span className={"pill " + cls}>{label}</span></div>
      {r.status === "cancelled" ? null : m.price > 0 ? (<div className="pay-row">
        <div className="bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (m.deposit / m.price) * 100)}%` }} /></div>
        <p>Acompte <b>{htg(m.deposit)}</b> sur {htg(m.price)} · reste <b>{htg(m.balance)}</b></p></div>)
        : <p className="small">Prix en attente : nous vous l’envoyons sur WhatsApp.</p>}
      {r.services.length > 0 && <p className="small">{r.services.join(", ")}</p>}
      <div className="resa-cta">
        {WA && <a className="btn sm wa" href={`https://wa.me/${WA}?text=${msg}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
        <a className="btn sm ghost" href={`/?type=${r.type}#reserver`}>Réserver à nouveau</a></div>
    </li>);
  })}</ul>);
}

function Notifications({ me, reload }) {
  if (!me.notifications.length) return <div className="empty"><h2>Aucune notification</h2><p>Vous serez prévenu ici quand une réservation est confirmée ou annulée.</p></div>;
  return (<>
    {me.unread > 0 && <div className="row-end"><button className="btn sm alt" onClick={async () => { await call("/api/me", "PATCH", { action: "readAll" }); reload(); }}>Tout marquer comme lu</button></div>}
    <ul className="notif-list">{me.notifications.map((n) => (
      <li key={n.id} className={"notif st-" + notifKind(n.title) + (n.read ? " read" : "")}>
        <span className="ico" aria-hidden="true">{{ ok: "✓", bad: "✕", info: "i" }[notifKind(n.title)]}</span>
        <div><b>{n.title}</b><p>{n.body}</p><small>{day(n.createdAt)}</small></div>
        {!n.read && <button className="lu" onClick={async () => { await call("/api/me", "PATCH", { action: "read", id: n.id }); reload(); }}>Lu</button>}
      </li>))}</ul></>);
}

function Profile({ me, reload, logout, onDeleted }) {
  const [p, setP] = useState({ name: me.user.name, whatsapp: me.user.whatsapp || "" });
  const [pw, setPw] = useState({ current: "", next: "" });
  const [del, setDel] = useState(""), [askDel, setAskDel] = useState(false);
  const [msg, setMsg] = useState({});
  const say = (k, ok, text) => setMsg((m) => ({ ...m, [k]: { ok, text } }));
  const Note = ({ k }) => msg[k] ? <p className={msg[k].ok ? "ok" : "err"} role="status">{msg[k].text}</p> : null;

  return (<div className="prof-grid">
    <form className="card" onSubmit={async (e) => { e.preventDefault(); const r = await call("/api/me", "PATCH", { action: "profile", ...p }); say("p", r.ok, r.ok ? "Profil enregistré." : r.error); if (r.ok) reload(); }}>
      <h2>Mes informations</h2>
      <label>Nom et prénom<input required minLength={2} maxLength={80} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} autoComplete="name" /></label>
      <label>WhatsApp<input inputMode="tel" maxLength={30} placeholder="+509 …" value={p.whatsapp} onChange={(e) => setP({ ...p, whatsapp: e.target.value })} autoComplete="tel" /></label>
      <label>E-mail<input value={me.user.email} disabled /></label>
      <p className="small">Votre nom et votre WhatsApp seront déjà remplis dans le formulaire de réservation.</p>
      <button className="btn">Enregistrer</button><Note k="p" /></form>

    <form className="card" onSubmit={async (e) => { e.preventDefault(); const r = await call("/api/me/password", "POST", pw); say("pw", r.ok, r.ok ? "Mot de passe changé." : r.error); if (r.ok) { setPw({ current: "", next: "" }); reload(); } }}>
      <h2>Mot de passe</h2>
      <label>Mot de passe actuel<input type="password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" /></label>
      <label>Nouveau mot de passe<input type="password" required minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" /></label>
      <button className="btn alt">Changer le mot de passe</button><Note k="pw" /></form>

    <div className="card danger">
      <h2>Session et compte</h2>
      <button className="btn ghost" onClick={logout}>Se déconnecter</button>
      {!askDel ? <button className="link-danger" onClick={() => setAskDel(true)}>Supprimer mon compte</button> : (
        <form onSubmit={async (e) => { e.preventDefault(); const r = await call("/api/me", "DELETE", { password: del }); if (r.ok) onDeleted(); else say("d", false, r.error); }}>
          <p className="small">Votre compte et vos notifications seront supprimés définitivement. Vos réservations restent enregistrées chez le P’tit Coin.</p>
          <label>Confirmez avec votre mot de passe<input type="password" required value={del} onChange={(e) => setDel(e.target.value)} autoComplete="current-password" /></label>
          <div className="row-gap"><button type="button" className="btn ghost" onClick={() => setAskDel(false)}>Annuler</button><button className="btn del">Supprimer définitivement</button></div>
          <Note k="d" /></form>)}
    </div>
  </div>);
}

function Auth({ onDone }) {
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await call(mode === "login" ? "/api/users/login" : "/api/users/register", "POST", f);
    setBusy(false); if (!r.ok) return setErr(r.error); onDone();
  }
  return (<main className="cmain auth">
    <div className="auth-head"><span className="avatar lg" aria-hidden="true">PC</span>
      <h1>{mode === "login" ? "Content de vous revoir" : "Créer mon compte"}</h1>
      <p>Suivez vos réservations, l’acompte et les confirmations au même endroit.</p></div>
    <form className="card" onSubmit={submit}>
      <div className="tabs2">
        <button type="button" className={mode === "login" ? "on" : ""} onClick={() => { setMode("login"); setErr(""); }}>Connexion</button>
        <button type="button" className={mode === "signup" ? "on" : ""} onClick={() => { setMode("signup"); setErr(""); }}>Créer un compte</button></div>
      {mode === "signup" && <label>Nom et prénom<input required value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></label>}
      <label>E-mail<input type="email" required value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" /></label>
      <label>Mot de passe<input type="password" required minLength={mode === "signup" ? 8 : undefined} value={f.password} onChange={(e) => set("password", e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
      <p className="small"><a className="lnk" href="/compte/mot-de-passe-oublie">Mot de passe oublié ?</a></p>
      <button className="btn" disabled={busy}>{busy ? "Patientez…" : mode === "login" ? "Se connecter" : "Créer mon compte"}</button>
      {err && <p className="err" role="alert">{err}</p>}
    </form></main>);
}
