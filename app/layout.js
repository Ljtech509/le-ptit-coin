import "./globals.css";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--display", weight: ["700", "800"] });
const body = Figtree({ subsets: ["latin"], variable: "--body" });
import { siteUrl } from "@/lib/site-url";
export const metadata = {
  metadataBase: siteUrl(),
  title: "Le P’tit Coin Bar-Resto | Piscine, réunions et fêtes à Fauché, Grand-Goâve",
  description: "Bar-resto avec piscine à Fauché, Grand-Goâve (RN2, km 48). Réservez en ligne votre espace : piscine, réunion, anniversaire ou fête.",
  openGraph: { title: "Le P’tit Coin Bar-Resto", description: "Piscine, réunions et fêtes à Fauché, Grand-Goâve. Réservez votre espace en ligne.", images: ["/images/hero.jpg"], locale: "fr_HT", type: "website" },
};
export const viewport = { themeColor: "#062A3B", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }) {
  return (<html lang="fr"><body className={display.variable + " " + body.variable}>{children}</body></html>);
}
