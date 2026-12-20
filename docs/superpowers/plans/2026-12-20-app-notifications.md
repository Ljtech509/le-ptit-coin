# App + notifications Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PWA installable + Web Push admin/clients + fondu sur mouvement réduit + erreurs claires.
**Architecture:** `lib/push-core.js` (pur, testé), `lib/push.js` (web-push), routes `/api/push/*`, `public/sw.js`, composants `PushControls`, `RegisterSW`, `app/manifest.js`.
**Tech Stack:** Next 14, Prisma 5, web-push 3.6.7, node:test.
**Spec:** docs/superpowers/specs/2026-12-20-app-notifications-design.md

## Global Constraints
- S'abonner en admin exige une session admin ; en client, une session client.
- Sans clés VAPID : aucune erreur, boutons masqués, rien n'est envoyé.
- Abonnement expiré (404/410) supprimé automatiquement.

## Review Focus
- Abonnement avec un endpoint non https → 400 (T1).
- Client tente de s'abonner comme admin → refusé (T2).
- Clés VAPID absentes → site normal, pas de bouton (T2/T3).
- Notification envoyée pendant qu'un message échoue → la réponse API reste OK (T2).
- Mouvement réduit → fondu sans zoom (T3).

---
### Task 1: logique pure — `lib/push-core.js`: `validSubscription(sub)`, `pushPayload(kind, data)` ; tests `tests/push.test.mjs`. Commit.
### Task 2: base + envoi — schéma PushSubscription ; `lib/push.js` (`notifyAdmins`, `notifyUser`) ; routes `/api/push/key`, `/api/push/subscribe` (POST/DELETE), `/api/push/test` ; branchements réservation, messages, statut ; erreurs claires inscription/connexion ; avertissement SESSION_SECRET. Commit.
### Task 3: PWA + interface — `app/manifest.js`, icônes, `public/sw.js`, `RegisterSW`, `PushControls` (gestion, espace client, accueil), fondu sur mouvement réduit. Captures. Commit.
