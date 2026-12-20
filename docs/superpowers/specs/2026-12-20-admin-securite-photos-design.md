# Messages depuis l'accueil, réglages admin, photos rapides et nettes — design

Approuvé par Louis (« oui » = A + B et le design proposé).

## Objectifs
1. Accueil : bouton doré flottant « Écrire au P’tit Coin » → fenêtre de discussion ; sans compte : connexion / création de compte dans la fenêtre, puis discussion. Arrive dans Gestion → Messages (nom, e-mail, WhatsApp du client).
2. Gestion → « Informations personnelles et sécurité » : e-mail de connexion (mot de passe actuel requis), mot de passe (ancien requis, 8 min, déconnecte les autres appareils), WhatsApp et téléphone affichés sur le site, « Déconnecter les autres appareils ».
3. Photos : envoi direct au stockage (pas via le serveur), 3 à la fois, progression ; Remplacer, Recadrer/Tourner, ↑ ↓, Supprimer ; repère de netteté (taille en pixels).
4. Netteté : réduction à 2560 px qualité 0,9 (originale gardée si déjà ≤ 2560 px et ≤ 3 Mo en JPEG/WebP) ; zoom animé adouci (1,04) ; avertir si trop petite.
5. Vitesse : images du site servies à la bonne taille par appareil (next/image), première photo prioritaire, les autres en différé ; la discussion de l'accueil ne charge rien avant l'ouverture.

## Non-objectifs
Rendre nette une photo déjà petite ; plusieurs comptes admin ; temps réel instantané.

## Approches
1. Retenue : réglages en base (table AdminSetting, valeurs Vercel en secours), envoi direct `@vercel/blob/client` + enregistrement en base, next/image avec motifs distants Blob, éditeur de recadrage maison (canvas).
2. Garder les variables Vercel (l'admin ne peut rien changer lui-même) — ne répond pas à la demande.
3. Bibliothèque de recadrage (react-easy-crop) — dépendance de plus pour un besoin simple.

## Décisions du builder
- Mot de passe admin haché (même méthode que les clients) ; e-mail et WhatsApp en clair ; tout changement d'e-mail ou de mot de passe exige le mot de passe actuel, limité à 5 essais / 15 min.
- L'URL envoyée par le navigateur est acceptée seulement si elle vient du stockage Blob (`*.public.blob.vercel-storage.com`) et du bon dossier.
- Formats de recadrage : Accueil 16:9, Espaces 3:2, Galerie 4:5, ou Libre (original).
- Repère de netteté : Accueil ≥ 1600 px de large ; Espaces et Galerie ≥ 1200 px sur le grand côté.
