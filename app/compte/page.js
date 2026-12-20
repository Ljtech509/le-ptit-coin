import { getSiteImages } from "@/lib/media";
import { getContact } from "@/lib/settings";
import CompteClient from "@/components/compte/CompteClient";

export const metadata = { title: "Mon compte | Le P’tit Coin" };
// Les photos d'accueil servent de fond animé à la page de connexion.
export default async function Page() {
  const [img, c] = await Promise.all([getSiteImages(), getContact()]);
  return <CompteClient images={img.hero} wa={c.wa} />;
}
