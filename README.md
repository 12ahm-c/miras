# MIRAS — Simulations interactives étudiantes

L’interface est disponible en anglais et en arabe. L’anglais est la langue initiale; le bouton de langue conserve votre choix entre les visites. Le catalogue affiche les paires publiées dans la base configurée. Les simulations 1, 3 et 5 ont des paires canoniques A/B. Les simulations 3 et 5 incluent leur formulaire de décision, les contrôles métier, la révision des personnages, l’approbation, le résultat et le rapport. Voir [tasks.md](tasks.md) pour les autres travaux encore ouverts.

## Installation sous PowerShell

Utiliser Node.js 22.19 avec npm 10, MongoDB local en écoute sur `127.0.0.1:27017` et Edge pour la recette navigateur. Depuis la racine du projet, exécuter les commandes suivantes.

```powershell
npm ci
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
npm run build
npm test
npm run dev
```

Ouvrir [la page d’accueil de Miras](http://localhost:5173/). Créez un compte avec « Start your journey » ou ouvrez « Sign in ». Les comptes et les sessions de l’application sont enregistrés dans MongoDB; les simulations disponibles dépendent des scénarios publiés dans la base de développement. L’API écoute sur `http://localhost:3000/api`.

Les captures synthétiques de [docs/evidence/](docs/evidence/README.md) servent de références de mise en page ; elles ne remplacent pas les parcours réels sur les sources canoniques.

## معاينة شاشتي المراجعة والنتيجة

مع تشغيل Vite وAPI، افتح [معاينة المراجعة](http://localhost:5173/simulations?preview=review) أو [معاينة القرار النهائي](http://localhost:5173/simulations?preview=result). هذه معاينات تصميمية ببيانات توضيحية وأزرارها لا ترسل طلبات. المساران المنشوران للمحاكاتين الثالثة والخامسة يحمّلان بياناتهما الفعلية من API.

## Comptes

Créez un compte depuis `/register` avec un nom, une adresse électronique et un mot de passe d’au moins huit caractères. Connectez-vous depuis `/login`; la déconnexion révoque la session. Les adresses électroniques sont normalisées et uniques. Les mots de passe ne sont pas stockés en clair. Aucun compte A/B ou utilisateur fictif n’est fourni par l’interface.

## Configuration

Le serveur charge les paramètres de [backend/.env.example](backend/.env.example), dont les trois clés Groq et `AI_MODEL`. Placez les clés uniquement dans `backend/.env`; ne les copiez pas dans le frontend, le dépôt ou les journaux. `AI_PROVIDER_API_KEY` reste un fallback de migration pour les environnements qui utilisent encore une clé unique. Le client ne lit aucun secret serveur.

Pour tester Atlas, utiliser exclusivement un cluster de développement distinct, restreint au poste ou service autorisé, et un compte limité à la collection de test de la base `miras`. Dans `backend/.env`, remplacer uniquement `MONGODB_URI` par l’URI SRV Atlas sans paramètres de requête, avec identifiants encodés. Le pilote impose TLS sur cette cible. Redémarrer le serveur et rejouer la recette navigateur. Vérifier la fiche dans le cluster de développement et consigner la cible sans identifiants. Ne jamais fournir les accès de production au serveur de test.

## Organisation

- `backend/src` sépare Express, les contrôles d’identité, le contrôleur, le service de lecture et le dépôt MongoDB. Zod valide la configuration. TypeScript facilite le contrôle des interfaces entre ces couches.
- `frontend/src` contient le cadre React, le client HTTP et la feuille de style. Vite sert l’interface et compile les ressources locales, y compris la police arabe.
- `backend/test` et `tests/scenarios-browser-smoke.mjs` vérifient les règles métier et le parcours navigateur des simulations 3 et 5.
