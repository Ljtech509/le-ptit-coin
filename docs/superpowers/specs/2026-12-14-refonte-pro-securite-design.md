# Refonte pro + sécurité — Le P'tit Coin (design court)

## Intention
Louis veut un site « le plus professionnel, attirant et attrayant » possible, sans failles, avec une analyse complète. Public : clients haïtiens sur téléphone Android qui veulent voir le lieu et réserver vite.

## Objectifs
- Design premium tropical (on garde l'identité : bleu lagon, navy, corail, mangue ; polices actuelles) : hero plein écran avec WhatsApp, barre « Réserver » collante sur mobile, bouton WhatsApp flottant, cartes d'espaces « sur devis », « Pourquoi nous choisir », galerie avec agrandissement plein écran, formulaire en 3 étapes + récapitulatif, carte Google Maps + itinéraire, pied de page complet.
- Corriger les 7 problèmes de l'analyse : secret obligatoire, limitation des essais (DB), sessions admin révocables (DB), anti-spam (champ piège + limite), validation stricte, échappement HTML des e-mails, en-têtes de sécurité, mot de passe 8 caractères min.
- Photos admin persistantes sur Vercel via Vercel Blob (repli sur /public/images si non configuré).
## Non-objectifs
- Pas de faux avis clients (interdit : avis inventés présentés comme vrais). Pas de prix inventés (« sur devis »). Pas d'app mobile ici.
## Approches
1. Retouche dans le projet Next.js existant (choisie) — garde base, comptes, admin.
2. Refaire sur un template/CMS — perd l'existant. 3. Retouches CSS seules — ne corrige ni sécurité ni photos.
## Contraintes
Next 14 app router, Prisma/Postgres (Neon), Vercel Hobby gratuit. Livraison : zip/commit, Louis pousse.
## Laissé au builder
Détails visuels, structure des composants.
