# Application installable + notifications — design court

Approuvé par Louis (« ok », B : admin et clients reçoivent les notifications).

- Téléphone avec « mouvement réduit » : les photos d'accueil changent en fondu, sans zoom.
- Création de compte : vrais messages d'erreur (serveur vs réseau) ; la gestion avertit si SESSION_SECRET manque.
- Application installable (PWA) : manifeste, icônes noir et or, service worker ; bouton « Installer l'application » (Android : invite native ; iPhone : marche à suivre Partager → Sur l'écran d'accueil).
- Notifications push (Web Push, clés VAPID) avec son et bandeau du téléphone, application ouverte ou fermée :
  admin ← nouvelle réservation, nouveau message ; client ← réponse du bar, changement de statut. Toucher → ouvre la bonne page.
- Boutons « Activer les notifications », « Tester », « Couper » (espace client et gestion).
Approches : (1) Web Push standard + table PushSubscription (choisi, gratuit) ; (2) Firebase Cloud Messaging (compte Google, SDK lourd) ; (3) OneSignal (service tiers, données clients chez eux).
Limites dites à Louis : son = son du téléphone ; iPhone seulement après ajout à l'écran d'accueil (iOS 16.4+).
