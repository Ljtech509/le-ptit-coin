import "./globals.css";
import { Playfair_Display, Figtree } from "next/font/google";
const display = Playfair_Display({ subsets: ["latin"], variable: "--display", weight: ["600", "700"] });
const body = Figtree({ subsets: ["latin"], variable: "--body" });
import { siteUrl } from "@/lib/site-url";
import RegisterSW from "@/components/RegisterSW";
export const metadata = {
  metadataBase: siteUrl(),
  title: "Le P’tit Coin Bar-Resto | Piscine, réunions et fêtes à Fauché, Grand-Goâve",
  description: "Bar-resto avec piscine à Fauché, Grand-Goâve (RN2, km 48). Réservez en ligne votre espace : piscine, réunion, anniversaire ou fête.",
  openGraph: { title: "Le P’tit Coin Bar-Resto", description: "Piscine, réunions et fêtes à Fauché, Grand-Goâve. Réservez votre espace en ligne.", images: ["/images/hero.jpg"], locale: "fr_HT", type: "website" },
  appleWebApp: { capable: true, title: "P’tit Coin", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};
export const viewport = { themeColor: "#16130E", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }) {
  return (<html lang="fr"><body className={display.variable + " " + body.variable}>{children}<RegisterSW /></body></html>);
}
