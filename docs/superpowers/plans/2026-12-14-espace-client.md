# Espace client Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Page « Mon compte » refaite avec réservations, notifications par type, profil, mot de passe, suppression.
**Architecture:** Logique pure dans `lib/account-core.js` (testée), routes API minces, page client `app/compte/page.js` + `app/compte/compte.css`.
**Tech Stack:** Next 14, Prisma 5, node:test.
**Spec:** docs/superpowers/specs/2026-12-14-espace-client-design.md

## Global Constraints
- Réservations visibles uniquement via `Reservation.userId` (jamais par e-mail).
- Mot de passe : 8 à 200 caractères ; changement et suppression exigent le mot de passe actuel ; limite 5 essais / 15 min.
- Textes en français.

## Review Focus
- Client non connecté qui réserve → réservation sans userId, aucune erreur (T2).
- Notification « Lu » sur la notification d'un autre utilisateur → rien n'est modifié (T2, updateMany filtré par userId).
- WhatsApp profil invalide (< 8 chiffres) → 400 clair (T1).
- Suppression du compte → réservations conservées (userId SetNull) (T2, schéma).
- Compte sans réservation → onglet vide avec bouton « Réserver » (T3).

---
### Task 1: lib/account-core.js
**Files:** Create `lib/account-core.js`, `tests/account.test.mjs`
**Produces:** `validateProfile(b): {ok,data:{name,whatsapp}}|{ok:false,error}`, `notifKind(title): "ok"|"bad"|"info"`, `money(r): {price,deposit,balance}`, `initials(name): string`.
- [ ] Tests : nom vide → erreur ; whatsapp "123" → erreur ; whatsapp "" → ok null ; notifKind("Réservation confirmée")="ok", ("Réservation annulée")="bad", ("Bienvenue")="info" ; money({price:5000,deposit:2000}).balance=3000 ; initials("paklinho louis jean")="PL".
- [ ] FAIL → implémenter → PASS. Commit.

### Task 2: schéma + API
**Files:** Modify `prisma/schema.prisma` (Reservation.userId String? + relation User onDelete SetNull ; User.whatsapp String?), `app/api/reservations/route.js` (userId si connecté), `app/api/reservations/[id]/route.js` (notification via userId seulement), `app/api/me/route.js` (GET + reservations ; PATCH actions readAll|read|profile ; DELETE avec mot de passe), Create `app/api/me/password/route.js`.
- [ ] `npm test` vert ; `next build` OK. Commit.

### Task 3: page Mon compte
**Files:** Modify `app/compte/page.js`, `app/compte/compte.css`, `components/BookingForm.js` (pré-remplissage nom/WhatsApp/e-mail depuis /api/me).
- [ ] Captures 390 px et 1280 px avec données de démonstration (stub local) ; aucun débordement horizontal. Commit.
