"use client";
import { useCallback, useEffect, useState } from "react";
import AppShell, { Icon } from "@/components/AppShell";
import Chat from "@/components/Chat";
import Slides from "@/components/Slides";
import { notifKind, money, initials } from "@/lib/account-core";
import PushControls from "@/components/PushControls";
import LiveAlerts from "@/components/LiveAlerts";

const J = { "Content-Type": "application/json" };
const TYPES = { piscine: "Espace piscine", reunion: "Réunion / Conférence", anniversaire: "Anniversaire", autre: "Autre événement" };
const STATUS = { pending: "En attente", verifying: "En cours de vérification", confirmed: "Confirmée", cancelled: "Annulée" };
const day = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const month = (d) => new Date(d).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
const evDate = (d) => new Date(d + "T12:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const htg = (n) => n.toLocaleString("fr-FR") + " HTG";
async function call(url, method, body) {
  const r = await fetch(url, { method, headers: J, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
  const d = r ? await r.json().catch(() => ({})) : {};
  return { ok: !!r?.ok, error: d.error || (r ? `Erreur du serveur (${r.status}). Réessayez dans un instant.` : "Pas de connexion internet. Vérifiez votre réseau et réessayez."), data: d };
}

export default function CompteClient({ images = [], wa = "" }) {
  const [me, setMe] = useState(undefined);
  const [tab, setTab] = useState("resa");
  const load = useCallback(async () => { const r = await fetch("/api/me").catch(() => null); setMe(r?.ok ? await r.json() : null); }, []);
  useEffect(() => {
    load();
    const h = () => { const k = location.hash.slice(1); if (["resa", "messages", "notif", "profil"].includes(k)) { setTab(k); scrollTo(0, 0); } };
    h(); addEventListener("hashchange", h); return () => removeEventListener("hashchange", h);
  }, [load]);
  async function logout() { await fetch("/api/users/logout", { method: "POST" }); setMe(null); }
  if (me === undefined) return <div className="auth-load" aria-busy="true" />;
  if (me === null) return <Auth onDone={load} images={images} />;
  const items = [
    { key: "resa", label: "Mes réservations", icon: "resa", badge: 0 },
    { key: "messages", label: "Messages", icon: "msg", badge: me.unreadMessages || 0 },
    { key: "notif", label: "Notifications", icon: "bell", badge: me.unread },
    { key: "profil", label: "Mon profil", icon: "user" },
  ];
  const select = (k) => { setTab(k); history.replaceState(null, "", "#" + k); };
  return (
    <AppShell items={items} active={tab} onSelect={select} subtitle="Espace client"
      footer={<>
        <div className="who"><span className="av" aria-hidden="true">{initials(me.user.name)}</span><div><b>{me.user.name}</b><small>Membre depuis {month(me.user.createdAt)}</small></div></div>
        <PushControls role="user" />
        <a href="/#reserver"><Icon name="site" />Nouvelle réservation</a>
        <button onClick={logout}><Icon name="out" />Se déconnecter</button></>}>
      {tab === "resa" && <Reservations me={me} wa={wa} />}
      {tab === "messages" && (<>
        <Head title="Messages" text="Écrivez au P’tit Coin : questions, changements, acompte. Réponse dans votre espace et par notification." />
        <Chat url="/api/messages" deleteUrl={(id) => "/api/messages/" + id} title="Le P’tit Coin" avatar="PC" subtitle="Généralement répond dans la journée"
          emptyText="Aucun message pour l’instant. Posez votre question, nous vous répondons ici." onRead={me.unreadMessages ? load : undefined} />
      </>)}
      {tab === "notif" && <Notifications me={me} reload={load} />}
      {tab === "profil" && <Profile me={me} reload={load} onDeleted={() => setMe(null)} />}
      <LiveAlerts role="user" onChange={() => load()} />
    </AppShell>);
}

const Head = ({ title, text, children }) => (<div className="pg-head"><div><h1>{title}</h1><span className="rule" />{text && <p>{text}</p>}</div>{children}</div>);

function Reservations({ me, wa }) {
  const list = me.reservations, f0 = me.user.name.split(" ")[0], first = f0.charAt(0).toUpperCase() + f0.slice(1);
  const next = list.filter((r) => r.status !== "cancelled").map((r) => r.date).sort()[0];
  return (<>
    <Head title={`Bonjour ${first}`} text="Retrouvez vos réservations, leur statut et l’acompte."><a className="btn" href="/#reserver">Nouvelle réservation</a></Head>
    <div className="kpis">
      <div className="kpi"><b>{list.length}</b><span>réservation{list.length > 1 ? "s" : ""}</span></div>
      <div className="kpi"><b>{next ? evDate(next) : "—"}</b><span>prochain événement</span></div>
      <div className="kpi"><b>{me.unread + (me.unreadMessages || 0)}</b><span>nouveautés à lire</span></div>
    </div>
    {!list.length ? (<div className="empty"><h2>Aucune réservation pour l’instant</h2>
      <p>Les réservations faites en étant connecté apparaissent ici, avec leur statut et l’acompte.</p>
      <a className="btn" href="/#reserver">Réserver un espace</a></div>) : (
    <ul className="resa-list">{list.map((r) => {
      const m = money(r);
      return (<li key={r.id} className={"resa st-b-" + r.status}>
        <div className="resa-top"><div><h3>{TYPES[r.type]}</h3>
          <p>{evDate(r.date)}{r.arrive ? `, ${r.arrive}` : ""}{r.depart ? ` – ${r.depart}` : ""}, {r.adults + r.kids} pers.</p></div>
          <span className={"st st-" + r.status}>{STATUS[r.status] || STATUS.pending}</span></div>
        {r.status === "cancelled" ? null : m.price > 0 ? (<div className="pay-row">
          <div className="bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (m.deposit / m.price) * 100)}%` }} /></div>
          <p>Acompte <b>{htg(m.deposit)}</b> sur {htg(m.price)}, reste <b>{htg(m.balance)}</b></p></div>)
          : <p className="small">{r.status === "verifying" ? "Nous vérifions la disponibilité : le prix arrive bientôt." : "Prix en attente : nous vous l’envoyons très vite."}</p>}
        {r.services.length > 0 && <p className="small">{r.services.join(", ")}</p>}
        <div className="resa-cta">
          <a className="btn sm dark" href="#messages">Écrire au P’tit Coin</a>
          {wa && <a className="btn sm wa" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
          <a className="btn sm ghost" href={`/?type=${r.type}#reserver`}>Réserver à nouveau</a></div>
      </li>);
    })}</ul>)}
  </>);
}

function Notifications({ me, reload }) {
  return (<>
    <Head title="Notifications" text="Changements de statut et nouveaux messages.">
      {me.unread > 0 && <button className="btn sm dark" onClick={async () => { await call("/api/me", "PATCH", { action: "readAll" }); reload(); }}>Tout marquer comme lu</button>}</Head>
    {!me.notifications.length ? <div className="empty"><h2>Aucune notification</h2><p>Vous serez prévenu ici quand une réservation change de statut ou quand nous vous écrivons.</p></div> :
    <ul className="notif-list">{me.notifications.map((n) => {
      const k = notifKind(n.title);
      return (<li key={n.id} className={"notif st-" + k + (n.read ? " read" : "")}>
        <span className="ico" aria-hidden="true"><Icon name={/message/i.test(n.title) ? "msg" : k === "ok" ? "star" : "bell"} /></span>
        <div><b>{n.title}</b><p>{n.body}</p><small>{day(n.createdAt)}</small></div>
        {!n.read && <button className="lu" onClick={async () => { await call("/api/me", "PATCH", { action: "read", id: n.id }); reload(); }}>Lu</button>}
      </li>);
    })}</ul>}
  </>);
}

function Note({ m }) { return m ? <p className={m.ok ? "ok" : "err"} role="status">{m.text}</p> : null; }
function Profile({ me, reload, onDeleted }) {
  const [p, setP] = useState({ name: me.user.name, whatsapp: me.user.whatsapp || "" });
  const [pw, setPw] = useState({ current: "", next: "" });
  const [del, setDel] = useState(""), [askDel, setAskDel] = useState(false), [msg, setMsg] = useState({});
  const say = (k, ok, text) => setMsg((m) => ({ ...m, [k]: { ok, text } }));
  return (<>
    <Head title="Mon profil" text={me.user.email} />
    <div className="prof-grid">
      <form className="panel" onSubmit={async (e) => { e.preventDefault(); const r = await call("/api/me", "PATCH", { action: "profile", ...p }); say("p", r.ok, r.ok ? "Profil enregistré." : r.error); if (r.ok) reload(); }}>
        <h2>Mes informations</h2>
        <label>Nom et prénom<input required minLength={2} maxLength={80} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} autoComplete="name" /></label>
        <label>WhatsApp<input inputMode="tel" maxLength={30} placeholder="+509 …" value={p.whatsapp} onChange={(e) => setP({ ...p, whatsapp: e.target.value })} autoComplete="tel" /></label>
        <p className="small">Votre nom et votre WhatsApp seront déjà remplis dans le formulaire de réservation.</p>
        <button className="btn">Enregistrer</button><Note m={msg.p} /></form>
      <form className="panel" onSubmit={async (e) => { e.preventDefault(); const r = await call("/api/me/password", "POST", pw); say("pw", r.ok, r.ok ? "Mot de passe changé." : r.error); if (r.ok) { setPw({ current: "", next: "" }); reload(); } }}>
        <h2>Mot de passe</h2>
        <label>Mot de passe actuel<input type="password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" /></label>
        <label>Nouveau mot de passe<input type="password" required minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" /></label>
        <button className="btn dark">Changer le mot de passe</button><Note m={msg.pw} /></form>
      <div className="panel danger">
        <h2>Supprimer mon compte</h2>
        {!askDel ? <button className="btn del" onClick={() => setAskDel(true)}>Supprimer mon compte</button> : (
          <form onSubmit={async (e) => { e.preventDefault(); const r = await call("/api/me", "DELETE", { password: del }); if (r.ok) onDeleted(); else say("d", false, r.error); }}>
            <p className="small">Votre compte, vos messages et vos notifications seront supprimés définitivement. Vos réservations restent enregistrées chez le P’tit Coin.</p>
            <label>Confirmez avec votre mot de passe<input type="password" required value={del} onChange={(e) => setDel(e.target.value)} autoComplete="current-password" /></label>
            <div className="row-gap"><button type="button" className="btn ghost" onClick={() => setAskDel(false)}>Annuler</button><button className="btn del">Supprimer définitivement</button></div>
            <Note m={msg.d} /></form>)}
      </div>
    </div>
  </>);
}

function Auth({ onDone, images }) {
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false), [show, setShow] = useState(false);
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await call(mode === "login" ? "/api/users/login" : "/api/users/register", "POST", f);
    setBusy(false); if (!r.ok) return setErr(r.error); onDone();
  }
  return (<div className="auth">
    <section className="auth-visual">
      <Slides images={images} seconds={6} />
      <div className="auth-shade" />
      <div className="auth-copy">
        <a className="auth-brand" href="/">Le P’tit <span>Coin</span></a>
        <p className="auth-tag">Piscine, réunions et fêtes à Fauché, Grand-Goâve.</p>
        <ul className="auth-perks"><li>Suivez vos réservations et l’acompte</li><li>Écrivez-nous directement depuis le site</li><li>Soyez prévenu à chaque confirmation</li></ul>
      </div>
    </section>
    <section className="auth-side">
      <a className="auth-back" href="/">← Retour au site</a>
      <form className="auth-card" onSubmit={submit} key={mode}>
        <h1>{mode === "login" ? "Bon retour parmi nous" : "Créer mon compte"}</h1><span className="rule" />
        <p className="small">{mode === "login" ? "Connectez-vous pour retrouver vos réservations et vos messages." : "Deux minutes pour réserver plus vite et échanger avec nous."}</p>
        <div className="tabs2" role="tablist">
          <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "on" : ""} onClick={() => { setMode("login"); setErr(""); }}>Connexion</button>
          <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "on" : ""} onClick={() => { setMode("signup"); setErr(""); }}>Créer un compte</button></div>
        {mode === "signup" && <label>Nom et prénom<input required value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></label>}
        <label>E-mail<input type="email" required value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" /></label>
        <label>Mot de passe<span className="pw"><input type={show ? "text" : "password"} required minLength={mode === "signup" ? 8 : undefined} value={f.password} onChange={(e) => set("password", e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}>{show ? "Masquer" : "Afficher"}</button></span></label>
        {mode === "login" && <p className="small"><a className="lnk" href="/compte/mot-de-passe-oublie">Mot de passe oublié ?</a></p>}
        <button className="btn auth-go" disabled={busy}>{busy ? "Patientez…" : mode === "login" ? "Se connecter" : "Créer mon compte"}</button>
        {err && <p className="err" role="alert">{err}</p>}
      </form>
    </section>
  </div>);
}
