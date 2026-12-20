# Refonte « blanc et or » + diaporamas + messagerie — design

## Intention
Louis veut un site « 10/10 », haut de gamme dès la première seconde, inspiré du logo Le P'tit Coin (blanc et or), et que les clients puissent échanger avec le bar sur le site. Approuvé (« c'est ok ») avec l'option A + B pour les espaces.

## Objectifs (ce que Louis a demandé)
1. Accueil : plusieurs photos d'arrière-plan derrière le titre, en boucle, ajoutées par l'admin (nombre libre).
2. « Un espace pour chaque occasion » : diaporama, un espace à la fois (A) ; chaque espace a plusieurs photos ajoutées par l'admin qui défilent dans sa carte (B).
3. « En images » : toutes les photos de la galerie (nombre libre) passent en boucle, transitions soignées, agrandissement au clic.
4. Page de connexion : vivante (animations d'entrée), allure d'établissement haut de gamme.
5. Espace client : menu à gauche, pro et simple. Rubriques : Réservations, Messages, Notifications, Profil.
6. Gestion admin : menu à gauche. Rubriques : Vue d'ensemble, 4 types, Messages, Notifications, Photos, Déconnexion.
7. Messagerie client ↔ bar : une conversation par client ; envoyer ; supprimer « pour moi » ou « pour tous » (pour tous : seulement ses propres messages ; il reste « Message supprimé »). Notifications des deux côtés.
8. Statuts : en attente, en cours de vérification, confirmée, annulée.
9. Tout le site en blanc et or ; simulation cliquable à la fin.

## Non-objectifs / anti-objectifs
- Pas de messages en temps réel instantané (rafraîchissement ~10 s, gratuit sur Vercel). Pas de pièces jointes. Pas de messages sans compte (anti-spam).
- Ne pas casser les réservations, comptes et sécurité existants. Pas de faux avis, prix ou horaires.
- Anti-objectif : diaporamas qui saccadent, épuisent le quota Blob ou rendent le site lent sur téléphone.

## Contraintes
Next 14 / Prisma / Postgres (prisma db push au build) / Vercel Hobby + Vercel Blob (quota 2 000 opérations avancées / mois : la page publique ne doit jamais appeler list()). Photos actuelles de 330–700 px : le 10/10 dépend de photos ≥ 1600 px fournies par Louis.

## Approches (choix de construction)
1. **Retenue** : photos référencées en base (table SiteMedia : url, emplacement, position) ; diaporamas en CSS (fondu + léger zoom) et défilement natif (scroll-snap) avec un petit script ; messagerie en base avec rafraîchissement périodique. Rapide, gratuit, marche aussi dans la simulation.
2. Bibliothèque de carrousel (Swiper) + Pusher/temps réel : plus lourd, service payant au-delà du gratuit, dépendances.
3. Lister le Blob à chaque affichage : simple mais épuise le quota (rejeté, problème déjà relevé en relecture).

## Ce que Louis a décidé
Blanc et or partout ; A + B ; menus à gauche ; messagerie avec suppression pour moi / pour tous ; 4 statuts ; simulation finale.

## Décisions du builder (proposées dans le message approuvé)
- Couleurs : blanc #FFFFFF, ivoire #FAF7F0, or #C9A227 (dégradé or clair #E9CF7A), encre #16130E ; le bleu seulement dans les photos. Titres : Playfair Display ; texte : Figtree.
- Accueil : fondu enchaîné 1,2 s + zoom lent, 6 s par photo ; titre blanc, « Coin » or, filet doré.
- Espaces : un espace par vue, défilement auto 7 s, flèches, points dorés, glisser au doigt ; photos internes en fondu.
- Galerie : bande qui défile en continu (pause au survol/toucher), clic = plein écran avec flèches.
- Connexion : photo floutée + carte blanche bord doré, apparition douce une fois.
- Menus : barre latérale encre avec logo blanc/or ; sur téléphone, menu qui s'ouvre.
- Admin photos : sections Accueil, chaque espace, Galerie ; ajout, suppression, monter/descendre ; repli sur public/images si vide.
- prefers-reduced-motion : pas de zoom ni de défilement automatique.

## Précisions (relecture du builder, décisions du builder)
- Un seul côté « bar » : `Message.fromAdmin` (vrai = le bar). Notifications admin dans une table `AdminNotification` (titre, texte, lien, lu). Lecture : `readByUser` / `readByAdmin` sur chaque message.
- Statut « en cours de vérification » = clé `verifying` ; le client reçoit une notification comme pour les autres statuts ; les réservations existantes gardent leur statut.
- La simulation = une copie cliquable publiée comme artefact après coup (comme la précédente), pas un mode démo dans le site.
- Photos : même envoi qu'aujourd'hui (Vercel Blob, réduction à 1920 px côté navigateur, 4 Mo max). Pas de limite par emplacement. `SiteMedia` démarre vide ; à la première ouverture de « Photos » dans l'admin, les photos déjà présentes dans le Blob (site/…, gallery/…) sont importées une seule fois.
- Messages : 2 000 caractères max ; 20 messages / 10 min par client ; conservés ; « pour moi » ne masque que la vue de celui qui supprime ; « pour tous » seulement sur ses propres messages ; pas d'e-mail ni de WhatsApp automatique.
