"use client";
import { useEffect, useState } from "react";
const SV = ["Accès piscine", "Sonorisation", "Repas / Menu", "Gâteau", "Tables et chaises", "Décoration", "Boissons", "Espace privé"];
const TY = [["piscine", "Espace piscine"], ["reunion", "Réunion / Conférence"], ["anniversaire", "Anniversaire"], ["autre", "Autre événement"]];
const PAY = { cash: "Espèces", moncash: "MonCash", natcash: "NatCash" };
const STEPS = ["Votre événement", "Services", "Vos coordonnées"];
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Port-au-Prince" }).format(new Date());
const fmt = (d) => d ? new Date(d + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";

export default function BookingForm({ wa = "" }) {
  const [f, setF] = useState({ type: "piscine", adults: 1, kids: 0, services: [], payMode: "cash", website: "" });
  const [minDate, setMinDate] = useState(""), [step, setStep] = useState(0), [state, setState] = useState("idle"), [err, setErr] = useState("");
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const toggle = (s) => set("services", f.services.includes(s) ? f.services.filter((x) => x !== s) : [...f.services, s]);
  useEffect(() => setMinDate(today()), []);
  // Client connecté : nom, WhatsApp et e-mail déjà remplis
  useEffect(() => {
    fetch("/api/me").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (d?.user) setF((o) => ({ ...o, name: o.name || d.user.name, whatsapp: o.whatsapp || d.user.whatsapp || "", email: o.email || d.user.email }));
    }).catch(() => {});
  }, []);
  useEffect(() => {
    const pick = () => { const t = new URLSearchParams(location.search).get("type") || location.hash.split("type=")[1]; if (TY.some(([v]) => v === t)) set("type", t); };
    const ev = (e) => { if (TY.some(([v]) => v === e.detail)) { set("type", e.detail); setStep(0); } };
    pick(); addEventListener("hashchange", pick); addEventListener("ptc:type", ev);
    return () => { removeEventListener("hashchange", pick); removeEventListener("ptc:type", ev); };
  }, []);

  function next(e) {
    e.preventDefault(); setErr("");
    if (!e.currentTarget.reportValidity()) return;
    if (step < 2) { setStep(step + 1); return; }
    submit();
  }
  async function submit() {
    setState("loading");
    const r = await fetch("/api/reservations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) { setState("done"); return; }
    setState("idle"); setErr(d.error || "Connexion impossible. Vérifiez votre internet et réessayez.");
    if (/date|personnes|heure|type/i.test(d.error || "")) setStep(0);
  }

  if (state === "done") {
    const msg = encodeURIComponent(`Bonjour Le P’tit Coin, je viens d’envoyer une demande de réservation : ${f.name}, ${TY.find(([v]) => v === f.type)[1]}, le ${fmt(f.date)}.`);
    return (<div className="bk done" role="status"><h3>Demande envoyée, merci {f.name} !</h3>
      <p>Nous vous répondons sur WhatsApp au {f.whatsapp} pour confirmer le prix et l’acompte. La réservation est confirmée après versement de l’acompte.</p>
      {wa && <a className="btn wa" href={`https://wa.me/${wa}?text=${msg}`} target="_blank" rel="noopener noreferrer">Envoyer un message WhatsApp</a>}</div>);
  }
  return (
    <form className="bk" onSubmit={next} noValidate={false}>
      <ol className="bk-steps" aria-label="Étapes">{STEPS.map((s, n) => (
        <li key={s} className={n === step ? "on" : n < step ? "past" : ""} aria-current={n === step ? "step" : undefined}><span>{n + 1}</span>{s}</li>))}</ol>

      {step === 0 && (<div className="bk-body">
        <fieldset className="types"><legend>Type d’événement</legend>
          {TY.map(([v, l]) => (<label key={v} className={f.type === v ? "type on" : "type"}>
            <input type="radio" name="type" value={v} checked={f.type === v} onChange={() => set("type", v)} />{l}</label>))}</fieldset>
        <div className="grid">
          <label>Date<input type="date" required min={minDate || undefined} value={f.date || ""} onChange={(e) => set("date", e.target.value)} /></label>
          <div className="pair">
            <label>Arrivée<input type="time" value={f.arrive || ""} onChange={(e) => set("arrive", e.target.value)} /></label>
            <label>Départ<input type="time" value={f.depart || ""} onChange={(e) => set("depart", e.target.value)} /></label></div>
          <label>Adultes<input type="number" required min="1" max="500" value={f.adults} onChange={(e) => set("adults", e.target.value)} /></label>
          <label>Enfants<input type="number" min="0" max="500" value={f.kids} onChange={(e) => set("kids", e.target.value)} /></label>
        </div></div>)}

      {step === 1 && (<div className="bk-body">
        <p className="lbl" id="sv-l">Ce dont vous avez besoin (facultatif)</p>
        <div className="chips" role="group" aria-labelledby="sv-l">{SV.map((s) => (
          <button type="button" key={s} aria-pressed={f.services.includes(s)} className={f.services.includes(s) ? "chip on" : "chip"} onClick={() => toggle(s)}>{s}</button>))}</div>
        <label>Demandes particulières<textarea rows="3" maxLength={1000} placeholder="Ex. : gâteau pour 30 personnes, musique à partir de 15 h…" value={f.notes || ""} onChange={(e) => set("notes", e.target.value)} /></label>
      </div>)}

      {step === 2 && (<div className="bk-body">
        <div className="grid">
          <label>Nom et prénom<input required minLength={2} maxLength={120} autoComplete="name" value={f.name || ""} onChange={(e) => set("name", e.target.value)} /></label>
          <label>WhatsApp<input required inputMode="tel" autoComplete="tel" placeholder="+509 …" minLength={8} maxLength={30} value={f.whatsapp || ""} onChange={(e) => set("whatsapp", e.target.value)} /></label>
          <label>Autre téléphone (facultatif)<input inputMode="tel" maxLength={30} value={f.phone || ""} onChange={(e) => set("phone", e.target.value)} /></label>
          <label>E-mail (facultatif)<input type="email" maxLength={160} autoComplete="email" value={f.email || ""} onChange={(e) => set("email", e.target.value)} /></label>
          <label>Acompte payé par<select value={f.payMode} onChange={(e) => set("payMode", e.target.value)}>{Object.entries(PAY).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        </div>
        <label className="hp" aria-hidden="true">Site web<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} /></label>
        <dl className="recap">
          <dt>Événement</dt><dd>{TY.find(([v]) => v === f.type)[1]}</dd>
          <dt>Date</dt><dd>{fmt(f.date)}{f.arrive ? `, de ${f.arrive}` : ""}{f.depart ? ` à ${f.depart}` : ""}</dd>
          <dt>Personnes</dt><dd>{f.adults} adulte(s){+f.kids ? `, ${f.kids} enfant(s)` : ""}</dd>
          <dt>Services</dt><dd>{f.services.length ? f.services.join(", ") : "Aucun"}</dd>
        </dl>
        <p className="small">Le prix vous est communiqué sur WhatsApp. La réservation est confirmée après versement de l’acompte ; toute modification doit être signalée à l’avance.</p>
      </div>)}

      {err && <p className="err" role="alert">{err}</p>}
      <div className="bk-nav">
        {step > 0 && <button type="button" className="btn ghost" onClick={() => { setErr(""); setStep(step - 1); }}>Retour</button>}
        <button className="btn" disabled={state === "loading"}>{step < 2 ? "Continuer" : state === "loading" ? "Envoi…" : "Envoyer ma demande"}</button>
      </div>
    </form>);
}
