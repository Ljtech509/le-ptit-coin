import { redirect } from "next/navigation";
// La gestion des photos fait maintenant partie de la page Gestion.
export default function Page() { redirect("/admin#photos"); }
