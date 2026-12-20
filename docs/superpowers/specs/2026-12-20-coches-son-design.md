# Coches des messages + son dans la conversation — design court
Approuvé par Louis (« ok »).
- ✓ gris envoyé ; ✓✓ gris reçu (notification arrivée sur l'appareil, ou espace client / gestion ouvert) ; ✓✓ or lu (conversation ouverte). Sous ses propres messages seulement, client et admin. Mise à jour par le rafraîchissement existant (~10 s).
- Son court joué par le site quand un message de l'autre arrive pendant que la conversation est ouverte ; vibration plus marquée dans les notifications.
- Le son des notifications téléphone reste celui du système (réglages du téléphone).
Approche : 2 booléens « reçu » sur Message (deliveredToUser / deliveredToAdmin) + route /api/messages/delivered appelée par le service worker et marquage à l'ouverture de l'espace client / de la gestion. Alternative rejetée : temps réel (WebSocket) payant sur Vercel.
