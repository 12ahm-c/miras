# MIRAS — Plan d’infrastructure et d’exploitation

Phase 5 · Cible d’implémentation

Le [cahier des charges](../cahier_charge.md) § 11 impose React + Vite, Node.js et MongoDB Atlas. Ce plan applique les sections 14 à 16 de [l’architecture](architecture.md), le [plan backend](backend-plan.md), le [plan frontend](frontend-plan.md) et les conventions du [contrat REST](api-contract.md). Les opérations ci-dessous décrivent le futur environnement. Aucun hébergeur, domaine ou niveau de service n’est acquis.

## 1. Topologie et responsabilités

| Composant | Développement | Production proposée | Responsabilité |
|---|---|---|---|
| Navigateur et hébergement frontend | `http://localhost:5173`, Vite | `https://<client-domain>`, HTTPS 443 | Servir les fichiers compilés, styles RTL, icônes et avatars autorisés. |
| API Node.js | `http://localhost:3000/api` | `https://<api-domain>/api`, HTTPS 443 vers le port interne `PORT` | Contrôler identité, propriété, états, règles, IA, versions et rapports dans un monolithe modulaire. |
| MongoDB Atlas | Environnement distant de développement | Environnement distant de production isolé | Stockage durable, index et transactions. Connexion serveur chiffrée par URI Atlas, destinations et ports selon la configuration du cluster. |
| Fournisseur IA | Réponses contrôlées en test, intégration isolée | Appels HTTPS sortants du backend uniquement | Langage naturel sous contrôle de schéma et de périmètre. Aucune autorité sur les calculs. |
| Commande interne de publication | Validation et seed sur Atlas de développement | Exécution ponctuelle avec droits de publication délimités | Lire les paires A/B approuvées et publier une version cohérente sans route publique. |

Flux principal — le navigateur charge l’application, appelle les 21 opérations selon ses droits et reçoit des DTO JSON UTF-8. Seul le backend et son outillage interne accèdent à Atlas. Les modules de règles, de réunion et de rapport s’exécutent dans le processus Node.js. Aucun besoin identifié de file de messages, worker permanent, cache distribué, stockage d’uploads ou serveur de notifications.

### Routage et cache

- Sur l’hôte statique, renvoyer le document d’entrée pour les navigations applicatives `/simulations`, `/simulations/:simulationSlug/{discover,decide,review,result}` et `/sessions/:sessionId`. Ne pas convertir les erreurs API ou les ressources statiques manquantes en HTML de succès. Tester le rechargement direct des quatre espaces.
- Publier les ressources compilées à nom empreinté avec cache long et revalidation du document d’entrée. Conserver les ressources de la version précédente pendant la bascule. L’adresse publique de l’API peut être fournie au build sans aucune information sensible.
- Acheminer `/api` sans réécriture des chemins, du corps, des statuts ou des en-têtes `Authorization` et `Idempotency-Key`. Autoriser l’origine exacte `CLIENT_ORIGIN`, les méthodes GET, POST et PATCH et les requêtes préalables nécessaires. L’API reste responsable de l’authentification.
- Réponses de session privées avec `Cache-Control: no-store`. Exclure aussi du préchargement `GET /api/sessions/:sessionId/transfer-test` qui engage le test à sa première ouverture. Ne pas rejouer automatiquement les écritures au niveau du proxy.

## 2. Environnements et configuration

1. **Développement** — créer un environnement Atlas séparé, restreindre les connexions aux postes et services autorisés, injecter la configuration locale, initialiser index et données de test validées. Démarrer le backend puis Vite. Vérifier le catalogue, la création, la reprise et le refus d’un autre utilisateur avec des identités de test distinctes.
2. **Recette facultative** — si un environnement dédié est disponible, y reproduire le routage HTTPS et la configuration de production avec données de test, base, clés et origine distinctes. Sinon exécuter la recette isolée en développement. Ne pas y copier les conversations ou plaintes de production.
3. **Production** — séparer projet ou environnement Atlas, identifiants, secrets, droits et origines. Restreindre l’entrée publique au HTTPS de l’application et de l’API. Limiter l’accès réseau à Atlas aux sorties autorisées du backend et de la commande de publication. Ne pas exposer le port applicatif interne.

### Contrat de configuration serveur

Reprendre les sept variables du cahier § 19 dans le futur `.env.example` avec des valeurs factices. Vérifier la configuration avant de servir du trafic. Signaler le nom d’un paramètre invalide sans sa valeur.

| Variable | Valeur locale ou provenance | Contrôle |
|---|---|---|
| `NODE_ENV` | `development` puis `production` en exploitation | Écarter les diagnostics détaillés en production. |
| `PORT` | `3000` en local | Port valide et conforme à la cible du routage. |
| `MONGODB_URI` | Secret de connexion Atlas | Vérifier la cible et la connexion chiffrée. Ne jamais imprimer l’URI. |
| `MONGODB_DB_NAME` | `miras` selon le cahier | Vérifier l’environnement avant toute écriture ou commande de seed. |
| `GROQ_API_KEY_1..3` | Trois secrets par environnement, affectés par tâche | Injecter dans Node.js uniquement, jamais dans Vite. Ne jamais les journaliser. |
| `AI_MODEL` | Identifiant d’un modèle Groq configuré | Vérifier sa présence et la compatibilité avec les sorties JSON attendues. |
| `AI_PROVIDER_API_KEY` | Ancienne clé unique, fallback de migration uniquement | Retirer après configuration des trois clés Groq. |
| `CLIENT_ORIGIN` | `http://localhost:5173` puis origine HTTPS exacte | Refuser une origine générique en production. |

Stocker les valeurs sensibles hors Git et hors artefacts publics. Séparer les droits d’exécution, de publication et de restauration au niveau infrastructure. Ces droits ne créent aucun rôle utilisateur MIRAS. Pour remplacer une clé, injecter sa remplaçante, vérifier l’intégration puis retirer l’ancienne. En cas d’exposition, révoquer la clé concernée et contrôler les traces et artefacts.

## 3. Données, contenu et publication

L’inventaire local comprend neuf fichiers Markdown dans [similations](../similations/) (212 814 octets) et quatre PNG dans [images](../images/) (11 929 440 octets). Les PNG sont des références de recette visuelle. Éviter de les livrer avec le premier écran. Les textes sources et règles de dialogue restent hors du répertoire public. Ces volumes ne permettent pas d’estimer le trafic ni la croissance des sessions.

### Préparation d’Atlas

- Avant ouverture, vérifier la prise en charge des transactions requises. Créer les sept collections et index du plan backend § 2. Contrôler notamment l’unicité du slug, du couple simulation/version, du personnage par version, du numéro de décision par session et du rapport par session.
- Réutiliser un pool de connexions par processus. Dimensionner le total des pools selon les limites de la cible et le nombre d’instances. Aucun état de progression indispensable ne doit rester uniquement en mémoire du serveur.
- Conserver `simulations`, `scenarioVersions` et `characters` avec les versions référencées par `simulationSessions`. Sauvegarder ensemble `decisionVersions`, `reviewInteractions` et `reports` avec ces dépendances. Aucun effacement automatique de l’historique ou expiration arbitraire de session.

### Publication par simulation

1. Relier le slug et la version au parcours A et aux personnages B selon le cahier § 21. Conserver les sources versionnées et leur association à la livraison. Le dossier de travail ne constitue pas un paquet publiable. Les paires candidates 1, 3 et 5 doivent passer les contrôles. Les simulations 2, 4 et 6 nécessitent leurs paires dédiées. Le dossier d’amélioration de la participation ne correspond pas à la sélection d’initiatives.
2. Exécuter hors trafic HTTP le validateur décrit dans le plan backend § 2. En cas de fichier absent, d’incohérence, de test incomplet ou de règle ambiguë, arrêter la publication concernée et conserver la version active. Ne pas exposer les dialogues dans les journaux de livraison.
3. Sur succès, publier atomiquement version et personnages puis pointeur courant. Vérifier qu’une nouvelle session prend cette version et qu’une ancienne retrouve ses faits, règles et dialogues antérieurs. Refaire les tests d’écrans et de règles pour tout changement de A ou B.
4. En cas d’erreur de contenu, réorienter les nouvelles sessions vers la dernière version valide compatible ou suspendre la publication concernée si aucune n’existe. Conserver les versions déjà référencées. Publier une correction sous un nouveau numéro.

## 4. Livraison de l’application

| Ordre | Opération à automatiser | Critère de passage |
|---|---|---|
| 1 | Installer les dépendances verrouillées, contrôler types, tests unitaires et compilation des deux applications. | Artefacts identifiables par révision, sans secrets ni dossiers A/B dans le frontend. |
| 2 | Tester contrat, transactions et reprise sur Atlas isolé avec IA contrôlée, puis vérifier l’intégration IA isolément. | Refus 401/403, transitions invalides bloquées, sortie IA hors périmètre rejetée, approbation et exécution concurrentes sans doublon. |
| 3 | Vérifier la sauvegarde récupérable, les index et la compatibilité du backend avec les versions actives. | Aucune suppression de donnée ou rupture de reprise. Ancienne livraison disponible. |
| 4 | Déployer l’API compatible, contrôler une lecture catalogue et le refus d’une session sans identité. Publier ensuite les ressources statiques puis le document d’entrée. | HTTPS, origine, JSON, liens directs et chargement des ressources vérifiés. |
| 5 | Exécuter la recette complète sur données isolées avant diffusion des scénarios, puis contrôler les lectures après bascule. | Cahier § 17 pour les six simulations avant livraison complète, comparaison des quatre maquettes, seuils § 5 respectés. |

Documenter dans la future notice d’installation les commandes réellement disponibles, les paramètres, la vérification de connexion et la procédure de publication. En cas de régression, arrêter la diffusion, rétablir l’entrée frontend précédente et, si compatible avec les données présentes, la révision API précédente. Vérifier reprise et lecture de rapport. Si le retour applicatif est incompatible, maintenir les écritures concernées suspendues pendant la correction. Une restauration de données n’est justifiée qu’en cas de perte ou corruption.

## 5. Supervision, disponibilité et reprise

| Signal ou incident | Mesure et action |
|---|---|
| Chargement initial | Mesurer chaque espace sur connexion standard, cible < 3 s. Examiner poids des ressources, chargements séquentiels et latence de l’API. |
| Validation | Mesurer validation locale ou budgétaire < 500 ms hors IA. Séparer temps réseau, accès Atlas et moteur. Contrôler les index et l’absence d’appel IA sur la validation. |
| API et Atlas | Suivre débits, durées par route normalisée, 4xx/5xx, conflits, disponibilité, saturation des connexions et croissance du stockage. En panne Atlas, refuser les écritures sans confirmer de faux succès. Après retour, relire les sessions avant reprise. |
| IA | Suivre durée, indisponibilité et rejets de schéma. Borner les attentes, utiliser uniquement le repli autorisé et conserver le contrôle déterministe. Une sortie rejetée sans repli donne 502 selon le contrat. Maintenir l’indicateur côté interface. |
| Interruption de processus | Redémarrer le service via l’hébergement, revérifier sa connexion puis rouvrir le trafic. Vérifier la reprise sur la version épinglée et la finalisation d’un rapport interrompu sans rejouer l’exécution. |

Journaliser durée, opération normalisée, statut, code d’erreur et révision applicative. Exclure identifiants personnels, chemins bruts de session, jetons, corps, prompts, plaintes et traces techniques côté client. Appliquer les mêmes exclusions aux journaux de l’hébergement. Régler les alertes sur les seuils du cahier et les dégradations observées. Si la charge le justifie, ajouter des instances Node.js derrière le routage existant et ajuster Atlas après mesure. Tester les soumissions concurrentes entre instances.

### Sauvegarde et exercice de restauration

- Prévoir des sauvegardes cohérentes et protégées de production avec une solution de sauvegarde compatible avec l’offre Atlas retenue. Vérifier les derniers succès et conserver séparément les sources A/B et les artefacts de livraison associés.
- Restaurer un point de sauvegarde sur une cible isolée à accès restreint. Contrôler les sept collections, index et liens session → scénario → personnages, puis décisions → interactions → rapport. Tester reprise et lecture seule après clôture avec une session de contrôle. Mesurer durée et intervalle de données perdues.
- En incident réel, suspendre les écritures, identifier le dernier point sain, valider la restauration isolée, reconnecter le backend à la cible vérifiée et reprendre progressivement. Vérifier les opérations finales et l’absence de doublons avant réouverture complète.

**Hypothèses et questions ouvertes** — Hébergement statique et API sur deux origines HTTPS proposés, recette dédiée facultative. À décider avant exploitation, hébergeur, domaines, émetteur d’identité, fournisseur et modèle IA, capacité Atlas, charge attendue, disponibilité cible, durée de conservation des données sensibles et sauvegardes, fréquence des copies, perte de données acceptable (RPO) et délai de reprise (RTO). Aucun chiffre d’exploitation supplémentaire n’est imposé par les sources.
