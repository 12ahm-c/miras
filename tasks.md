# MIRAS — Phases 1 à 7

| Phase | Relecture documentaire | Réalisation | Avancement |
|---|---|---|---|
| 1 | Architecture | M1 · Socle et accès | 17/21 |
| [2](#phase-2) | Contrat API | M2 · Publication, catalogue et reprise | 11/13 |
| [3](#phase-3) | Plan backend | M3 · Découverte et décision sans IA | 9/13 |
| [4](#phase-4) | Réunion et résultat | M4 · Réviser et exécuter le budget de référence | 6/17 |
| [5](#phase-5) | Variantes de simulation | M5 · Décliner les cinq autres simulations | 1/8 |
| [6](#phase-6) | Dialogue IA contrôlé | M6 · Raccorder l’IA sous contrôle du moteur | 5/8 |
| [7](#phase-7) | Rapport et transfert | M7 · Produire le rapport et terminer le transfert | 1/10 |

Le [guide de travail](docs/ai-workflow.md) distingue les phases documentaires P1 à P3 des lots de développement M1 à M3. Cocher chaque tâche sur preuve. Pour chaque lot, consigner la révision, les versions testées, les commandes, les résultats et les écarts. Signaler séparément les essais sur doublures et ceux sur le serveur réel.

## Consigne avant toute conception de page

**قبل تصميم أي صفحة، افتح مجلد `images` وراجع الصور الموجودة فيه. إذا وجدت صورة لتصميم الصفحة المطلوبة، فاستلهم منها مباشرة. وإذا لم تجدها، فاستلهم الهوية البصرية من بقية الصور المرجعية، مع الحفاظ على تناسق التصميم معها.**

Avant chaque création ou refonte, ouvrir [images/](images/) et examiner les fichiers disponibles, y compris les ajouts récents. Utiliser directement la maquette de la page quand elle existe. Pour une vue sans maquette, notamment le chargement, l’état vide ou une erreur, reprendre la hiérarchie, les espacements, les couleurs et les composants communs des autres références.

| Page et route | Référence à ouvrir | Repères à reprendre |
|---|---|---|
| Choix par l’hôte · `/simulations` | [اختر محاكاة](images/miras_simulation_selection.png) | Titre à droite, recherche et filtres à gauche, cartes sur trois colonnes sur grand écran, pictogrammes et actions turquoise. Aucune barre d’étapes sur cette page. |
| Découverte · `/discover` | [اكتشف الموقف](images/miras_exploration_screen.png) | Contexte et cartes de personnages à droite, synthèse et demandes à gauche. |
| Décision · `/decide` | [وزّع الميزانية](images/miras_distribution_screen_clean.png) | Justification à droite, cartes de saisie au centre, synthèse et progression à gauche. |
| Révision · `/review` | [اجتماع مراجعة الخطة](images/miras_plan_review_screen.png) | Progression de la réunion, avatar, message sur fond turquoise clair et zone de réponse. |
| Résultat · `/result` | [قرار اللجنة النهائي](images/miras_decision_result_screen.png) | Plan à droite, bilan à gauche, avis et action d’approbation en bas. Réutiliser ce cadre pour le rapport et le transfert. |

Les quatre routes internes sont relatives à `/simulations/:simulationSlug`. M1 prépare le cadre commun et les états techniques. Les cartes publiées et les interactions métier suivent le [plan directeur](docs/master-plan.md) à partir de M2. Les chiffres, textes et actions des maquettes restent illustratifs. Respecter les données publiées et les droits renvoyés par l’API.

## Phase 1

### Bilan technique du 16 décembre 2026

Installation et limites dans la [notice locale](README.md). Dossier sans révision Git. Empreinte SHA-256 du verrou npm commençant par `0747821310A91978`. Session technique `65f2a1b3c4d5e6f7a8b9c101`, version 1 de l’exemple API § 2.4 et 8.2. Aucune paire publiée.

| Vérification | Résultat |
|---|---|
| Relecture P1.1–P1.5 | Six simulations et exclusions rapprochées du cahier § 3. Correspondance des huit étapes ajoutée au § 9.2 de l’architecture. Inventaire et arbitrages corrigés au § 17. |
| Décision et versions | Architecture § 10 à 13 et backend § 2 à 4. React soumet le plan, Node contrôle propriétaire et état, le moteur recalcule, puis la transaction lie version, événement et session. L’IA formule les messages après contrôle. Les 21 opérations (5 + 3 + 4 + 3 + 6) couvrent les dix états et les sept collections. Version commune A/B prévue, essai de republication réservé à M2. |
| Exploitation | Architecture § 14 à 16. Secrets et droits côté serveur, données de plainte filtrées, cibles distinctes. Les objectifs de chargement sous 3 s et de validation hors IA sous 500 ms restent à mesurer sur le parcours métier. |
| `npm ci`, `npm run build`, `npm test` | Installation rejouée en copie isolée, deux compilations réussies, 12/12 contrôles réussis avec MongoDB local. Matrice HTTP complète, origines, paramètres et configuration vérifiés. |
| `npm run dev`, `npm run browser` | Edge avec API réelle sur localhost. Entrée directe, reprise, A puis B, refus après rechargement, visiteur et sortie vérifiés. Aucun débordement horizontal à 1280, 768 et 390 px. Annonces ARIA intégrées, lecture vocale non testée. |
| Inspection de livraison | Aucun marqueur de clé IA, URI MongoDB ou jeton de test dans le JS, CSS ou HTML compilé. Enveloppes d’erreur contrôlées et traces de démarrage sans valeur sensible. |

**Contrôles ouverts** — P1.6 attend les consignes `Agents.md` absentes et le rapport indépendant. M1.3 et M1.6 attendent les accès Atlas de développement et la vérification de la séparation avec la production. Le test local ne valide ni Atlas ni l’émetteur de l’hôte.

Le [guide de travail](docs/ai-workflow.md) § 1 distingue la phase documentaire 1 du premier lot de développement M1. L’[architecture](docs/architecture.md) existe déjà. La première liste sert à la vérifier. La seconde décrit le travail à réaliser pour ouvrir l’application et isoler les accès.

## Phase documentaire 1 — Vérifier l’architecture

**Livrable** — [docs/architecture.md](docs/architecture.md), à confronter au [cahier des charges](cahier_charge.md).

- [x] **P1.1 · Périmètre** — Vérifier les six simulations, les huit étapes pédagogiques et les quatre espaces internes. Le choix relève de la plateforme hôte. Le rapport et le transfert restent dans le quatrième espace. Contrôler les exclusions du cahier § 3.
- [x] **P1.2 · Responsabilités** — Tracer une décision depuis React jusqu’à Atlas via l’API Node.js. Vérifier que le serveur contrôle les droits et les transitions, que le moteur détermine les effets et que l’IA reste limitée au langage (cahier § 9 et 11).
- [x] **P1.3 · Données et parcours** — Rapprocher les sept collections, les 21 opérations du [contrat API](docs/api-contract.md) et les états du cahier § 12 à 14. Vérifier qu’une session conserve sa version du parcours A et des personnages B après une nouvelle publication.
- [x] **P1.4 · Exploitation** — Vérifier les frontières de confiance, la confidentialité, les environnements et les objectifs mesurables du cahier § 15, 16 et 19.
- [x] **P1.5 · Sources et arbitrages** — Actualiser le § 17 de l’architecture. Les quatre maquettes internes et la référence de sélection sont présentes dans [images/](images/). Comparer les documents de [similations/](similations/) à l’inventaire du [plan backend](docs/backend-plan.md) § 2 et au cahier § 21. Distinguer les paires candidates 1, 3 et 5 des paires manquantes 2, 4 et 6. Revoir les hypothèses A-1 à A-3 et les questions OQ-1 à OQ-4 à la lumière des plans existants.
- [ ] **P1.6 · Audit** — Suivre le [guide de travail](docs/ai-workflow.md) § 7. Retrouver les consignes `Agents.md` référencées, absentes à la racine lors de cet inventaire. Consigner le verdict en lecture seule et les écarts localisés. En cas de `FAIL`, corriger puis relancer l’audit.

**Sortie documentaire** — Rapport `PASS` ou `PASS WITH NOTES` avec les questions restantes et leurs impacts. La présence du document seul ne prouve pas sa validation.

## M1 — Ouvrir l’application et isoler les accès

**Objectif** — Depuis React + Vite sur `http://localhost:5173`, effectuer une lecture protégée via Node.js sur `http://localhost:3000/api` et MongoDB Atlas de développement. Démontrer que seul le propriétaire peut lire la session de test.

### Socle et configuration

Références — [Plan directeur](docs/master-plan.md) § 2, [infrastructure](docs/infra-plan.md) § 1–2 et cahier § 11 et 19.

- [x] **M1.1** Initialiser les projets React + Vite et Node.js avec des commandes reproductibles de démarrage, compilation et test. Documenter les choix techniques proposés par le plan backend § 1.
- [x] **M1.2** Fournir un `.env.example` serveur sans secret avec `NODE_ENV`, `PORT`, `MONGODB_URI`, `MONGODB_DB_NAME`, `AI_PROVIDER_API_KEY`, `AI_MODEL` et `CLIENT_ORIGIN`. Exclure les secrets locaux du dépôt. Vérifier qu’une configuration invalide bloque le démarrage et signale uniquement le nom du paramètre.
- [ ] **M1.3** Séparer les cibles Atlas, identifiants et droits de développement et de production. Vérifier la connexion chiffrée côté serveur à la base de développement `miras`. Tester l’origine locale autorisée et une origine étrangère.

### Backend et accès

Références — [Backend](docs/backend-plan.md) § 1 et [API](docs/api-contract.md) § 1, 2.4, 8 et 9.

- [x] **M1.4** Séparer routes, contrôleurs, services, dépôts, règles et IA dans le monolithe. Valider les paramètres, identifiants et corps des requêtes. Sérialiser uniquement les champs publics dans l’enveloppe JSON `success`, `data`, `error`, `meta`.
- [x] **M1.5** Isoler la vérification Bearer. Prévoir deux identités A et B réservées aux tests. Exiger `req.user.id` pour la création et les routes de session. Ignorer toute revendication de propriété du client et vérifier le propriétaire avant toute lecture de données liées.
- [ ] **M1.6** Préparer une session de test appartenant à A dans Atlas de développement. Exercer les contrôles sur `GET /api/sessions/:sessionId` avec le format de réponse prévu en 2.4. Réserver la reprise métier complète à M2.

### Interface arabe RTL

Références — [Frontend](docs/frontend-plan.md) § 2 et 5, cahier § 6 et [maquettes](images/).

- [x] **M1.7** Monter `SimulationLayout` avec `lang="ar"`, `dir="rtl"`, barre supérieure persistante et navigation inférieure à quatre étapes. Indiquer l’étape active et expliquer les actions indisponibles.
- [x] **M1.8** Préparer l’entrée hôte `/simulations`, la reprise `/sessions/:sessionId` et les routes `/discover`, `/decide`, `/review`, `/result` sous `/simulations/:simulationSlug`. Sans référence de session, revenir à l’hôte sans créer de session. Vérifier qu’une URL seule ne donne aucun droit.
- [x] **M1.9** Brancher le client HTTP typé sur l’API et transmettre le Bearer pour les lectures protégées. Afficher chargement, état vide et erreurs accessibles au clavier et au lecteur d’écran. Purger les données à la sortie ou au changement d’identité.

#### Contrôles visuels et SVG

- [x] **M1.13 · Cadre RTL** — Comparer l’entrée hôte et le cadre interne aux références ci-dessus. Réserver la progression inférieure aux quatre espaces internes. Aligner le logo à droite, souligner l’onglet actif en turquoise et conserver les titres bleu marine, les panneaux blancs sur fond clair et les alertes ambre. Vérifié sur les captures de [docs/evidence/](docs/evidence/README.md).
- [x] **M1.14 · SVG** — Utiliser des SVG redimensionnables avec `viewBox` pour le symbole de marque, les pictogrammes et les illustrations du socle. Harmoniser les traits et les couleurs. Masquer les éléments décoratifs avec `aria-hidden="true"` et donner un nom accessible aux commandes représentées par une icône seule. Garder les textes arabes et les commandes en HTML. Contrôlé par la recette navigateur.
- [ ] **M1.15 · Recette visuelle** — Joindre au bilan une capture de l’entrée et du cadre interne en 16:9 et sur tablette. Pour chaque vue, nommer la référence consultée, expliquer les écarts et vérifier le sens RTL, la lisibilité des SVG à 200 % de zoom, le focus clavier et l’absence de défilement horizontal des commandes. Les captures desktop/tablette, le focus et le reflow à demi-largeur sont consignés dans [docs/evidence/](docs/evidence/README.md) ; l’essai sous zoom réel à 200 % reste à faire.

### Recette et clôture

Après M1.1 à M1.9, tester le navigateur avec le serveur réel et Atlas de développement. Les identités restent simulées jusqu’au choix de l’émetteur.

| Contrôle sur la session de A | Résultat attendu |
|---|---|
| A présente un jeton valide | `200` et données publiques de la session |
| Jeton absent, invalide ou expiré | `401 AUTH_REQUIRED` dans les trois cas |
| B présente son propre jeton valide | `403 FORBIDDEN_SESSION_ACCESS`, aucune donnée de A |
| A demande un identifiant valide inexistant | `404 SESSION_NOT_FOUND` |

- [x] **M1.10** Automatiser les cas du tableau. Vérifier aussi le passage de A à B dans le même navigateur et l’absence de données résiduelles de A.
- [x] **M1.11** Compiler les deux projets. Inspecter le bundle Vite, les réponses et les journaux pour exclure toute clé fournisseur, URI Atlas ou trace interne exposée.
- [x] **M1.12** Rédiger la notice locale et rejouer l’installation depuis celle-ci. Consigner la révision, les données de test, les commandes exécutées, les résultats, les écarts et les contrôles restants.

**Sortie M1** — Installation reproductible, connexion vérifiée, interface RTL utilisable et matrice d’accès réussie. L’identité réelle doit encore être validée avant exploitation.

**Décisions ouvertes pour M1–M2** — Confirmer avec l’hôte l’émetteur d’identité, les droits de lecture du catalogue et les champs défi et difficulté. Ne pas créer de compte local ni inventer ces champs.

## Phase 2

### Vérification continue des phases 1 à 3 · 16 décembre 2026

`npm run build` réussit. `npm run browser:phase23` réussit avec Edge : démarrage unique malgré le double clic, reprise serveur, retour à l’hôte, navigation RTL, noms accessibles des commandes SVG, réponses de validation inversées, association des erreurs aux champs et conservation de la saisie après une panne réseau. Captures et limites dans [docs/evidence/](docs/evidence/README.md). Ces vérifications utilisent des réponses API interceptées et un contenu synthétique.

### Bilan de réalisation des phases 2 et 3 · 16 décembre 2026

La revue de contrat et de plan est consignée dans [docs/phase23-review.md](docs/phase23-review.md). `npm run build` réussit et `npm test` réussit avec **14/14 contrôles**, dont l’intégration M2/M3 sur un replica set MongoDB temporaire. La paire budgétaire utilisée par ces contrôles est synthétique et reste dans les tests ; elle n’a pas été publiée. Le calcul et le formulaire décisionnel couvrent actuellement `budget_allocation`. Les cinq autres formats restent ouverts jusqu’à la validation de leurs règles et de leurs sources.

Les tâches ouvertes restent visibles dans leur phase. Aucune source canonique n’existe sous `Simulation/` : les fichiers de `similations/` sont des candidats, les simulations 2, 4 et 6 n’ont pas de paire A/B et les versions et slugs canoniques restent à confirmer. La recette sur Atlas et avec l’identité réelle de l’hôte, les captures de navigateur, les mesures de performance et les audits indépendants restent à faire. `Agents.md`, référencé par le guide d’audit, est absent ; la revue jointe est une auto-vérification.

### P2 — Vérifier le contrat API existant

Références — [Contrat API](docs/api-contract.md), [architecture](docs/architecture.md) § 11 à 14, [cahier](cahier_charge.md) § 12 à 15 et 21.

- [x] **P2.1** Rapprocher les 21 opérations du cahier et du contrat. Vérifier méthode, route, identité, propriétaire, états autorisés, entrées, DTO publics, codes HTTP et effets persistants. Relever les écarts par numéro d’opération.
- [x] **P2.2** Vérifier la cohérence des exemples avec les enveloppes JSON, ObjectId, dates UTC et états en majuscules. Documenter les décisions en attente du § 10, dont l’émetteur, les champs de carte, les cinq formats de décision provisoires et le transfert.
- [ ] **P2.3** Suivre la procédure d’audit documentaire du [guide § 7](docs/ai-workflow.md). Joindre le verdict et les écarts localisés. Après un échec, corriger et refaire l’audit avant de valider P3.

### M2 — Publier un scénario et reprendre une session

**Entrée** — Vérifier les résultats de M1, notamment l’isolation des accès et la disponibilité d’une base de développement compatible avec les transactions. Poursuivre l’inventaire et les tests indépendants si une paire manque. Garder ouverte la recette de la simulation concernée.

Références — [Plan directeur](docs/master-plan.md) § 2–4, [backend](docs/backend-plan.md) § 2–3, [infrastructure](docs/infra-plan.md) § 3, [frontend](docs/frontend-plan.md) § 2 et [API](docs/api-contract.md) § 2.1–2.4.

#### Sources, stockage et publication

- [x] **M2.1** Établir une ligne par simulation avec identifiant, slug, version, fichier A (parcours et règles), fichier B (personnages et dialogues), rubrique et statut. Dans [similations/](similations/), contrôler les paires candidates 1, 3 et 5. Signaler les paires manquantes 2, 4 et 6. Écarter la proposition sur la participation pour la sélection d’initiatives. L’inventaire et ses limites sont dans [la revue](docs/phase23-review.md#inventaire-de-contenu-pour-m2).
- [x] **M2.2** Créer la commande interne de validation du cahier § 21. Contrôler les références A/B, les sorties d’étapes, les sources des faits, la visibilité, les critères, les dialogues, les chiffres, les événements, les résultats et le transfert. Sur absence ou contradiction, indiquer fichier, rubrique et motif, puis quitter en échec sans écriture.
- [x] **M2.3** Installer les sept collections et leurs index selon le plan backend § 2. Vérifier les unicités de `simulations`, `scenarioVersions`, `characters`, `decisionVersions` et `reports`, ainsi que les index de lecture de `simulationSessions` et `reviewInteractions`.
- [x] **M2.4** Implémenter le seed transactionnel. Insérer scénario et personnages versionnés avant d’activer le pointeur publié. Une relance identique ne crée aucun doublon. Refuser tout changement de contenu sous une version existante. Restreindre la commande aux droits de publication et garder les sources hors du site public.

#### API, entrée hôte et reprise

- [x] **M2.5** Servir `GET /api/simulations` et `GET /api/simulations/:simulationSlug` pour les seules versions publiées. Tester `skill`, la pagination (page 1, limite 20, maximum 50), le catalogue vide et le détail absent ou non publié (404). Exclure les faits cachés, objections et événements futurs.
- [x] **M2.6** Créer la session via `POST /api/simulations/:simulationSlug/sessions` avec le propriétaire authentifié, la version publiée, `DISCOVERING`, `discover` et la version de décision 0. Relire la session persistée par `GET /api/sessions/:sessionId` avec sa paire figée et ses droits de navigation. Isoler la fiche de test M1 du parcours réel.
- [x] **M2.7** Avant de concevoir `/simulations`, rouvrir [images/](images/) et la [maquette de sélection](images/miras_simulation_selection.png). Reprendre la grille RTL, les pictogrammes SVG et les actions turquoise sans barre d’étapes. Afficher uniquement les données et filtres pris en charge. Distinguer attente, erreur et catalogue vide sans carte fictive.
- [x] **M2.8** Sur « ابدأ », exiger l’identité hôte et verrouiller le bouton pendant la création. Vérifier qu’un double clic produit une seule requête. Sur `/sessions/:sessionId`, appliquer `status`, `currentStep` et `navigation` du serveur. Tester le rechargement et le retour à l’hôte sans référence de session. Recette navigateur avec identité de développement et API interceptée ; le raccordement à l’émetteur réel reste M1.3/M2.10.

#### Preuves de sortie M2

- [x] **M2.9** En environnement isolé, tester le refus sans mutation, l’annulation d’une publication interrompue et le rejeu du seed. Publier V1 puis V2 en modifiant A et B. Vérifier qu’une session ouverte en V1 conserve ses règles et personnages et qu’une nouvelle reçoit V2. Documenter le retour au pointeur antérieur. Le test d’intégration vérifie le rollback transactionnel, l’idempotence, l’immuabilité de version et l’épinglage ; le retour manuel au pointeur Atlas reste hors recette.
- [ ] **M2.10** Rejouer sélection, création et reprise avec le backend réel. Vérifier les refus 401 et 403 et l’absence de données résiduelles. Joindre le guide de publication, le bilan des six simulations et les captures de sélection en 16:9 et sur tablette. Vérifier au clavier les commandes SVG selon M1.14–15.

**Sortie M2** — Une paire validée peut être publiée de façon reproductible et une session peut reprendre en `DISCOVERING` sur sa version d’origine. Une paire de test démontre les mécanismes techniques uniquement.

## Phase 3

### P3 — Vérifier le plan backend existant

Références — [Plan backend](docs/backend-plan.md) § 1–6, [architecture](docs/architecture.md) § 8 et 10–14, [API](docs/api-contract.md) § 1–9 et [cahier](cahier_charge.md) § 7–17 et 21.

- [x] **P3.1** Relier chaque opération à son contrôleur, service, dépôt et DTO. Vérifier les gardes d’accès, les projections par destinataire, les index, les écritures conditionnelles et les limites de transaction.
- [x] **P3.2** Tracer les dix états et les invariants de version, de révision ciblée, d’approbation et d’exécution unique. Vérifier la séparation entre calcul déterministe et formulation IA. Consigner les écarts entre le plan, le contrat et les sources A/B.
- [ ] **P3.3** Après validation documentaire de P2, faire auditer le plan selon le [guide § 7](docs/ai-workflow.md). Joindre le rapport, corriger les écarts bloquants et obtenir un verdict favorable avant clôture.

### M3 — Explorer et construire une décision sans IA

**Entrée** — Reprendre une session M2 avec sa paire A/B vérifiée. Dans les tâches ci-dessous, `S` désigne `/api/sessions/:sessionId`. Le dépôt de version et la réunion relèvent de M4. Le fournisseur IA reste réservé à M6.

Références — [Plan directeur](docs/master-plan.md) § 2, [API](docs/api-contract.md) § 1.5, 2.5, 3.1–3.3 et 4.1–4.2, [backend](docs/backend-plan.md) § 3–4, [frontend](docs/frontend-plan.md) § 3.1–3.2 et 4–5.

#### Navigation et découverte

- [x] **M3.1** Implémenter `PATCH S/step` avec `targetStep`. Contrôler propriétaire, état courant et conditions de sortie de A. Autoriser le retour de la décision à la découverte avant dépôt. Refuser un saut vers le résultat avec `409 INVALID_STATE_TRANSITION` sans modifier la session.
- [x] **M3.2** Servir `GET S/discovery` depuis la version épinglée. Vérifier que le briefing, le rôle, l’objectif, les ressources, les contraintes, les dossiers et les personnages visibles respectent A et B. Contrôler la réponse JSON pour exclure tout fait caché, événement futur ou objection à venir.
- [x] **M3.3** Traiter `POST S/characters/:characterKey/messages`. Vérifier le personnage actif, le texte nettoyé de 3 à 1 000 caractères et le `templateId` facultatif autorisé. En test, utiliser une réponse contrôlée issue de B. Une question hors compétence ne révèle aucun fait.
- [x] **M3.4** Enregistrer uniquement les faits révélés et validés, sans doublon. Exposer `GET S/facts` par ordre chronologique avec filtre `characterKey`. Tester la répétition, le rechargement et l’isolation entre sessions sans cache partagé.
- [x] **M3.5** Avant de concevoir `/discover`, rouvrir [images/](images/) et la [maquette de découverte](images/miras_exploration_screen.png). Placer contexte et personnages à droite, synthèse et demandes à gauche. Intégrer les pictogrammes SVG, les cartes illustrées, le dialogue et le journal filtrable. Distinguer attente, journal vide et échec de lecture.

#### Décision et validation

- [ ] **M3.6** Servir `GET S/decision/current` avec le dernier plan autorisé ou un modèle vide, les contraintes actives et les faits découverts. Sélectionner le schéma selon le type et la version du scénario. Le contrat, les règles et les sources ne définissent à ce stade que le format budgétaire.
- [ ] **M3.7** Implémenter `POST S/decision/validate` sans IA ni écriture. Valider `decisionType`, `payload` et `justification`. Recalculer plafonds, totaux, réserve et violations à partir des données serveur. Refuser une preuve absente du journal. Distinguer forme invalide (400) et violation métier (200 avec `isValid: false`). Le contrôle testé couvre le budget ; les cinq formats provisoires restent à spécifier.
- [x] **M3.8** Avant de concevoir `/decide`, rouvrir [images/](images/) et la [maquette de décision](images/miras_distribution_screen_clean.png). Disposer la justification à droite, les cartes de saisie au centre et le bilan à gauche. Prévoir les commandes SVG accessibles, les critères `criteriaAr`, les preuves `evidenceUsed` et les compromis `tradeoffsAr`.
- [x] **M3.9** Invalider le calcul dès qu’une saisie change. Ignorer les réponses tardives, afficher uniquement le dernier `calculatedState` confirmé et relier chaque `violations[].messageAr` au champ correspondant. Tester deux réponses inversées et une erreur réseau sans perte de saisie. Vérifié dans `npm run browser:phase23`.

#### Preuves de sortie M3

- [ ] **M3.10** Sur le backend réel, interroger deux personnages, consulter le journal, passer à la décision, revenir et recharger. Tester les limites budgétaires du cahier § 8 (12 000 − 1 500 − 1 000 = 9 500 disponibles), un plafond client falsifié et un dépassement. Mesurer une validation sous 500 ms hors IA. Confirmer qu’aucune version ni aucun événement n’est créé. Joindre les résultats et les captures des deux écrans en 16:9 et sur tablette avec contrôle RTL, clavier et SVG à 200 %.

**Sortie M3** — Les deux premiers espaces fonctionnent ensemble. Les faits persistent, les transitions restent contrôlées par le serveur et la validation déterministe laisse la session intacte. Identifier toute recette encore ouverte par simulation et par version.

## Phase 4

### M4 — Réviser et exécuter le budget de référence

**Entrée** — M3, budget du cahier § 8 et paire 1 validée pour la recette métier. État d’entrée à vérifier dans les phases 1–3. Sources, événements et critères de B gouvernent les révisions ; aucun fait ni accord n’est créé côté client.

**Références** — [Plan directeur](docs/master-plan.md) § 2, [backend](docs/backend-plan.md) § 3–4, [API](docs/api-contract.md) § 4.3–4.4, 5.1–5.3 et 6.1–6.3, [frontend](docs/frontend-plan.md) § 3.2–3.4, [maquettes](images/miras_distribution_screen_clean.png), [réunion](images/miras_plan_review_screen.png) et [résultat](images/miras_decision_result_screen.png).

**État au 16 décembre 2026** — Les écrans RTL `/review` et `/result` et leurs prévisualisations de développement sont dans `frontend/src`. Le dépôt immuable d’une version, son historique, le retour contrôlé à l’édition après une demande de révision et le raccordement du formulaire sont implémentés. Les opérations serveur de réunion, d’événement, de résultat, d’approbation et d’exécution restent ouvertes. Les prévisualisations sont synthétiques, non publiées et leurs actions sont désactivées. Aucune paire canonique validée pour la simulation 1 n’est publiée.

#### Dépôt et historique du plan

- [ ] **M4.1** Vérifier la sortie M3 et valider la paire A/B canonique de la simulation 1, son slug, sa version, ses déclencheurs d’événement et les critères de B avant la recette métier. Garder les prévisualisations et fixtures dans des environnements isolés.
- [x] **M4.2** Implémenter `POST S/decision/versions` : revalider à partir du scénario épinglé, vérifier les faits utilisés, recalculer contraintes et réserve, refuser les violations dures en 422, puis insérer une version immuable et faire avancer l’état en une transaction conditionnelle.
- [ ] **M4.3** Déclencher l’événement de A une seule fois, après le premier dépôt conforme à son déclencheur documenté. Enregistrer son état et son calcul historique, réévaluer le plan selon les règles publiées, puis créer les interactions concernées selon B. Refuser la répétition ou toute supposition si la définition ou les critères de l’événement manquent.
- [x] **M4.4** Implémenter `GET S/decision/versions` par ordre de version, en limitant la projection aux champs publics et en vérifiant le propriétaire.
- [x] **M4.5** Ajuster `PATCH S/step` pour revenir de la réunion à la décision uniquement en `REVISION_REQUIRED`, et n’ouvrir `review` qu’après une version sauvegardée. Le PATCH ne crée aucune version et ne redéclenche aucun événement.

#### الاجتماع والملاحظات

- [ ] **M4.6** Implement `GET S/review/current` from the pinned A/B and current decision version. Return one active interaction, progress, participant statuses, event and rule basis; carry forward unaffected approvals with their provenance.
- [ ] **M4.7** Implement `POST S/review/:interactionId/respond`: validate ownership, current version, active interaction, bounded `userResponseAr` and deterministic rule constraints. Change statuses only from scenario criteria; transition to `REVISION_REQUIRED` or `READY_FOR_APPROVAL` from server rules.
- [ ] **M4.8** Implement follow-up with the B-defined limit, atomic `followUpCount`, allowed statuses and one active interaction. Reject duplicate, stale and resolved interactions.
- [x] **M4.9** Build the `/review` RTL screen from [its reference](images/miras_plan_review_screen.png): event, progress, active character, rule basis, response and follow-up forms, party summary and discovered facts. The screen calls the typed API client; actual server operations remain M4.6–M4.8.

#### النتيجة والاعتماد

- [ ] **M4.10** Implement `GET S/result` from the pinned plan, decision versions and review state. Calculate `canApprove` and blocking reasons server-side; expose only approved public fields, outcomes and modifications.
- [ ] **M4.11** Implement idempotent `POST S/approve`. Require a non-empty final justification, valid current calculation, preserved reserve and all required approvals. Protect transition with a conditional write and return the existing result on replay.
- [ ] **M4.12** Implement idempotent `POST S/execute` after `APPROVED`. Freeze the simulated outcome once, create at most one report record, and recover an interrupted report step from the frozen outcome without executing effects twice.
- [x] **M4.13** Build `/result` from [its reference](images/miras_decision_result_screen.png): final plan, party validations, modifications, outcome, blocking reasons, separate approval and simulated execution controls. The screen consumes typed API responses; actual server operations remain M4.10–M4.12.
- [x] **M4.14** Connect the decision form’s valid submission to `POST S/decision/versions`, connect change history, preserve the entered plan after recoverable errors, and refresh server `status/currentStep/navigation` after each mutation. The save and history endpoints are implemented.

#### Recette M4

- [ ] **M4.15** With the isolated canonical pair, verify 12,000 total, 1,500 commitments and 1,000 minimum reserve; trigger the documented 9,500→8,500 cap once; reject the old 8,800 plan; submit a valid revision; verify only affected parties reactivate.
- [ ] **M4.16** Exercise concurrent submissions, approval and execution replays, a lost response, reload and A/B/guest access. Verify one immutable version per accepted submission, no duplicate event or effect, no private data leakage and no mutation after completion.
- [ ] **M4.17** Capture `/review` and `/result` at desktop and tablet sizes. Check RTL, Arabic focus order, SVG accessibility, keyboard response, loading/empty/error states and no horizontal overflow. Keep synthetic preview captures labeled as mock.

**Sortie M4** — Quatre espaces traversables sur le backend réel avec des règles issues des sources, un historique préservé, un événement unique et une approbation/exécution idempotentes. Avancement actuel : **6/17**. Les écrans, le dépôt et l’historique des versions et le retour contrôlé à l’édition sont réalisés ; le parcours réunion/résultat reste incomplet et la recette attend une paire canonique validée.

## Phase 5

### M5 — Décliner les cinq autres simulations

### Livraison ciblée des simulations 3 et 5 · 16 décembre 2026

Les sources A/B et les connaissances des personnages ont été reprises depuis les quatre documents de `simulations/` pour les scénarios 3 et 5. Leurs paires canoniques et normalisées sont sous `Simulation/` et `backend/scenarios/data/`. Les deux paires ont passé `--check`, puis ont été publiées en v1 dans la base Atlas de développement. Le catalogue réel renvoie désormais les scénarios 1, 3 et 5.

Les parcours de décision couvrent le calendrier partagé (conflits de créneaux, accord des groupes, projection, supervision, équipement et remise de salle) et la réponse urgente (salles, capacité, accessibilité, budget, pouvoirs d’approbation, communication et impact du report). La révision des personnages, l’approbation, l’exécution simulée et le rapport sont reliés aux règles de chaque scénario. Les vues reprennent le cadre RTL et les repères des maquettes consultées dans `images/`.

Vérification : `npm run build` réussi ; `npm test` réussi avec 20 tests, 19 réussis et le test replica-set M2/M3 sauté faute de configuration de test ; Edge a parcouru les deux simulations publiées jusqu’au rapport. Les API de dev ont aussi terminé les deux parcours avec 6 faits et 3 parties pour la simulation 3, puis 10 faits et 5 parties pour la simulation 5. Le test navigateur s’exécute avec `npm run browser:scenarios` après démarrage des deux serveurs. Les simulations 2, 4 et 6, le moteur budgétaire complet de la phase M4, le transfert et les contrôles de publication/idempotence restent ouverts.

**Entrée** — M4 et, pour chaque simulation 2 à 6, paire A/B canonique, version, slug et schéma de décision validés. Les exemples provisoires de l’API § 7 ne remplacent pas les règles et informations de A/B.

**Références** — [Plan directeur](docs/master-plan.md) § 2–3, [API](docs/api-contract.md) § 7, [backend](docs/backend-plan.md) § 4, [frontend](docs/frontend-plan.md) § 4, [inventaire source](docs/phase23-review.md#inventaire-de-contenu-pour-m2), [cahier](cahier_charge.md) § 17.4–17.8.

- [x] **M5.1** Reprendre l’inventaire par simulation dans la [revue de contenu](docs/phase23-review.md) : les paires candidates 1, 3 et 5 sont à vérifier ; 2, 4 et 6 manquent ou sont remplacées par une source hors sujet. Ne publier aucune paire candidate par défaut.
- [ ] **M5.2** Pour les simulations 2 à 6, vérifier ou obtenir les fichiers A/B canoniques, rubriques, empreintes, slugs, versions et critères. Les sources et paires des simulations 3 et 5 sont reprises et publiées ; documenter les manques de 2, 4 et 6 avant seed.
- [ ] **M5.3** Définir et valider les contrats de `initiative_selection`, `shared_space_schedule`, `event_plan`, `urgent_response` et `complaint_procedure` à partir des sources : payload, unités, options, seuils, règles, événements et erreurs. Les contrats `shared_space_schedule` et `urgent_response` sont implémentés ; les trois autres restent à définir.
- [ ] **M5.4** Implémenter un adaptateur serveur déterministe par type et version. Recalculer les contraintes côté serveur, rejeter les champs inconnus et vérifier que preuves et informations sont accessibles à la session. Les règles des simulations 3 et 5 vérifient leurs décisions et preuves ; les autres types restent à couvrir.
- [ ] **M5.5** Ajouter les cinq formulaires frontend à partir des schémas validés. Réutiliser le cadre RTL et les états existants ; afficher unités, critères, options, alertes et résultats correspondant à chaque source. Les formulaires des simulations 3 et 5 sont reliés au parcours réel.
- [ ] **M5.6** Vérifier les projections A/B par simulation, version, étape et destinataire, notamment l’exclusion des détails confidentiels pour `complaint_procedure`. Empêcher tout mélange d’éléments entre scénarios.
- [ ] **M5.7** Valider et seed chaque paire séparément en base isolée. Publier seulement après conformité du validateur et preuve d’idempotence, d’immuabilité de version et d’épinglage des sessions.
- [ ] **M5.8** Rejouer découverte, décision, événement, révision et résultat sur les simulations 2 à 6. Les parcours des simulations 3 et 5 sont vérifiés dans Edge jusqu’au rapport ; les simulations 2, 4 et 6 et les cas encore applicables du cahier § 17.4–17.8 restent à couvrir. Relancer toute la recette budgétaire.

**Sortie M5** — Preuve versionnée par simulation d’un parcours déterministe complet. Les lignes sans paire source ou schéma validé restent explicitement non publiées.

## Phase 6

### M6 — Raccorder l’IA sous contrôle du moteur

**Entrée** — Les moteurs et interactions concernés de M3 à M5 doivent avoir des règles testées. L’IA propose uniquement du langage naturel ; le serveur conserve les calculs, la visibilité, les états et les effets. Le fournisseur reste à choisir dans [le plan infrastructure](docs/infra-plan.md) § 5.

**Références** — [Plan directeur](docs/master-plan.md) § 2, [architecture](docs/architecture.md) § 10 et 13, [backend](docs/backend-plan.md) § 4–5, [infrastructure](docs/infra-plan.md) § 2 et 5, [contrat API](docs/api-contract.md) § 3, 5 et 9.

**État au 16 décembre 2026** — Le fournisseur Groq est choisi. L’adaptateur serveur et le classement des questions de découverte vers des réponses source approuvées sont implémentés. Les autres clés sont réservées à la révision, au rapport et au transfert, qui restent bloqués par les opérations M4/M7 manquantes. Aucune clé ni valeur secrète n’est stockée dans le dépôt.

- [x] **M6.1** Décider et documenter Groq, son endpoint Chat Completions, le modèle configurable et le JSON contrôlé. Ajouter les trois variables serveur dans `.env.example`; aucune clé ni variable secrète ne va dans Vite ou les journaux.
- [x] **M6.2** Implémenter l’adaptateur côté Node avec délai borné, erreurs typées et sélection des trois clés par famille de tâche. Garder l’appel hors transaction et ne jamais journaliser les prompts, réponses ou jetons.
- [x] **M6.3** Construire un contexte minimal depuis la session épinglée, le personnage et ses modèles de question autorisés. Ne transmettre ni faits cachés, ni sujets interdits, ni données d’une autre partie ou simulation.
- [x] **M6.4** Valider strictement la sélection produite et vérifier son appartenance à la liste source avant affichage. Le modèle ne rédige pas de faits ni de montants; toute sortie invalide retourne `502 AI_OUTPUT_REJECTED`.
- [ ] **M6.5** Remplacer les réponses codées en dur ciblées par l’adaptateur pour découverte et révision sans lui donner d’autorité sur `discoveredFacts`, les règles, les événements, les approbations ou les transitions.
- [x] **M6.6** Après l’appel de découverte, relire l’état et la version avant écriture et utiliser une écriture conditionnelle. Un résultat devenu obsolète ne modifie pas la session. Ne pas ajouter de repli fournisseur non défini.
- [ ] **M6.7** Relier attentes, erreurs et reprises sûres à l’interface. Préserver les saisies pendant l’attente et après un refus; ne jamais avancer la réunion après une sortie rejetée.
- [ ] **M6.8** Mesurer latence, indisponibilités et rejets sans contenu sensible. Rejouer injection de consigne, fuite d’information, nombre inventé, acceptation interdite, expiration, réponse tardive et appel fournisseur indisponible.

**Sortie M6** — L’adaptateur Groq est configuré côté serveur et utilisé pour classer une demande vers un modèle de réponse publié, sans laisser le modèle produire de faits. Avancement : **5/8**. L’analyse de révision et les appels aux autres usages attendent leurs opérations métier et leurs critères sources.

## Phase 7

### M7 — Produire le rapport et terminer le transfert

**Entrée** — M4 à M6 pour le scénario visé. Le journal doit contenir les actions observables et leurs preuves; A doit définir les conséquences et un test de transfert exploitable. Le test ne se précharge pas.

**Référence visuelle** — Réutiliser la hiérarchie et les panneaux de [la maquette de résultat](images/miras_decision_result_screen.png) pour le résultat, le rapport et le transfert. Cette image a été revue avant le travail de conception.

**Références** — [Plan directeur](docs/master-plan.md) § 2, [contrat API](docs/api-contract.md) § 6 et 10, [backend](docs/backend-plan.md) § 2, 4–5, [frontend](docs/frontend-plan.md) § 3.4, [cahier](cahier_charge.md) § 10, 12.7, 13 et 17.

**État au 16 décembre 2026** — Les panneaux RTL de rapport et transfert sont ajoutés à l’aperçu de résultat selon la maquette. Les six opérations serveur finales et la génération/persistance des rapports ne sont pas implémentées. Le journal d’actions et le format canonique des tests de transfert manquent; l’API signale ces lacunes en OQ-3/OQ-4.

- [ ] **M7.1** Enregistrer un journal append-only des actions et preuves observables nécessaires au rapport, sans conserver de prompt fournisseur ni exposer de données confidentielles.
- [ ] **M7.2** Après une exécution valide, figer une seule conséquence calculée et construire les onze indicateurs depuis le journal. Distinguer une absence de preuve d’un comportement observé comme absent.
- [ ] **M7.3** Générer des commentaires liés à une action, une information ou règle, un effet et une amélioration concrète. Valider leur preuve et leur périmètre; interdire diagnostics, intentions supposées, notes générales et affirmation de maîtrise définitive.
- [ ] **M7.4** Persister un seul rapport par session et rendre la production reprenable après interruption sans rejouer l’exécution. Protéger la génération par transitions conditionnelles et l’index unique `reports.sessionId`.
- [ ] **M7.5** Implémenter `GET S/report` avec contrôle du propriétaire et état `REPORT_READY` ou ultérieur; projeter uniquement les onze indicateurs, observations, conséquence figée et résultat de transfert public.
- [ ] **M7.6** Valider le format du transfert par version de scénario, puis implémenter `GET S/transfer-test`. À la première ouverture seulement, passer atomiquement de `REPORT_READY` à `TRANSFER_TEST`; ne pas précharger le test.
- [ ] **M7.7** Implémenter `POST S/transfer-test/answer` selon le format validé. Vérifier les choix et justifications côté serveur, enregistrer le retour, `completedAt` et `COMPLETED` ensemble, puis refuser une seconde soumission.
- [x] **M7.8** Ajouter au quatrième espace, d’après la référence résultat, des panneaux successifs pour les onze indicateurs et preuves, les observations, le contexte et la question de transfert. Afficher les options reconnues de la source, puis le retour final sans certification définitive. La prévisualisation est synthétique et ses actions sont désactivées.
- [ ] **M7.9** Préserver la lecture seule après clôture et traiter reprise, test déjà répondu, états vides, chargement, erreurs, RTL, clavier et petit écran. Étiqueter les données de prévisualisation comme synthétiques et désactiver leurs actions.
- [ ] **M7.10** Démontrer `EXECUTED → REPORT_READY → TRANSFER_TEST → COMPLETED`, refus de rapport prématuré, lecture après rechargement, unicité du rapport, réponse unique, confidentialité et recette sur chaque paire publiée.

**Sortie M7** — Un résultat et un rapport traçables par session, puis un transfert versionné évalué une seule fois. N’inférer aucun indicateur sans preuve ni test de transfert sans source publiée.
