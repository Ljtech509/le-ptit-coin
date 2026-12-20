// Application installable (écran d'accueil du téléphone)
export default function manifest() {
  return {
    name: "Le P’tit Coin Bar-Resto",
    short_name: "P’tit Coin",
    description: "Réservez la piscine, une salle ou votre fête, et échangez avec le P’tit Coin.",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    background_color: "#16130E",
    theme_color: "#16130E",
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Mon compte", url: "/compte", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Gestion", url: "/admin", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
