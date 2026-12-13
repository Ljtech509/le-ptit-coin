import BookingForm from "@/components/BookingForm";
import Gallery from "@/components/Gallery";
import { getSiteImages } from "@/lib/media";
import { WA, TEL, waLink, ADDRESS } from "@/lib/site";
import "./site.css";

// Page statique : régénérée seulement quand une photo change (revalidatePath dans l’admin).

const SPACES = [
  ["piscine", "Espace piscine", "Baignade, transats et soleil, en famille ou entre amis. Le bar est à deux pas."],
  ["reunion", "Réunion / Conférence", "Un cadre calme hors de la ville pour vos réunions, formations et assemblées."],
  ["anniversaire", "Anniversaire", "Gâteau, décoration et musique : on prépare la fête avec vous."],
  ["autre", "Autre événement", "Baptême, sortie de groupe, fête d’entreprise : dites-nous ce que vous imaginez."],
];
const SERVICES = [
  ["Accès piscine", "Pour vous et vos invités, à la journée ou pour l’événement."],
  ["Sonorisation", "Enceintes et micro pour la musique ou les discours."],
  ["Repas / Menu", "Plats préparés sur place, menu à définir ensemble."],
  ["Gâteau", "Gâteau d’anniversaire ou de fête sur commande."],
  ["Tables et chaises", "Installées selon le nombre d’invités."],
  ["Décoration", "Ballons, nappes et décor aux couleurs de votre choix."],
  ["Boissons", "Bar complet : jus, sodas, bières, cocktails."],
  ["Espace privé", "Un coin réservé à votre groupe, sans autre public."],
];
const MAP_Q = encodeURIComponent("Fauché, Grand-Goâve, Haïti");

export default async function Home() {
  const img = await getSiteImages();
  return (<>
    <header className="top"><div className="wrap row">
      <a className="brand" href="#top" aria-label="Le P’tit Coin, accueil">Le P’tit <span>Coin</span></a>
      <nav aria-label="Navigation principale"><a href="#espaces">Espaces</a><a href="#services">Services</a><a href="#galerie">Galerie</a><a href="#contact">Accès</a></nav>
      <a href="/compte" className="acct" aria-label="Mon compte"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg></a>
      <a className="btn sm" href="#reserver">Réserver</a></div></header>

    <main id="top">
      <section className="hero" style={{ "--hero": `url(${img.hero})` }}>
        <div className="wrap hero-in">
          <p className="hero-kicker">Bar-resto avec piscine à Grand-Goâve</p>
          <h1>Le P’tit Coin</h1>
          <p className="hero-lead">Une journée au bord de l’eau, une réunion au calme ou la fête de l’année : réservez votre espace en quelques minutes.</p>
          <div className="hero-cta">
            <a className="btn lg" href="#reserver">Réserver mon espace</a>
            {WA && <a className="btn lg glass" href={waLink("Bonjour Le P’tit Coin, je voudrais des informations.")} target="_blank" rel="noopener noreferrer">Écrire sur WhatsApp</a>}
          </div>
        </div>
        <a className="marker" href="#contact" aria-label="Voir l’accès : Route Nationale 2, kilomètre 48, Fauché">
          <span className="marker-rn">RN 2</span><span className="marker-km">km 48</span><span className="marker-place">Fauché</span></a>
      </section>

      <section id="espaces" className="wrap sec">
        <div className="sec-head"><h2>Un espace pour chaque occasion</h2><p>Les tarifs dépendent de la date, du nombre de personnes et des services choisis. Envoyez votre demande, on vous répond avec un prix précis.</p></div>
        <div className="spaces">{SPACES.map(([id, t, d]) => (
          <article key={id} className={"sp sp-" + id} style={{ "--img": `url(${img[id]})` }}>
            <div className="sp-in"><h3>{t}</h3><p>{d}</p>
              <a className="sp-link" href={`?type=${id}#reserver`}>Demander un devis</a></div></article>))}</div>
      </section>

      <section className="how"><div className="wrap sec">
        <h2>Réserver, comment ça marche</h2>
        <ol className="how-list">
          <li><h3>Vous envoyez votre demande</h3><p>Date, nombre de personnes, services : le formulaire prend deux minutes.</p></li>
          <li><h3>On vous répond sur WhatsApp</h3><p>Nous confirmons la disponibilité et vous donnons le prix.</p></li>
          <li><h3>Vous versez l’acompte</h3><p>En espèces, MonCash ou NatCash. Votre date est alors bloquée.</p></li>
        </ol></div></section>

      <section id="services" className="wrap sec">
        <div className="sec-head"><h2>Services à la carte</h2><p>Choisissez seulement ce dont vous avez besoin.</p></div>
        <ul className="svc">{SERVICES.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
      </section>

      <section id="galerie" className="gal-sec"><div className="wrap sec">
        <h2>En images</h2><Gallery images={img.gallery} /></div></section>

      <section id="reserver" className="book"><div className="wrap sec book-in">
        <div className="book-side"><h2>Réservez votre espace</h2>
          <p>Remplissez les trois étapes. Nous vous recontactons sur WhatsApp pour confirmer le prix et l’acompte.</p>
          <p className="pay">Acompte accepté : espèces, MonCash, NatCash.</p>
          {WA && <a className="btn wa" href={waLink("Bonjour, je voudrais réserver au P’tit Coin.")} target="_blank" rel="noopener noreferrer">Ou réservez par WhatsApp</a>}</div>
        <BookingForm /></div></section>

      <section id="contact" className="wrap sec contact">
        <div><h2>Nous trouver</h2>
          <p className="addr">Route Nationale #2, km 48<br />Fauché, Grand-Goâve</p>
          <div className="contact-cta">
            <a className="btn" href={`https://www.google.com/maps/dir/?api=1&destination=${MAP_Q}`} target="_blank" rel="noopener noreferrer">Itinéraire</a>
            {WA && <a className="btn wa" href={waLink("Bonjour Le P’tit Coin !")} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            {TEL && <a className="btn ghost" href={`tel:${TEL}`}>Appeler</a>}
          </div></div>
        <iframe className="map" title="Carte : Le P’tit Coin à Fauché, Grand-Goâve" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${MAP_Q}&output=embed`} />
      </section>
    </main>

    <footer className="foot"><div className="wrap foot-in">
      <p className="brand">Le P’tit <span>Coin</span></p>
      <p>{ADDRESS}</p>
      <p className="small-foot">© {new Date().getFullYear()} Le P’tit Coin Bar-Resto</p></div></footer>

    <div className="mbar" aria-label="Actions rapides">
      <a className="btn" href="#reserver">Réserver</a>
      {WA && <a className="btn wa" href={waLink("Bonjour Le P’tit Coin, je voudrais des informations.")} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
    </div>
  </>);
}
