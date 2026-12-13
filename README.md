# Le P’tit Coin Bar-Resto — site + gestion

## Variables à remplir sur Vercel (Settings → Environment Variables)
Voir `.env.example`. Obligatoires : `DATABASE_URL`, `SESSION_SECRET` (32 caractères minimum ; sans elle, la connexion admin et les comptes clients renvoient une erreur), `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
Recommandées : `NEXT_PUBLIC_WHATSAPP` (boutons WhatsApp), `NEXT_PUBLIC_SITE_URL`, `GMAIL_USER` + `GMAIL_APP_PASSWORD`.

## Photos modifiables depuis l’admin
Vercel → ton projet → **Storage → Create → Blob** → connecte-le au projet → **Redeploy**.
Ensuite : icône compte → accès gestion → « Gestion des photos ».
Sans stockage Blob, le site utilise les photos de `public/images/` (hero, piscine, reunion, anniversaire, autre, puis galerie `gallery-*.jpg` ou `g1.jpg`…).

## Sur ton PC
`npm install`, copie `.env.example` en `.env`, remplis-le, puis `npm run dev` → http://localhost:3000
Tests : `npm test`

## Sécurité en place
Sessions admin en base (la déconnexion coupe l’accès), 5 essais de connexion par 15 min, anti-spam sur les réservations, validation des formulaires, e-mails protégés contre l’injection, en-têtes de sécurité, mots de passe de 8 caractères minimum.

## App mobile (à venir)
`POST /api/auth/login` avec `{ email, password }` admin renvoie un jeton (`Authorization: Bearer ...`).
