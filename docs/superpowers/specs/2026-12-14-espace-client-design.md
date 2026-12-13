# Espace client (page « Mon compte ») — design court

Intention : rendre la page compte attrayante et utile pour les clients du P'tit Coin (sur téléphone d'abord).
Approuvé par Louis (« ok fais le ») : les 5 paramètres + le design proposé.

- Bandeau bleu nuit : initiales en rond, « Bonjour <prénom> », membre depuis, compteurs (réservations, non lues).
- Onglets : Réservations | Notifications | Profil.
- Réservations : celles faites en étant connecté (lien userId, PAS par e-mail — l'e-mail n'est pas vérifié). Carte avec bord coloré selon statut, type, date, personnes, acompte / prix, reste à payer, boutons WhatsApp et « Réserver à nouveau » (formulaire pré-choisi sur le même type).
- Notifications : couleur par type (confirmée vert, annulée rouge, autre bleu), bouton « Lu » par notification, « Tout marquer comme lu ».
- Profil : modifier nom + WhatsApp (pré-remplis dans le formulaire de réservation), changer le mot de passe (ancien requis, 8 min, limite d'essais), se déconnecter, supprimer le compte (mot de passe requis ; les réservations restent pour la gestion, sans lien au compte).
- Les notifications de statut ne partent plus que vers le compte lié (userId), plus par e-mail.

Approches : (1) étendre /api/me + nouvelles routes (choisi, suit l'existant) ; (2) pages séparées /compte/reservations… (plus de navigation sur mobile) ; (3) tout côté admin (ne répond pas à la demande).
Non-objectifs : vérification d'e-mail, paiement en ligne, annulation par le client.
