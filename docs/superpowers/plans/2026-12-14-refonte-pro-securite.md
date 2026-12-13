# Refonte pro + sécurité Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Site public premium + 7 failles corrigées + photos admin persistantes sur Vercel.
**Architecture:** On garde Next 14 / Prisma. Logique de sécurité pure dans `lib/` (testée avec `node --test`), routes API minces qui l'appellent. Photos via `@vercel/blob` derrière `lib/media.js`, repli `/public/images`.
**Tech Stack:** Next 14.2, React 18, Prisma 5 (Postgres), @vercel/blob, node:test.
**Spec:** docs/superpowers/specs/2026-12-14-refonte-pro-securite-design.md

## Global Constraints
- Textes en français. Aucun faux avis, aucun prix inventé (« Sur devis »).
- Mot de passe : 8 caractères minimum.
- En production, démarrer sans `SESSION_SECRET` (≥ 32 caractères) = erreur explicite, jamais de valeur par défaut.
- Limites : connexion admin/utilisateur 5 essais / 15 min par IP+e-mail ; réservation 5 / heure par IP ; inscription et oubli 5 / heure par IP.

## Review Focus
- Formulaire envoyé avec le champ piège rempli → répond OK sans rien enregistrer (test T2).
- Date de réservation passée ou mal formée → 400 avec message clair (test T2).
- Nom client contenant `<script>` → échappé dans l'e-mail (test T1).
- Blob non configuré → l'admin affiche « Stockage photos non configuré » au lieu de planter (test T4).
- Déconnexion admin → l'ancien jeton est refusé (test T3).

---
### Task 1: lib/security.js — secret, escape, IP
**Files:** Create `lib/security.js`, `tests/security.test.mjs`; Modify `lib/auth.js`, `lib/users.js`, `lib/mail.js`, `app/api/auth/forgot/route.js`
**Produces:** `getSecret(): string` (throws in production if missing/<32), `escapeHtml(s): string`, `clientIp(req): string`.
- [ ] Test: `escapeHtml('<b>"x"&</b>') === '&lt;b&gt;&quot;x&quot;&amp;&lt;/b&gt;'`; `getSecret()` throws when NODE_ENV=production and SESSION_SECRET unset.
- [ ] Run `node --test tests/` → FAIL. Implement. Run → PASS. Remplacer `|| "dev"` partout par `getSecret()`, échapper `user.name` dans le HTML de forgot. Commit.

### Task 2: validation + anti-spam + limites (schéma RateLimit)
**Files:** Create `lib/validate.js`, `lib/ratelimit.js`, `tests/validate.test.mjs`; Modify `prisma/schema.prisma` (model `RateLimit { key String @id; count Int; resetAt DateTime }`), routes reservations POST, users/register, users/login, auth/forgot, auth/login, auth/reset.
**Produces:** `validateReservation(body, today: string): {ok:true,data}|{ok:false,error}`; `async rateLimit(key, max, windowMs): boolean`.
- [ ] Test: date `"2020-01-01"` avec today `"2026-12-14"` → error ; `payMode:"bitcoin"` → error ; email invalide → error ; heure `"25:00"` → error ; adults 600 → error ; corps valide → ok avec champs tronqués.
- [ ] FAIL → implémenter → PASS. Champ piège `website` : si rempli, répondre `{id:"ok"}` sans écrire. Mot de passe 8 min. Commit.

### Task 3: sessions admin révocables
**Files:** Modify `prisma/schema.prisma` (model `AdminSession { id String @id @default(cuid()); tokenHash String @unique; expiresAt DateTime }`), `lib/auth.js`, toutes les routes qui appellent `isAdmin` (deviennent `await isAdmin(req)`), `app/api/auth/logout/route.js`.
**Produces:** `async createAdminSession(): string`, `async isAdmin(req): boolean`, `async revokeAdmin(req): void`; jeton aléatoire 32 octets, stocké haché, 30 jours.
- [ ] Vérif : `grep -rn "isAdmin(req)" app | grep -v await` → vide. Comparaison mot de passe admin en temps constant (`lib/security.js` `safeEqual`). Commit.

### Task 4: photos persistantes (Vercel Blob)
**Files:** Create `lib/media.js`; Modify `app/api/admin/media/route.js`, `app/page.js`, `app/admin/media/page.js`, `package.json` (+`@vercel/blob`).
**Produces:** `async getSiteImages(): {hero,piscine,reunion,anniversaire,autre: string, gallery: string[]}`; `blobEnabled(): boolean`. Chemins blob `site/<slot>.jpg`, `gallery/<nom>`. Page d'accueil `revalidate = 60`.
- [ ] Sans `BLOB_READ_WRITE_TOKEN` : GET média renvoie `{configured:false}` et l'admin affiche le message ; l'accueil utilise `/images/...`. Commit.

### Task 5: refonte visuelle du site public
**Files:** Modify `app/page.js`, `app/globals.css`, `app/layout.js` (metadata OG, viewport, themeColor); Create `components/Gallery.js` (lightbox client), `components/BookingForm.js` (3 étapes : Votre événement → Services → Vos coordonnées + récap), `components/StickyBar.js`.
- [ ] Sections : en-tête, hero, bandeau atouts, espaces « Sur devis », pourquoi nous choisir, services, galerie, réservation, carte Maps + itinéraire, pied de page. WhatsApp flottant si `NEXT_PUBLIC_WHATSAPP`.
- [ ] Vérif : build OK, capture 390px et 1280px. Commit.

### Task 6: en-têtes de sécurité + vérification finale
**Files:** Create `next.config.mjs` (X-Frame-Options DENY, nosniff, Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy, HSTS) ; Modify `README.md` (variables : SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, BLOB_READ_WRITE_TOKEN, NEXT_PUBLIC_WHATSAPP, NEXT_PUBLIC_PHONE).
- [ ] `node --test tests/` PASS ; `next build` PASS ; revue complète de la branche. Commit.
