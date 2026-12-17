# MIRAS — Architecture Technique & System Design

**Version du document :** 1.0  
**Basé sur :** `cahier_charge.md` (Version 2.0 — MIRAS)  
**Statut :** Phase 1 — Référence architecturale pour les phases suivantes (`api-contract.md`, `backend-plan.md`, `frontend-plan.md`, `infra-plan.md`, `master-plan.md`, `ai-workflow.md`)

---

## Table des Matières

1. [Vue d’ensemble du système](#1-vue-densemble-du-système)
2. [Périmètre et exclusions](#2-périmètre-et-exclusions)
3. [Principes architecturaux et contraintes](#3-principes-architecturaux-et-contraintes)
4. [Architecture en couches](#4-architecture-en-couches)
5. [Structure logique des projets et organisation documentaire](#5-structure-logique-des-projets-et-organisation-documentaire)
6. [Acteurs, rôles et permissions](#6-acteurs-rôles-et-permissions)
7. [Impact du contenu métier sur la modularisation](#7-impact-du-contenu-métier-sur-la-modularisation)
8. [Architecture Backend et responsabilités des modules](#8-architecture-backend-et-responsabilités-des-modules)
9. [Architecture Frontend et parcours à quatre écrans](#9-architecture-frontend-et-parcours-à-quatre-écrans)
10. [Séparation Moteur de Règles vs Service IA](#10-séparation-moteur-de-règles-vs-service-ia)
11. [Architecture de données (MongoDB Atlas)](#11-architecture-de-données-mongodb-atlas)
12. [Machine à états de session et flux principaux](#12-machine-à-états-de-session-et-flux-principaux)
13. [Vue d’ensemble de l’API REST](#13-vue-densemble-de-lapi-rest)
14. [Sécurité, confidentialité et fiabilité](#14-sécurité-confidentialité-et-fiabilité)
15. [Exigences non fonctionnelles](#15-exigences-non-fonctionnelles)
16. [Systèmes externes, environnements et déploiement cible](#16-systèmes-externes-environnements-et-déploiement-cible)
17. [Assumptions & Open Questions](#17-assumptions--open-questions)

---

## 1. Vue d’ensemble du système

**MIRAS (مِراس)** est une plateforme web éducative de simulations décisionnelles destinée aux étudiants engagés dans des organisations, clubs, commissions ou équipes étudiantes.

### 1.1 Nature et vision pédagogique

La plateforme place l’utilisateur dans un rôle organisationnel concret face à des ressources limitées, des informations distribuées et incomplètes, des intérêts divergents entre parties prenantes et des contraintes procédurales ou temporelles, selon le principe :

> « لا تتعلم كيف تقرر. عِش القرار. »  
> « Ne vous contentez pas d’apprendre à décider. Vivez la décision. »

Cycle pédagogique complet supporté par le système :

```text
explorer → comparer → décider → justifier → faire face à un changement
→ réviser → observer les conséquences → transférer la compétence
```

Le système évalue le **processus de décision** (collecte d’informations, prise en compte des contraintes, traitement des objections, justifications, réaction au changement) en plus du résultat calculé, puis soumet un test court de transfert dans un autre contexte organisationnel.

### 1.2 Architecture technique imposée

| Composant | Technologie imposée | Contraintes majeures |
|---|---|---|
| **Frontend** | React + Vite (TypeScript recommandé) | Interface arabe RTL, 4 espaces visuels internes réutilisables, pas d’accès direct à la base de données |
| **Backend** | Node.js (TypeScript recommandé) | API REST, monolithe modulaire, autorité des calculs et transitions d’état |
| **Base de données** | MongoDB Atlas | Environnements dev/prod séparés, accès exclusif via le backend Node.js |
| **Service IA** | Fournisseur IA externe (API clé côté serveur) | Isolé derrière le backend, strictement borné au langage naturel et au périmètre du personnage |
| **Référentiel de scénarios** | Dossier `Simulation/` (paires Fichier A + Fichier B) | Source documentaire de référence, validée et publiée en versions immuables |

---

## 2. Périmètre et exclusions

### 2.1 Les six simulations retenues (Version 2.0)

La version actuelle couvre exactement **6 simulations** (correspondant aux numéros historiques 1, 2, 3, 5, 7 et 8 ; les numéros historiques 4, 6, 9 et 10 sont retirés) :

| N° | Titre arabe | Titre de travail (FR) | Compétence principale | Niveau de détail actuel dans `cahier_charge.md` |
|---:|---|---|---|---|
| 1 | إدارة ميزانية منظمة طلابية | Gestion du budget d’une organisation étudiante | Priorisation et arbitrage des ressources | Spécification fonctionnelle + paramètres chiffrés et 7 personnages (Section 8) |
| 2 | اختيار مبادرات المنظمة الطلابية | Sélection des initiatives de l’organisation | Comparaison et sélection de projets | Fiche fonctionnelle (Section 7) |
| 3 | التفاوض على استخدام مساحة مشتركة بين المنظمات | Négociation d’un espace partagé | Négociation et coordination | Fiche fonctionnelle (Section 7) |
| 4 | تنظيم فعالية للمنظمة الطلابية مع تغير الظروف | Organisation d’un événement avec changement de contexte | Planification et adaptation | Fiche fonctionnelle (Section 7) |
| 5 | قرار عاجل يؤثر في نشاط المنظمة الطلابية | Décision urgente affectant une activité | Décision sous pression temporelle | Fiche fonctionnelle (Section 7) |
| 6 | التعامل مع شكوى داخل المنظمة الطلابية | Traitement d’une plainte interne | Écoute, équité et procédure | Fiche fonctionnelle (Section 7) |

### 2.2 Éléments explicitement hors périmètre

Le système ne doit **pas** inclure dans cette version :

- page d’accueil générale complète de la plateforme (la page `/simulations` peut exister pour lancer une simulation, mais n’est pas couverte par le design détaillé des 4 écrans internes) ;
- gestion complète des établissements scolaires ;
- espace enseignant avancé ;
- catalogue administratif web des scénarios ;
- application mobile native ;
- génération autonome d’un scénario par l’IA ;
- événements imprévisibles générés librement par l’IA ;
- diagnostic psychologique de l’étudiant ;
- notation définitive d’une compétence à partir d’une seule expérience ;
- exécution réelle d’opérations financières ou administratives.

---

## 3. Principes architecturaux et contraintes

| Principe | Décision architecturale | Justification issue de `cahier_charge.md` |
|---|---|---|
| **Moteur de règles souverain** | Toute règle numérique, seuil, contrainte, capacité, autorisation et événement prévu est exécuté de manière déterministe côté backend | L’IA ne doit jamais contrôler les montants, seuils, effets numériques ou l’approbation d’une règle violée (Sections 9.1, 9.2, 20) |
| **Isolation stricte de l’IA** | L’IA est encapsulée dans un module backend `ai/` ; toute sortie IA est validée par schéma et vérifiée contre le périmètre du personnage | Prévenir l’invention de faits, de montants ou de réponses hors périmètre (Sections 9.2, 15, 17.2) |
| **Contenu piloté par les scénarios (`Simulation/`)** | Aucun texte métier, règle spécifique ou dialogue n’est codé en dur ; les paires de fichiers `Simulation/` alimentent `scenarioVersions` et `characters` | Séparation claire entre moteur générique et contenu des 6 simulations (Section 21) |
| **Versionnement immuable par session** | Une `simulationSession` enregistre `scenarioVersion` à sa création et conserve cette version jusqu’à sa complétion | Garantir la cohérence d’une session en cours si le scénario est mis à jour ultérieurement (Sections 9, 15, 21.4) |
| **Autorité serveur et recalcul systématique** | Le backend recalcule tous les montants/états dérivés et fait foi pour la machine à états (10 états) | Les valeurs envoyées par le client sont indicatives ; aucune transition non autorisée côté client (Sections 13, 14) |
| **Architecture générique à 4 espaces** | Un socle frontend réutilisable de 4 écrans internes s’adapte dynamiquement au `decisionType` de chacune des 6 simulations | Conserver un parcours unifié sur 4 écrans tout en variant les contrôles de décision (Sections 5, 6.2, 18) |
| **Idempotence des actions finales** | `POST /approve` et `POST /execute` sont idempotents et revalident toutes les conditions côté serveur | Éviter les doubles approbations/exécutions et garantir la fiabilité (Sections 13, 15, 16) |

---

## 4. Architecture en couches

```text
┌──────────────────────────────────────────────────────────────────────┐
│                        PRESENTATION LAYER                            │
│                 React + Vite (TypeScript recommandé)                 │
│  Interface Arabe RTL — Navigation persistante (TopBar + BottomBar)   │
│  4 Écrans Internes : Découvrir | Décider | Réviser | Décision Finale │
└─────────────────────────────────┬────────────────────────────────────┘
                                  │ HTTPS / REST (JSON)
┌─────────────────────────────────▼────────────────────────────────────┐
│                       API & SECURITY LAYER                           │
│                     Node.js (REST Routes & Middleware)               │
│   Auth utilisateur · Contrôle propriété sessionId · Validation       │
│   Sanitisation entrées libres · Masquage erreurs sensibles           │
└─────────────────────────────────┬────────────────────────────────────┘
                                  │
┌─────────────────────────────────▼────────────────────────────────────┐
│                    DOMAIN & BUSINESS LOGIC LAYER                     │
│  Modules : simulations · sessions · characters · decisions ·         │
│            reviews · reports                                         │
│                                                                      │
│  ┌─────────────────────────────┐   ┌──────────────────────────────┐  │
│  │   Moteur de Règles (rules/) │   │   Service IA Isolé (ai/)     │  │
│  │  Calculs · Contraintes      │   │  Questions libres · Réponses │  │
│  │  Seuils · Événements prévus │   │  Objections · Justifications │  │
│  │  Réactivation ciblée        │   │  Observations du rapport     │  │
│  └──────────────┬──────────────┘   └──────────────┬───────────────┘  │
│                 │                                 │ Validation schéma│
│                 └────────────────┬────────────────┘ & périmètre      │
└──────────────────────────────────┼───────────────────────────────────┘
                                   │
┌──────────────────────────────────▼───────────────────────────────────┐
│                        DATA ACCESS LAYER                             │
│  Driver / ODM MongoDB · Chargeur & Validateur de fichiers Simulation/│
└──────────────┬───────────────────────────────────┬───────────────────┘
               │                                   │
┌──────────────▼──────────────┐     ┌──────────────▼───────────────────┐
│        MongoDB Atlas        │     │      Fournisseur IA Externe      │
│  (Dev / Prod séparés)       │     │   (Groq · clés 1/2/3 / modèle)  │
│  7 Collections génériques   │     └──────────────────────────────────┘
└─────────────────────────────┘
```

### Frontières entre couches

1. **Frontend ↔ Backend** : uniquement via API REST JSON. Le frontend ne contient aucune logique décisionnelle faisant autorité et ne communique jamais directement ni avec MongoDB Atlas ni avec le fournisseur IA.
2. **Modules métier ↔ Moteur de règles (`rules/`)** : les modules `decisions`, `reviews`, `sessions` et `reports` délèguent les calculs, vérifications de seuils, déclenchement d’événements et conditions de transition au moteur de règles déterministe.
3. **Modules métier ↔ Service IA (`ai/`)** : seuls `characters` (conversations de découverte), `reviews` (objections, demandes de clarification, analyse de justification) et `reports` (rédaction d’observations) sollicitent le service IA, toujours sous contrôle d’un validateur de schéma et des règles métier.
4. **Scripts de publication/seed ↔ `Simulation/`** : les fichiers markdown de `Simulation/` sont lus, validés (Section 21.5) et persistés dans MongoDB Atlas via des scripts/commandes backend, jamais servis ni interprétés directement par le navigateur.

---

## 5. Structure logique des projets et organisation documentaire

### 5.1 Organisation documentaire obligatoire (`Simulation/`)

À la racine du dépôt, le dossier `Simulation/` constitue la source documentaire de référence du contenu détaillé des 6 simulations. Chaque simulation possède **deux fichiers obligatoires** :

- **Fichier A (Parcours & Règles)** : titre, rôle, contexte, objectif, durée, ressources, contraintes, demandes/options, infos initiales vs à découvrir, étapes exactes, champs utilisateur, règles de validation, événements prévus, conséquences, révision, résultats, rapport, test de transfert, critères d’acceptation.
- **Fichier B (Dialogues & Personnages)** : identité, nom, rôle, avatar, `knownFacts`, `unknownTopics`, intérêts, faits révélables, questions, objections, réponses attendues, critères d’acceptation/clarification/modification, suivis autorisés, formulations arabes, limites de dialogue, redirections.

Convention de nommage définie en Section 21.2 :

```text
Simulation/
├── Simulation_1_Budget_Committee_AR.md
├── Simulation_1_Budget_Committee_Characters_AR.md
├── Simulation_2_Initiative_Selection_AR.md
├── Simulation_2_Initiative_Selection_Characters_AR.md
├── Simulation_3_Shared_Space_Negotiation_AR.md
├── Simulation_3_Shared_Space_Negotiation_Characters_AR.md
├── Simulation_4_Event_Organization_AR.md
├── Simulation_4_Event_Organization_Characters_AR.md
├── Simulation_5_Urgent_Decision_AR.md
├── Simulation_5_Urgent_Decision_Characters_AR.md
├── Simulation_6_Internal_Complaint_AR.md
└── Simulation_6_Internal_Complaint_Characters_AR.md
```

### 5.2 Structure Backend (Node.js)

Conforme à la structure recommandée en Section 11.2 de `cahier_charge.md` :

```text
backend/
├── src/
│   ├── modules/
│   │   ├── simulations/      # Catalogue publié & chargement versions scénarios
│   │   ├── sessions/         # Cycle de vie, état de session, journal découverte
│   │   ├── characters/       # Données personnages & échanges de découverte
│   │   ├── decisions/        # Brouillons, validation règles, versionnement plans
│   │   ├── reviews/          # Réunion progressive, objections, réactivation ciblée
│   │   └── reports/          # Résultats, approbation/exécution, rapport, test transfert
│   ├── rules/                # Moteur générique + règles spécifiques par simulation
│   ├── ai/                   # Client IA isolé, prompts bornés, validateurs de sortie
│   ├── db/                   # Connexion MongoDB Atlas, modèles/schémas, index, seed
│   ├── auth/                 # Authentification utilisateur & contexte identité
│   ├── middleware/           # Auth guard, session ownership, sanitisation, gestion erreurs
│   └── routes/               # Agrégation des routeurs REST /api/*
├── scripts/                  # Validation complétude Simulation/ & publication/seed
├── .env.example
└── package.json
```

### 5.3 Structure Frontend (React + Vite)

Conforme aux Sections 5, 6, 11.1 et 16 de `cahier_charge.md` :

```text
frontend/
├── src/
│   ├── pages/
│   │   ├── SimulationsCatalogPage.tsx   # /simulations (carte lancement « ابدأ »)
│   │   ├── DiscoverPage.tsx             # /simulations/:simulationSlug/discover
│   │   ├── DecidePage.tsx               # /simulations/:simulationSlug/decide
│   │   ├── ReviewPage.tsx               # /simulations/:simulationSlug/review
│   │   ├── ResultPage.tsx               # /simulations/:simulationSlug/result
│   │   └── SessionResumePage.tsx        # /sessions/:sessionId
│   ├── layouts/
│   │   └── SimulationLayout.tsx         # Barre supérieure + contenu + barre progression inférieure
│   ├── components/
│   │   ├── navigation/                  # TopBar (« مِراس », « المحاكاة », « سجل التعديلات », « مغادرة الاجتماع »), BottomStepper
│   │   ├── discovery/                   # Briefing, ressources, contraintes, demandes, cartes personnages, journal
│   │   ├── decision/                    # Contrôles adaptatifs par decisionType, calculateur indicatif, justifications, versions
│   │   ├── review/                      # Réunion progressive, personnage actif, objection/règle liée, réponse, statuts
│   │   ├── result/                      # Décision finale, validations, bilan ressources, rapport, test de transfert
│   │   └── common/                      # États chargement, erreur, modale « سجل التعديلات », badges RTL
│   ├── services/                        # Client HTTP REST vers le backend Node.js
│   ├── state/                           # État de session synchronisé avec l’état serveur
│   ├── types/                           # Types TypeScript (scénarios, sessions, décisions, interactions, rapports)
│   └── styles/                          # Tokens visuels MIRAS (RTL, bleu marine, turquoise, ambre)
└── package.json
```

---

## 6. Acteurs, rôles et permissions

### 6.1 Acteurs du système

| Acteur | Description | Mode d’accès |
|---|---|---|
| **Étudiant / Participant** | Membre d’un conseil étudiant, club, équipe bénévole ou comité organisateur. Joue le rôle organisationnel défini par chaque simulation. | Interface web React RTL (session authentifiée) |
| **Opérateur / Éditeur de scénarios** | Responsable technique ou pédagogique qui valide et publie les paires de fichiers `Simulation/` vers MongoDB Atlas. | CLI / Scripts backend uniquement (pas d’interface d’administration web en V2.0 — Section 3.2) |
| **Personnages simulés** *(entités du scénario)* | Acteurs internes à chaque simulation (4 à 7 par scénario) dotés d’un périmètre de connaissance strict et de critères d’acceptation. | Représentés par les données `characters` + `rules/` + `ai/` |

### 6.2 Matrice des permissions

| Capacité / Ressource | Étudiant (propriétaire de la session) | Autre utilisateur | Opérateur CLI / Seed |
|---|:---:|:---:|:---:|
| Lister et consulter les simulations publiées (`status: published`) | ✅ | ✅ | ✅ |
| Créer une nouvelle session de simulation | ✅ | ✅ | — |
| Lire / reprendre / modifier une `simulationSession` (découverte, décision, révision, approbation, exécution, rapport, transfert) | ✅ (si `session.userId === currentUser.id`) | ❌ (Refusé — Section 15 & 17.2) | — |
| Accéder aux données confidentielles d’une plainte interne (Simulation 6) hors parties autorisées | ❌ (Filtré selon règles de confidentialité) | ❌ | — |
| Valider la complétude (Section 21.5) et publier une nouvelle `scenarioVersion` | ❌ | ❌ | ✅ (Script / CLI backend) |
| Accéder directement à MongoDB Atlas ou aux prompts système | ❌ | ❌ | Restreint côté serveur/infra |

---

## 7. Impact du contenu métier sur la modularisation

Le contenu réel défini dans `cahier_charge.md` (et destiné à être détaillé dans `Simulation/`) impose une architecture **polymorphe sur un tronc commun** :

### 7.1 Types de contenu réel à supporter

Chaque simulation manipule 7 catégories d’éléments métier structurés :

1. **Contexte, ressources et contraintes initiales** (visibles au briefing vs à découvrir).
2. **Demandes, propositions ou options à comparer** (postes budgétaires, projets candidats, créneaux de salle, blocs d’événement, alternatives d’urgence, éléments factuels d’une plainte).
3. **Personnages et périmètres de connaissance** (`knownFacts`, `unknownTopics`, `interests`, `acceptanceCriteria`, `questionTemplates`, redirections vers d’autres personnages/dossiers).
4. **Modèles de décision et règles de calcul** (contraintes numériques, capacité, non-chevauchement horaire, délais, pouvoirs d’approbation, confidentialité/procédure).
5. **Événements prévus et déclencheurs** (modifiant ressources, volontaires, lieu, fournisseur, autorisation, disponibilité ou fait caché).
6. **Objections, critères de révision et conséquences calculées** (exécuté vs réduit vs reporté, bénéficiaires, coûts/temps, obligations, coordination).
7. **Observations de rapport et test court de transfert** (questionnement dans un nouveau contexte organisationnel mobilisant la même compétence principale).

### 7.2 Cartographie des 6 simulations sur les modules génériques

| Simulation | `decisionType` (payload spécifique) | Parties concernées (selon Sections 7 & 8.3) | Spécificités impactant `rules/` et `Frontend` |
|---|---|---|---|
| **1 — Gestion du budget** | `budget_allocation` | 7 personnages en 8.3 : رئيسة المنظمة، أمين الصندوق، مسؤولة الفعالية، منسق التدريب، منسقة المبادرة التطوعية، مسؤول العضوية، ممثل الأعضاء *(5 rôles génériques résumés en 7)* | Calcul strict : `12 000` total, `1 500` engagements fixes, `1 000` réserve min, plafond initial `9 500`, événement `-1 000` → plafond `8 500` ; seuils par initiative (`3 000`, `1 800`, `2 500`, `1 500`) |
| **2 — Sélection des initiatives** | `initiative_selection` | Porteurs des propositions, coordinateur, agent de trésorerie, nouveaux et actuels membres, autorité de supervision | Comparaison multicritères (coût, participants, volontaires, durée, chevauchement, partenariat) + choix/phasage + justification des propositions reportées |
| **3 — Négociation d’espace partagé** | `shared_space_schedule` | Représentant org. utilisateur, représentant autre org., responsable club à équipements fixes, responsable installations/activités | Contrôle de non-chevauchement horaire, temps d’installation/rangement, stockage, capacité et supervision |
| **4 — Organisation d’événement** | `event_plan` | Présidente, responsable logistique, responsable communication, responsable financier, volontaires et représentants participants | Cohérence programme/durée, capacité du lieu, quota de volontaires, sécurité, autorisations, adaptation à un imprévu |
| **5 — Décision urgente** | `urgent_response` | Coordinateur d’activité, responsable installations, responsable budget, représentant participants, responsable autorisé à approuver | Contrôle du délai restant, coût de chaque alternative, plan de secours, communication participants, respect du pouvoir d’approbation |
| **6 — Traitement de plainte interne** | `complaint_procedure` | Membre plaignant, responsable répartition tâches, autres membres, présidente ou responsable des membres | Séparation faits/impressions, écoute préalable, **protection stricte de la confidentialité** (masquage données sensibles aux parties non concernées), procédure vérifiable |

### 7.3 Conséquence architecturale

Pour éviter toute duplication de parcours tout en respectant la diversité des 6 simulations :
- Les modules `sessions`, `characters`, `reviews` et `reports` restent **agnostiques au type de simulation**, pilotés par la structure `scenarioVersion`.
- Le module `decisions` stocke un `decisionType` et un `payload` structuré mais validé par un **stratège de règles par simulation** dans `rules/` (pattern *Strategy / Registry* indexé par `simulation.slug` ou `decisionType`).
- Le frontend fournit un **cadre d’écran unique** pour l’étape 2 (`DecidePage`) qui sélectionne le sous-composant de contrôle adapté au `decisionType` (répartition budgétaire, sélection/phasage d’initiatives, calendrier de salle, plan d’événement, fiche de réponse urgente, fiche de procédure de plainte).

---

## 8. Architecture Backend et responsabilités des modules

### 8.1 Détail des modules métier (`src/modules/`)

| Module | Responsabilités principales | Collections manipulées | Dépendances internes |
|---|---|---|---|
| **simulations** | Exposer la liste et le détail des simulations publiées ; résoudre la version publiée courante à l’ouverture d’une session ; charger les données d’une `scenarioVersion` donnée. | `simulations`, `scenarioVersions` | `db` |
| **sessions** | Créer une session (`scenarioVersion` figée) ; vérifier l’état courant ; gérer les transitions d’étapes autorisées ; maintenir `discoveredFacts`, `currentDecisionVersion`, `activeCharacterKey`, `eventState`. | `simulationSessions`, `scenarioVersions` | `simulations`, `rules`, `auth` |
| **characters** | Fournir les personnages actifs d’une simulation ; traiter les questions libres de l’étape Découverte ; garantir qu’aucun `unknownTopic` n’est révélé ; enregistrer les faits découverts dans `simulationSessions.discoveredFacts`. | `characters`, `simulationSessions` | `sessions`, `ai` |
| **decisions** | Retourner l’état courant de décision ; valider un plan via le moteur de règles (< 500 ms sans IA) ; recalculer tous les totaux/états dérivés ; enregistrer une nouvelle version immuable dans `decisionVersions` ; déclencher l’événement prévu du scénario au moment défini par les règles. | `decisionVersions`, `simulationSessions`, `scenarioVersions` | `sessions`, `rules` |
| **reviews** | Orchestrer la réunion progressive (`reviewInteractions`) ; déterminer les personnages concernés lors d’une soumission ou réactivation ciblée après modification ; gérer les états (« accepté », « clarification demandée », « modification demandée ») ; valider la réponse libre et les relances (`follow-up`). | `reviewInteractions`, `decisionVersions`, `simulationSessions`, `characters` | `sessions`, `decisions`, `rules`, `ai` |
| **reports** | Calculer les conséquences finales (`result`) ; exécuter `approve` et `execute` de façon idempotente après vérification complète ; générer le rapport d’indicateurs et observations liés aux actions réelles ; servir et évaluer le test de transfert (`transfer-test`). | `reports`, `simulationSessions`, `decisionVersions`, `reviewInteractions`, `scenarioVersions` | `sessions`, `decisions`, `reviews`, `rules`, `ai` |

### 8.2 Couches techniques transversales

- **`rules/`** :
  - Moteur générique : évaluation des conditions de transition de session, déclenchement déterministe des `events` du scénario, calcul des personnages affectés par un diff entre deux `decisionVersions` (afin de ne réactiver que les parties concernées — Section 4 Étape 6 & Section 17.3), vérification des préconditions de validation finale (`READY_FOR_APPROVAL`).
  - Validateurs spécifiques par simulation (dont l’implémentation complète de la Simulation 1 décrite en Section 8 : calculs `12 000 / 1 500 / 1 000 / 9 500 / 8 500`, seuils `3 000 / 1 800 / 2 500 / 1 500`, variantes documentées).
- **`ai/`** :
  - Adaptateur unique Groq via l’API compatible Chat Completions (`GROQ_API_KEY_1..3`, `AI_MODEL`), les clés étant choisies par famille de tâches côté Node.
  - Construction de contexte restreint (injecte uniquement les `knownFacts` du personnage, jamais les règles secrètes ni les `unknownTopics` comme faits révélables).
  - Validation par schéma JSON strict + contrôle post-génération : toute réponse contenant une donnée numérique contredisant le moteur de règles, une approbation non autorisée ou un fait hors périmètre est rejetée et remplacée par une réponse de repli contrôlée ou une erreur propre.
- **`auth/` & `middleware/`** :
  - Vérification de l’identité utilisateur sur toutes les routes `/api/sessions/*` et de création de session.
  - Contrôle systématique d’appartenance (`session.userId === req.user.id`).
  - Nettoyage/validation de toutes les entrées textuelles libres.
  - Filtrage des données sensibles pour la Simulation 6 (confidentialité).
  - Gestionnaire d’erreurs centralisé ne renvoyant jamais de stack trace, clé API, prompt interne ou donnée personnelle d’un autre utilisateur.
- **`scripts/` (Validation & Publication `Simulation/`)** :
  - Implémente les **11 vérifications de complétude avant publication** de la Section 21.5 (présence des 2 fichiers A/B, correspondance d’identifiants, conditions de sortie de chaque étape, source de chaque info, périmètre de connaissance de chaque personnage, critères d’objection, règles de résultat, définition du test de transfert, absence de donnée manquante dans les dialogues, non-ambiguïté des règles numériques).

---

## 9. Architecture Frontend et parcours à quatre écrans

### 9.1 Navigation et structure persistante

L’application React + Vite fonctionne en **arabe RTL (`dir="rtl"`)** avec une coquille persistante (`SimulationLayout`) présente sur les 4 écrans internes :

- **Barre supérieure persistante** : logo « مِراس », onglet « المحاكاة », accès « سجل التعديلات » (historique des `decisionVersions`), bouton « مغادرة الاجتماع », espace utilisateur.
- **Barre de progression inférieure persistante** :
  ```text
  استكشف → وزّع الميزانية → راجع الخطة → اعتمد القرار
  ```
  *(Le libellé de la 2e étape s’adapte au type de simulation tout en conservant la progression en 4 temps.)*

### 9.2 Cartographie des routes et écrans

Les huit étapes du cahier § 4 se répartissent ainsi. L’hôte assure le choix (1). La découverte rassemble briefing et exploration (2–3). L’étudiant construit sa décision (4), puis le serveur applique l’événement prévu au dépôt (5). La réunion permet la révision (6) et le retour à la décision. Le dernier espace rassemble résultats (7), rapport et transfert (8).

| Route | Écran | Rôle fonctionnel et composants clés |
|---|---|---|
| `/simulations` | Catalogue *(plateforme générale)* | Carte de simulation (rôle, situation, défi principal, compétences, durée estimée, difficulté) + bouton « ابدأ » déclenchant la création de session. Hors design détaillé des 4 écrans internes. |
| `/sessions/:sessionId` | Point d’entrée reprise | Charge l’état serveur de la session et redirige vers l’écran correspondant à `currentStep` (`discover`, `decide`, `review`, `result`). |
| `/simulations/:simulationSlug/discover` | **Écran 1 : « اكتشف الموقف »** | Briefing (sans révéler les objections ni l’événement futur), objectif, contraintes, résumé des ressources, éléments/demandes à examiner, cartes des personnages disponibles avec dialogue de questions libres, journal des informations découvertes. |
| `/simulations/:simulationSlug/decide` | **Écran 2 : « وزّع الميزانية »** *(ou équivalent adapté)* | Contrôles de décision adaptés au `decisionType`, contraintes calculées (retour < 500 ms), rappel des informations consultées, champs de justification (critères, preuves, compromis), sauvegarde de version du plan, bouton d’envoi en révision. |
| `/simulations/:simulationSlug/review` | **Écran 3 : « مراجعة الخطة »** | Réunion progressive : personnage actif, rôle, message ou objection liée explicitement à la règle concernée, réponse libre de l’utilisateur, indicateur d’état (« accepté », « clarification demandée », « modification demandée »), accès au résumé d’infos et à l’édition du plan, progression de la réunion. |
| `/simulations/:simulationSlug/result` | **Écran 4 : « قرار اللجنة النهائي »** | Panneaux successifs dans le même espace : décision finale, validations des parties, modifications effectuées, ressources consommées, éléments exécutés/réduits/reportés, résultat calculé, rapport d’observations liées aux actions, puis test court de transfert. |

### 9.3 Identité visuelle et contraintes UI

- Fond blanc cassé / gris très clair ; panneaux blancs à bordures fines et ombres discrètes ; cartes arrondies.
- Palette sémantique : bleu marine (titres), **turquoise** (actions, étapes actives, états validés), **ambre** (alertes, reports, points à traiter).
- Avatars illustrés pour les personnages, icônes simples, hiérarchie forte (titre → sous-titre → données → action).
- Cible principale : écran desktop `16:9` ; adaptation tablette sans défilement horizontal (panneaux latéraux passant sous le contenu principal, grille de cartes personnages adaptative).
- Aucune action impossible ne doit rester cliquable sans garde-fou visuel (ex. bouton d’approbation finale inactif tant que le calcul, la réserve, les objections, les validations et la justification ne sont pas complets — Section 8.5), tout en conservant le backend comme autorité finale.

---

## 10. Séparation Moteur de Règles vs Service IA

Ce découpage constitue un pilier critique de sécurité et de fiabilité pédagogique de MIRAS :

| Dimension | Moteur de Règles (`rules/`) — Déterministe | Service IA (`ai/`) — Langage naturel uniquement |
|---|---|---|
| **Responsabilités autorisées** | • Valeurs numériques et totaux<br>• Limites de temps et ressources<br>• Seuils (ex. 3 000, 1 800, 2 500, 1 500)<br>• Autorisations et pouvoirs d’approbation<br>• Capacités et non-chevauchement<br>• Déclenchement des événements prévus<br>• Effets chiffrés de chaque décision<br>• Calcul des personnages affectés après révision<br>• Conditions d’accès à la validation finale | • Compréhension des questions libres de l’étudiant<br>• Formulation naturelle en arabe des réponses (dans les limites de `knownFacts`)<br>• Sélection/formulation d’une objection dans le périmètre du personnage<br>• Analyse qualitative de la justification écrite<br>• Formulation d’une demande de clarification<br>• Rédaction des commentaires du rapport (4 éléments requis) |
| **Interdictions strictes** | — | • Ne fixe ni ne modifie aucun montant ou seuil<br>• Ne valide pas d’autorisation ou de règle violée<br>• Ne déclenche pas d’événement arbitraire<br>• Ne révèle aucun `unknownTopic` du personnage<br>• Ne réalise pas de diagnostic psychologique ni d’attribution d’intention (Section 10.3) |
| **Mode de contrôle** | Tests unitaires déterministes (sans IA) avant toute intégration IA (Section 20) | Validation par schéma JSON côté backend + vérification de cohérence contre le moteur de règles avant affichage ou sauvegarde |

---

## 11. Architecture de données (MongoDB Atlas)

### 11.1 Les sept collections génériques (Section 12)

1. **`simulations`** : métadonnées du catalogue (`slug`, `titleAr`, `titleFr`, `descriptionAr`, `roleAr`, `durationMinutes`, `skills`, `scenarioVersion`, `status`).
2. **`scenarioVersions`** : instantané immuable d’un scénario publié (`simulationId`, `version`, `briefingAr`, `resources[]`, `constraints[]`, `rules[]`, `events[]`, `outcomes[]`, `transferTest{}`, `publishedAt`).
3. **`characters`** : fiches de personnages liées à la simulation (`simulationId`, `key`, `nameAr`, `roleAr`, `avatarUrl`, `knownFacts[]`, `unknownTopics[]`, `interests[]`, `acceptanceCriteria[]`, `questionTemplates[]`, `active`). *(Note : afin de préserver la règle de versionnement immuable si un personnage évolue entre versions, voir Section 17 — Assumption sur le rattachement à `scenarioVersion`.)*
4. **`simulationSessions`** : état courant d’une partie utilisateur (`userId`, `simulationId`, `scenarioVersion`, `status`, `currentStep`, `discoveredFacts[]`, `currentDecisionVersion`, `activeCharacterKey`, `eventState{}`, `createdAt`, `updatedAt`, `completedAt`).
5. **`decisionVersions`** : historique immuable des plans soumis (`sessionId`, `versionNumber`, `decisionType`, `payload{}`, `justification{}`, `calculatedState{}`, `changeReason`, `createdAt`).
6. **`reviewInteractions`** : échanges de révision avec les parties (`sessionId`, `decisionVersion`, `characterKey`, `messageAr`, `basis[]`, `userResponseAr`, `status`, `followUpCount`, `affectedItems[]`, `createdAt`, `resolvedAt`).
7. **`reports`** : bilan final et résultat du transfert (`sessionId`, `skillIndicators{}`, `observations[]`, `decisionOutcome{}`, `transferResult{}`, `generatedAt`).

### 11.2 Relations entre collections

```text
simulations (1) ──────────► (1..n) scenarioVersions
simulations (1) ──────────► (1..n) characters
simulations (1) ──────────► (0..n) simulationSessions
simulationSessions (n) ───► (1)    scenarioVersions (via simulationId + scenarioVersion)
simulationSessions (1) ───► (0..n) decisionVersions
simulationSessions (1) ───► (0..n) reviewInteractions
decisionVersions (1) ─────► (0..n) reviewInteractions (via versionNumber)
simulationSessions (1) ───► (0..1) reports
```

### 11.3 Indexation et séparation des environnements

- **Index recommandés (Section 11.3)** : `userId`, `simulationId`, `simulationSlug` (ou `slug` sur `simulations`), `sessionId`, `status`, `updatedAt`, `scenarioVersion` (incluant des index composés tels que `{ userId: 1, updatedAt: -1 }`, `{ simulationId: 1, version: 1 }`, `{ sessionId: 1, versionNumber: 1 }`).
- **Séparation Dev / Prod** : projets ou clusters/bases MongoDB Atlas distincts pour développement et production (`MONGODB_URI`, `MONGODB_DB_NAME=miras`).

---

## 12. Machine à états de session et flux principaux

### 12.1 Machine à états (`simulationSessions.status`)

Les 10 états et leurs transitions autorisées côté serveur (Section 14) :

```text
DISCOVERING ──► DECIDING ──► REVIEWING ──► READY_FOR_APPROVAL ──► APPROVED ──► EXECUTED ──► REPORT_READY ──► TRANSFER_TEST ──► COMPLETED
                   ▲             │
                   │             ▼
                   └─── REVISION_REQUIRED
```

Règle d’intégrité : aucune transition ne peut être imposée par le frontend ; l’état renvoyé par le backend après chaque action fait toujours foi.

### 12.2 Flux 1 — Découverte d’informations avec personnage (Écran 1)

```text
Étudiant        Frontend (RTL)        Backend (characters/sessions)     Service IA       MongoDB Atlas
   │                  │                             │                        │                 │
   ├─Question libre──►├─POST .../messages──────────►├─Vérif session/userId───┼────────────────►│
   │                  │                             ├─Charge knownFacts &    │                 │
   │                  │                             │ unknownTopics          │                 │
   │                  │                             ├─Appel borné (périmètre)►                 │
   │                  │                             │◄─Réponse structurée────┤                 │
   │                  │                             ├─Validation schéma &    │                 │
   │                  │                             │ non-fuite unknownTopics│                 │
   │                  │                             ├─Ajout discoveredFacts──┼────────────────►│
   │◄─Réponse + fait──┤◄─200 JSON───────────────────┤                        │                 │
```

### 12.3 Flux 2 — Décision, déclenchement d’événement prévu et révision ciblée (Écrans 2 & 3)

```text
Étudiant        Frontend          Backend (decisions/reviews)      Moteur de Règles        Service IA       MongoDB
   │               │                         │                            │                    │               │
   ├─Saisit plan──►├─POST .../validate──────►├─Recalcul valeurs dérivées─►│                    │               │
   │               │◄─Validation (<500ms)────┤◄─Contraintes & seuils──────┤                    │               │
   ├─Soumet plan──►├─POST .../versions──────►├─Save decisionVersion (v1)─┼────────────────────┼──────────────►│
   │               │                         ├─Check événement prévu─────►│                    │               │
   │               │                         │◄─Event déclenché (ex.-1000)┤                    │               │
   │               │                         ├─Update eventState + status=REVIEWING───────────┼──────────────►│
   │               │                         ├─Identifie parties affectées + règles liées─────►│               │
   │               │                         ├─Formule objection (périmètre personnage)───────►│               │
   │◄─Objections───┤◄─Liste/état réunion─────┤◄─Validé par schéma─────────────────────────────┤               │
   │               │                         │                                                 │               │
   │  [Si modification demandée : REVISION_REQUIRED -> DECIDING -> nouvelle decisionVersion (v2)]               │
   │               │                         ├─Diff v1 vs v2 : réactive UNIQUEMENT les parties affectées──────►│
```

### 12.4 Flux 3 — Approbation, exécution idempotente, rapport et transfert (Écran 4)

1. Lorsque toutes les règles sont respectées et toutes les objections résolues (`READY_FOR_APPROVAL`), le bouton d’approbation s’active.
2. `POST /api/sessions/:sessionId/approve` et `POST /api/sessions/:sessionId/execute` revalident intégralement les contraintes côté serveur et sont **idempotents** (un double clic ou une relance retourne l’état déjà validé sans dupliquer l’exécution).
3. Le backend calcule `decisionOutcome`, génère le rapport structuré (`skillIndicators` + `observations` en 4 points liées aux actions journalisées, sans diagnostic psychologique ni extrapolation), puis passe à `REPORT_READY`.
4. L’étudiant reçoit le test court de transfert (`TRANSFER_TEST`), soumet sa réponse (`transfer-test/answer`), et la session passe à `COMPLETED`.

---

## 13. Vue d’ensemble de l’API REST

L’API REST (détaillée dans la Phase 2 `api-contract.md`) s’articule autour des cinq groupes de routes définis en Section 13 de `cahier_charge.md` :

| Domaine | Endpoints prévus | Rôle principal |
|---|---|---|
| **Simulations & Sessions** | `GET /api/simulations`<br>`GET /api/simulations/:simulationSlug`<br>`POST /api/simulations/:simulationSlug/sessions`<br>`GET /api/sessions/:sessionId`<br>`PATCH /api/sessions/:sessionId/step` | Catalogue publié, création/reprise de session avec version épinglée, navigation contrôlée entre étapes. |
| **Découverte** | `GET /api/sessions/:sessionId/discovery`<br>`GET /api/sessions/:sessionId/facts`<br>`POST /api/sessions/:sessionId/characters/:characterKey/messages` | Briefing initial, journal des faits découverts, interrogation des personnages. |
| **Décision** | `GET /api/sessions/:sessionId/decision/current`<br>`POST /api/sessions/:sessionId/decision/validate`<br>`POST /api/sessions/:sessionId/decision/versions`<br>`GET /api/sessions/:sessionId/decision/versions` | Consultation du plan courant, validation déterministe rapide, création et historique des versions (`سجل التعديلات`). |
| **Révision** | `GET /api/sessions/:sessionId/review/current`<br>`POST /api/sessions/:sessionId/review/:interactionId/respond`<br>`POST /api/sessions/:sessionId/review/:interactionId/follow-up` | Réunion progressive avec les parties, réponse aux objections, questions de suivi. |
| **Résultat, Rapport & Transfert** | `GET /api/sessions/:sessionId/result`<br>`POST /api/sessions/:sessionId/approve`<br>`POST /api/sessions/:sessionId/execute`<br>`GET /api/sessions/:sessionId/report`<br>`GET /api/sessions/:sessionId/transfer-test`<br>`POST /api/sessions/:sessionId/transfer-test/answer` | Calcul des conséquences, validation/exécution finale idempotente, rapport observable et test de transfert. |

---

## 14. Sécurité, confidentialité et fiabilité

Conformément à la Section 15 et aux tests négatifs de la Section 17.2 :

- **Isolation base de données & secrets** : MongoDB Atlas et les clés (`GROQ_API_KEY_1..3`, `MONGODB_URI`) restent strictement côté backend et hors Git (`.env.example` fourni).
- **Contrôle d’accès par session** : toute session est liée à un `userId` ; toute tentative d’accès par un autre utilisateur est rejetée.
- **Protection contre la manipulation IA / textuelle** :
  - sanitisation et validation des entrées libres ;
  - validation par schéma de toute sortie IA et rejet des réponses hors périmètre ;
  - recalcul serveur des montants/effets ; aucune formulation persuasive de l’utilisateur ne peut contourner une règle numérique ou une contrainte.
- **Confidentialité des plaintes internes (Simulation 6)** : les informations sensibles liées à une plainte ne sont ni exposées aux parties non concernées dans les interactions ni divulguées dans des messages d’erreur.
- **Hygiène des erreurs** : les réponses d’erreur ne révèlent ni clés API, ni prompts internes, ni données personnelles.
- **Reprise et idempotence** : l’état persistant en MongoDB garantit la reprise exacte après rechargement navigateur ; `approve` et `execute` résistent aux doubles soumissions.

---

## 15. Exigences non fonctionnelles

| Catégorie | Exigence (`cahier_charge.md` Section 16) | Impact architectural |
|---|---|---|
| **Performance** | Chargement initial d’écran < 3 s ; validation locale/budgétaire < 500 ms hors appel IA ; indicateur de chargement sur tout appel IA ; prévention double-clic/double soumission ; reprise après rechargement | Séparation stricte entre `POST .../decision/validate` (sans IA, < 500 ms) et appels IA asynchrones avec état de chargement côté UI ; persistance continue côté MongoDB |
| **Accessibilité** | Contraste suffisant, labels accessibles, navigation clavier, ordre de tabulation RTL, erreurs liées aux champs, distinction visuelle + textuelle (accepté / attente / erreur) | Composants UI accessibles natifs en RTL, attributs ARIA et libellés textuels systématiques en plus des codes couleur turquoise/ambre |
| **Responsive** | Cible principale desktop `16:9` ; utilisable sur tablette sans scroll horizontal sur contrôles critiques | Grille adaptative : panneaux latéraux empilés sous le contenu principal et grille responsive pour les cartes de personnages |
| **Localisation** | Textes utilisateur en arabe RTL ; chiffres et unités homogènes ; noms de champs techniques en anglais dans le code ; aucun texte de démo aléatoire | Schémas/code en anglais (`slug`, `decisionType`, `status`), contenu UI exclusivement issu des fichiers `Simulation/` validés |

---

## 16. Systèmes externes, environnements et déploiement cible

### 16.1 Dépendances externes

1. **MongoDB Atlas** : hébergement distant de la base de données (environnement développement distinct de la production).
2. **Groq** : appelé uniquement par le service `ai/` du backend via `GROQ_API_KEY_1..3` et `AI_MODEL`.

### 16.2 Variables d’environnement minimales (Section 19)

- `NODE_ENV` (`development` / `production`)
- `PORT` (ex. `3000`)
- `MONGODB_URI`
- `MONGODB_DB_NAME` (`miras`)
- `GROQ_API_KEY_1`
- `GROQ_API_KEY_2`
- `GROQ_API_KEY_3`
- `AI_MODEL`
- `CLIENT_ORIGIN` (ex. `http://localhost:5173`)

### 16.3 Ordre logique de construction (Section 20)

L’architecture doit être implémentée de manière incrémentale :
1. Socle Frontend RTL + Design system MIRAS et Socle Backend + MongoDB Atlas.
2. Moteur de règles déterministe **sans IA** + parcours commun des 4 écrans + Simulation 1 (référence budgétaire complète).
3. Intégration des 5 autres simulations à partir de leurs fichiers `Simulation/`.
4. Branchement du Service IA derrière les gardes backend + rapports + tests de transfert + tests de recette complets (Section 17).

---

## 17. Assumptions & Open Questions

### 17.1 Fichiers sources manquants dans le dépôt (Observation factuelle)

1. **Sources** — `ressources/`, `Ressources.md` et le dossier canonique `Simulation/` sont absents. Le [cahier](../cahier_charge.md) § 21 définit les douze fichiers attendus.
2. **Inventaire** — Les titres internes des fichiers de [similations/](../similations/) confirment les rapprochements proposés par le [plan backend](backend-plan.md) § 2 pour les paires 1, 3 et 5. Vérifier les versions, identifiants et critères de complétude avant publication. Les paires 2, 4 et 6 manquent. La proposition 2 concerne l’amélioration de la participation. Elle ne couvre pas la sélection d’initiatives.
3. **Maquettes** — Les quatre PNG du cahier § 6.3 sont présents dans [images/](../images/).

**Suivi des décisions** — A-1 est appliquée en M1 avec TypeScript, Express, le pilote MongoDB et Zod. Pour A-2, le plan backend retient des personnages versionnés séparément. La session conserve le même couple `simulationId` et `scenarioVersion` pour A et B. Pour A-3, le plan frontend § 2 retient une fenêtre accessible uniquement dans les états autorisés. OQ-1 à OQ-4 restent ouvertes pour l’émetteur réel et l’accès au catalogue, les champs de carte, la sortie de réunion et la validation des sources. Aucun brouillon automatique n’est prévu en M1.

### 17.2 Assumptions architecturales documentées

| ID | Assumption | Justification | Révisable en Phase |
|---|---|---|---|
| **A-1** | Le backend Node.js utilisera un framework HTTP REST standard (ex. Express) et un driver/ODM MongoDB (ex. Mongoose ou driver officiel) avec validation de schémas (ex. Zod). | `cahier_charge.md` impose Node.js, REST et MongoDB Atlas (Section 11) et recommande TypeScript, sans imposer le nom du routeur HTTP ou de l’ODM. | Phase 3 (`backend-plan.md`) |
| **A-2** | Les documents `characters` seront soit versionnés/liés à `(simulationId, scenarioVersion)`, soit dupliqués dans `scenarioVersions` lors de la publication, afin qu’une mise à jour de Fichier B n’altère pas une session déjà démarrée. | `cahier_charge.md` (Section 21.4) exige qu’une session déjà commencée ne change pas de fichiers de référence (parcours ni personnages) si une nouvelle version est publiée, bien que l’exemple JSON 12.3 ne montre que `simulationId`. | Phase 3 (`backend-plan.md`) |
| **A-3** | Le bouton « سجل التعديلات » de la barre supérieure ouvre une vue/modale exploitant `GET /api/sessions/:sessionId/decision/versions`. | La Section 6.2 mentionne « سجل التعديلات » et la Section 13 expose l’endpoint d’historique des versions de décision. | Phase 4 (`frontend-plan.md`) |

### 17.3 Open Questions à clarifier avant ou pendant les phases suivantes

| ID | Question ouverte | Impact |
|---|---|---|
| **OQ-1** | **Mécanisme d’authentification (`auth/`) et collection `users`** : `cahier_charge.md` impose d’authentifier l’utilisateur et d’associer chaque session à un `userId` (Sections 11.2, 12.4, 15, 19), sans définir ni collection `users`, ni endpoints `/auth/*`, ni méthode d’authentification (JWT, session cookie, SSO de la plateforme hôte, ou comptes pré-créés). Quel mécanisme doit être retenu ? | Phase 2 (`api-contract.md`) & Phase 3 (`backend-plan.md`) |
| **OQ-2** | **Champs complémentaires de `simulations` et de la carte catalogue** : l’Étape 1 (Section 4) indique l’affichage du « défi principal » et du « niveau de difficulté » sur la carte `/simulations`, champs absents de l’exemple JSON `simulations` (Section 12.1). Ces champs doivent-ils être ajoutés au schéma `simulations` ? | Phase 2 (`api-contract.md`) & Phase 3 (`backend-plan.md`) |
| **OQ-3** | **Comportement exact de « مغادرة الاجتماع » (barre supérieure, Section 6.2)** : doit-il sauvegarder l’état courant (brouillon) et ramener vers `/simulations` en conservant la session reprenable via `/sessions/:sessionId`, ou demander une confirmation ? | Phase 4 (`frontend-plan.md`) |
| **OQ-4** | **Contenu détaillé des paires de fichiers `Simulation/`** : quand les 12 fichiers (`Fichier A` et `Fichier B` pour les 6 simulations) seront-ils disponibles dans `Simulation/` pour alimenter les règles spécifiques des simulations 2 à 6 et les dialogues de toutes les simulations ? | Phase 3 (`backend-plan.md`) & Phase 4 (`frontend-plan.md`) |
