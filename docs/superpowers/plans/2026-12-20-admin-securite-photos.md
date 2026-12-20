# Admin, sécurité, photos Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Messages depuis l'accueil, réglages admin en base, photos rapides/nettes/modifiables.
**Architecture:** Logique pure testée (`lib/settings-core.js`, `lib/photo-core.js`) ; routes minces ; composants clients `HomeChat`, `AdminSettings`, `PhotoEditor`.
**Tech Stack:** Next 14, Prisma 5, @vercel/blob 0.27 (client upload), next/image, node:test.
**Spec:** docs/superpowers/specs/2026-12-20-admin-securite-photos-design.md

## Global Constraints
- Changer e-mail ou mot de passe admin exige le mot de passe actuel ; 5 essais / 15 min.
- Changer le mot de passe admin supprime toutes les autres sessions admin.
- URL de photo acceptée seulement `https://<x>.public.blob.vercel-storage.com/<slot>/…`.
- Les valeurs Vercel (ADMIN_EMAIL, ADMIN_PASSWORD, NEXT_PUBLIC_WHATSAPP, NEXT_PUBLIC_PHONE) restent le secours tant que la base n'a rien.

## Review Focus
- Admin change son e-mail puis se reconnecte avec le nouvel e-mail via « Mot de passe oublié » → accès (T2).
- Mot de passe actuel faux → 400, rien n'est changé (T1/T2).
- URL de photo d'un autre site → 400 (T1).
- WhatsApp vidé → les boutons WhatsApp disparaissent du site (T1/T3).
- Photo petite (800 px) → repère « Risque d'être floue » (T1).

---
### Task 1: logique pure
**Files:** Create `lib/settings-core.js`, `lib/photo-core.js`, tests `tests/settings.test.mjs`, `tests/photo.test.mjs`.
**Produces:** `effectiveAdmin(row, env): {email, passwordHash|null, plainPassword|null}`; `validateContact({whatsapp, phone}): {ok,data}|{ok:false,error}`; `contactFrom(row, env): {wa, tel}`; `isBlobUrl(url, slot): boolean`; `sharpness(slot, w, h): "ok"|"low"|"unknown"`; `targetSize(w, h, max=2560): {w,h}`.
- [ ] Tests (assertions dans les noms) → FAIL → implémenter → PASS → commit.

### Task 2: base + API
**Files:** `prisma/schema.prisma` (AdminSetting ; SiteMedia.width/height Int?), `lib/settings.js`, `lib/auth.js` (verifyAdmin async), routes `auth/forgot`, `auth/login`, Create `app/api/admin/settings/route.js`, `app/api/admin/media/upload/route.js` (handleUpload), Modify `app/api/admin/media/route.js` (register/replace/revalidate), `lib/media.js`.
- [ ] npm test vert ; build OK ; commit.

### Task 3: site public (contact en base, HomeChat, next/image)
**Files:** `lib/site.js` → `getContact()`, `app/page.js`, `components/Slides.js` (img + next/image), `components/GalleryLoop.js`, Create `components/HomeChat.js`, `next.config.mjs` (remotePatterns), `components/BookingForm.js` (prop wa), `app/compte/page.js` + `CompteClient` (prop wa).
- [ ] Captures 390/1280 ; commit.

### Task 4: gestion (réglages + photos)
**Files:** Create `components/admin/AdminSettings.js`, `components/admin/PhotoEditor.js` ; Modify `components/admin/MediaManager.js`, `app/admin/page.js`, `app/admin/admin.css`.
- [ ] Captures ; commit.
