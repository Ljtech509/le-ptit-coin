"use client";
import { useEffect } from "react";
// L'en-tête est transparent sur la photo d'accueil, puis blanc quand on fait défiler.
export default function HeaderScroll() {
  useEffect(() => {
    const h = document.querySelector(".top");
    const on = () => h && h.classList.toggle("solid", scrollY > 40);
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return null;
}
