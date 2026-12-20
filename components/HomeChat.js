"use client";
import { useEffect, useState } from "react";
import Chat from "./Chat";
import "./app-shell.css";

const J = { "Content-Type": "application/json" };
// Bouton flottant « Écrire au P’tit Coin » : rien n'est chargé avant l'ouverture.
export default function HomeChat() {
  const [open, setOpen] = useState(false), [me, setMe] = useState(undefined);
  const check = async () => { const r = await fetch("/api/me").catch(() => null); setMe(r?.ok ? (await r.json()).user : null); };
  useEffect(() => { if (open && me === undefined) check(); }, [open, me]);
  useEffect(() => {
    if (!open) return;
    const k = (e) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [open]);
  return (<>
    <button className={"hc-fab" + (open ? " on" : "")} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="hc-panel">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={open ? "M6 6l12 12M18 6L6 18" : "M4 5h16v11H8l-4 4z"} /></svg>
      <span>{open ? "Fermer" : "Écrire au P’tit Coin"}</span></button>
    {open && (<div className="hc-panel" id="hc-panel" role="dialog" aria-label="Écrire au P’tit Coin">
      {me === undefined && <p className="small hc-wait">Chargement…</p>}
      {me === null && <MiniAuth onDone={check} />}
      {me && <Chat url="/api/messages" deleteUrl={(id) => "/api/messages/" + id} title="Le P’tit Coin" avatar="PC"
        subtitle={`Connecté : ${me.name}`} emptyText="Posez votre question : réservation, prix, disponibilité. Nous vous répondons ici et dans votre espace client." />}
    </div>)}
  </>);
}

function MiniAuth({ onDone }) {
  const [mode, setMode] = useState("login"), [f, setF] = useState({ name: "", email: "", password: "" }), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await fetch(mode === "login" ? "/api/users/login" : "/api/users/register", { method: "POST", headers: J, body: JSON.stringify(f) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r?.ok) return setErr(d.error || (r ? `Erreur du serveur (${r.status}). Réessayez dans un instant.` : "Pas de connexion internet. Vérifiez votre réseau et réessayez."));
    onDone();
  }
  return (<form className="hc-auth" onSubmit={submit}>
    <h2>Écrivez-nous</h2><span className="rule" />
    <p className="small">Pour que nous sachions qui nous écrit et puissions vous répondre, connectez-vous ou créez votre compte.</p>
    <div className="tabs2">
      <button type="button" className={mode === "login" ? "on" : ""} onClick={() => { setMode("login"); setErr(""); }}>Connexion</button>
      <button type="button" className={mode === "signup" ? "on" : ""} onClick={() => { setMode("signup"); setErr(""); }}>Créer un compte</button></div>
    {mode === "signup" && <label>Nom et prénom<input required value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></label>}
    <label>E-mail<input type="email" required value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" /></label>
    <label>Mot de passe<input type="password" required minLength={mode === "signup" ? 8 : undefined} value={f.password} onChange={(e) => set("password", e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
    <button className="btn" disabled={busy} style={{ width: "100%" }}>{busy ? "Patientez…" : mode === "login" ? "Se connecter et écrire" : "Créer mon compte et écrire"}</button>
    {err && <p className="err" role="alert">{err}</p>}
  </form>);
}
