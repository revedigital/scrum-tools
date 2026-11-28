# Scrum Tools V0 — portail commun
Portail autonome dans son dépôt officiel revedigital/scrum-tools. Les deux jeux restent indépendants. Ne pas déployer sur une instance publique tant que les tests d'intégration et les contrôles WebSocket des deux jeux ne sont pas validés.

## Lancement
- Installer les dépendances dans ce dossier.
- Renseigner les variables VITE_FIREBASE_* avec la configuration publique du projet Firebase existant.
- Construire : npm run build.
- Configurer les variables serveur de .env.example dans l'environnement du service (pas dans le bundle). Node ne charge pas automatiquement .env avec la commande start.
- Configurer Application Default Credentials et un compte de service minimal autorisé à vérifier les jetons, signer les jetons Firebase personnalisés et écrire dans la base SSO dédiée.
- Activer une politique TTL Firestore sur sso_codes.expiresAt. Aucun accès client à cette collection.
- Configurer les origines HTTPS exactes des deux jeux et du portail, les domaines autorisés Firebase et les fournisseurs OAuth. Aucun domaine n'est supposé dans le code.
- Démarrer : npm start. Les tests unitaires locaux : npm test.

## Flux SSO
Le client jeu crée un secret PKCE et un état aléatoire propres à son onglet, puis redirige vers le portail. Le portail vérifie l'email et transmet le jeton Firebase au backend. Celui-ci vérifie le jeton, produit un code à usage unique de 60 s, stocke uniquement son empreinte et redirige vers l'URL de jeu configurée. Le jeu valide l'état et échange le code + secret contre un jeton Firebase personnalisé, puis ouvre la session locale. Pas de jeton Firebase dans l'URL.
Les comptes existants utilisent leur UID Firebase. Les droits administratifs restent spécifiques aux jeux; aucun droit n'est attribué par le portail.

## Limites / recette obligatoire
Le flux n'est pas encore validé contre Firebase ni déployé. Tester code expiré, réutilisation, concurrence, état incorrect, origine interdite, utilisateur désactivé et email non vérifié. Le limiteur mémoire doit être adapté à l'infrastructure multi-instance/proxy. Prévoir une base de préproduction distincte. La déconnexion globale et la révocation des sessions locales restent à développer. Les serveurs multijoueurs existants doivent vérifier le jeton Firebase et les autorisations avant toute mise en service publique. Les boutons affichent « Lancer la rétro ». Les visuels sont des placeholders CSS originaux, non les assets propriétaires des jeux.

## Domaines confirmés
Portail : https://scrum-tools.fr/ ; Duke : https://duke.scrum-tools.fr/ ; GTA : https://gta.scrum-tools.fr/. Les DNS, certificats TLS, domaines autorisés Firebase et services Cloud Run restent à configurer avant activation. Le paramètre `sso_start=1` force la sélection de l'identité du portail lors du lancement d'une rétro. Ne pas utiliser les origines de production pour la recette.
