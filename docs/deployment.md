# Déploiement Scrum Tools V0

## Architecture
- Portail : scrum-tools.fr.
- Applications : duke.scrum-tools.fr et gta.scrum-tools.fr.
- Projet Firebase existant : scrum-tools-515607.
- Base Firestore SSO dédiée : à créer en Europe, distincte des bases des jeux.
- Services indépendants. Préproduction isolée, sans modifier la production existante.

## Avant tout déploiement
1. Créer une base Firestore SSO dédiée et appliquer firestore.rules uniquement à cette base (jamais aux bases des jeux). Configurer TTL sur sso_codes.expiresAt.
2. Préparer un compte de service Cloud Run avec les seuls droits nécessaires : vérification/révocation Firebase Auth selon opérations, signature de custom tokens, accès aux documents SSO. Utiliser ADC, pas de clé JSON dans le dépôt. Examiner le périmètre IAM effectif.
3. Vérifier la configuration Firebase publique du portail et autoriser les domaines exacts dans Firebase Auth ; vérifier les fournisseurs OAuth.
4. Générer et committer un package-lock.json validé, puis lancer npm test et npm run build. Le Dockerfile accepte provisoirement npm install tant que le lockfile manque.
5. Construire l'image avec les quatre arguments VITE_FIREBASE_* (identifiants publics client, pas de secrets).
6. Configurer à l'exécution PORTAL_ORIGIN, DUKE_URL, GTA_URL, SSO_DATABASE_ID et le compte de service. Utiliser des adresses de staging pour la recette.
7. Tester l'authentification, les comptes existants, le changement de compte, les redirections, les callbacks malformés et rejoués, la révocation et les erreurs réseau.
8. Déployer ensuite les branches de raccordement des deux jeux en préproduction. Vérifier les UID autorisés, les droits serveur et la fermeture du WebSocket à la déconnexion.
9. Configurer DNS et TLS uniquement avec les cibles fournies par le service d'hébergement. Ne pas remplacer des enregistrements existants sans inventaire.

## Conditions bloquantes
Pas de mise en production ni de communication publique avant recette de bout en bout, déconnexion globale, tests WebSocket, contrôle de la confidentialité et revue des permissions. La version actuelle est destinée à une seule équipe interne autorisée par jeu. Pas de commercialisation ni d'abonnements à ce stade. Le portail n'est pas encore un système d'entitlements ; le catalogue ne constitue pas un contrôle d'accès.
