"use client";
import { useEffect } from "react";
// Enregistre le service worker (notifications + installation de l'application)
export default function RegisterSW() {
  useEffect(() => { if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []);
  return null;
}
