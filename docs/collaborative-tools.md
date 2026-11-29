# Roulettes et Planning Poker

## Fonctionnement
- Roulettes gratuites sans compte, données locales distinctes pour Daily et Rétro.
- Les historiques anciens sont répartis selon leur champ mode. Les anciennes exclusions non attribuables ne sont pas migrées.
- Connexion optionnelle via Firebase : profils et historiques séparés par UID et cérémonie, API serveur protégée. Import explicite de la liste locale si aucun profil distant n'existe. La liste brute peut contenir des emails ; le bouton Copier la liste ne copie que les noms affichés. Lien de roulette sans données personnelles.
- Poker : création d'une session avec code aléatoire de 12 caractères hexadécimaux, lien /p/CODE, invitation par lien ou code, compte vérifié ou pseudo, jeton individuel aléatoire conservé en sessionStorage et stocké haché côté serveur.
- Les votes des autres membres ne sont pas transmis avant révélation. Actions de facilitation réservées à l'hôte ; transactions Firestore, numéro de tour anti-vote tardif, estimation confirmée explicitement. Synchronisation par interrogation du serveur toutes les 2 secondes (pas WebSocket), chronomètre fondé sur l'échéance serveur. Mode démo hors ligne conservé.
- Limites V0 : 40 participants, 50 estimations par session, expiration après 7 jours sans action ; présence sans heartbeat (départ explicite, reconnexion sur le même onglet). Sauvegarde roulette par instantané, dernier enregistrement gagne en cas de modifications simultanées depuis deux appareils.

## Configuration
- Utiliser le backend Express (npm start après npm run build), pas Vite seul. En dev, démarrer Express sur 8080 avec ADC et les variables requises, et définir TOOLS_API_PROXY=http://127.0.0.1:8080 avant npm run dev.
- PORTAL_ORIGIN doit correspondre exactement à l'origine publique, y compris en préproduction. Les URL /p/CODE sont servies par Express et le fallback SPA en développement.
- TOOLS_DATABASE_ID optionnel (défaut SSO_DATABASE_ID) : Firestore nommé, accès serveur uniquement. Ne pas réutiliser les bases des jeux ni du back-office. Configurer les règles deny-all client et TTL sur poker_rooms.expiresAt. Accès IAM minimum via ADC, aucun secret de service dans GitHub.
- Auth Firebase facultative pour les invités Poker et les roulettes locales, obligatoire pour la sauvegarde des roulettes.
- Ne pas utiliser les données de production pour la recette. Le fichier source de démonstration a été conservé sur demande.

## Recette
1. Daily et Rétro : listes, exclusions et historique séparés, rechargement, doublons, copie sans email, échec clipboard.
2. Connecter un compte et enregistrer une liste / historique ; vérifier depuis un autre navigateur et vérifier qu'un autre compte ne voit pas ces données.
3. Créer une session Poker en invité, ouvrir le lien sur deux appareils distincts ; voter simultanément, vérifier le secret des votes et les droits de l'hôte.
4. Tester changement de mode, nouveau tour, estimation validée, chronomètre, reconnexion, départ et expiration.
5. Vérifier la connexion par compte et retour à l'outil ; vérifier la route courte et la configuration CORS/SSO existante.
6. Tester la compilation Docker et les règles Firestore dans une base de recette avant fusion/déploiement.
