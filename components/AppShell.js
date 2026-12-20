"use client";
import { useEffect, useState } from "react";
import "./app-shell.css";

const I = {
  overview: "M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 9h8V3h-8z",
  resa: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  msg: "M4 5h16v11H8l-4 4z",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6",
  photo: "M4 6h16v12H4zM4 15l5-5 4 4 3-3 4 4M15 9.5h.01",
  pool: "M3 17c2 0 2-1.5 4.5-1.5S10 17 12 17s2-1.5 4.5-1.5S19 17 21 17M8 14V5a2 2 0 0 1 4 0M14 14V5a2 2 0 0 1 4 0M8 9h6",
  meet: "M4 18v-1a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v1M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  cake: "M4 20h16M5 20v-7h14v7M12 13V9M12 6.5c.8 0 1.2-.7 1.2-1.3S12 3 12 3s-1.2 1.6-1.2 2.2.4 1.3 1.2 1.3",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  out: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  site: "M3 12l9-8 9 8M5 10v10h14V10",
};
export const Icon = ({ name }) => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={I[name] || I.star} /></svg>);

// Coquille commune (espace client et gestion) : menu à gauche, menu escamotable sur téléphone.
export default function AppShell({ items, active, onSelect, footer, subtitle, children }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  const cur = items.find((i) => i.key === active);
  return (
    <div className={"shell" + (open ? " open" : "")}>
      <aside className="sh-side" aria-label="Menu">
        <a className="sh-brand" href="/">Le P’tit <span>Coin</span></a>
        {subtitle && <p className="sh-sub">{subtitle}</p>}
        <nav className="sh-nav">
          {items.map((it) => it.sep ? <p key={it.key} className="sh-sep">{it.label}</p> : (
            <button key={it.key} className={it.key === active ? "on" : ""} aria-current={it.key === active ? "page" : undefined}
              onClick={() => { onSelect(it.key); setOpen(false); scrollTo(0, 0); }}>
              <Icon name={it.icon} /><span>{it.label}</span>{it.badge > 0 && <b>{it.badge > 99 ? "99+" : it.badge}</b>}
            </button>))}
        </nav>
        <div className="sh-foot">{footer}</div>
      </aside>
      <div className="sh-scrim" onClick={() => setOpen(false)} />
      <div className="sh-main">
        <header className="sh-top">
          <button className="sh-burger" onClick={() => setOpen(true)} aria-label="Ouvrir le menu"><span /><span /><span /></button>
          <strong>{cur?.label}</strong>
          <a className="sh-brand sm" href="/">Le P’tit <span>Coin</span></a>
        </header>
        <main className="sh-content">{children}</main>
      </div>
    </div>
  );
}
