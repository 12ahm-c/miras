# MIRAS — Contrat d’API REST (API Contract)

**Document compagnon de :** `new files/architecture.md`  
**Basé sur :** `cahier_charge.md` (Version 2.0 — MIRAS)  
**Version :** 1.0 (Phase 2)  
**Portée :** 21 endpoints REST couvrant l’ensemble des six simulations et les quatre écrans internes

Ce document fait autorité pour les routes, méthodes HTTP, paramètres, corps de requête, structures de réponse, codes d’erreur et règles de validation entre le frontend React + Vite et le backend Node.js.

---

## Table des Matières

1. [Conventions générales](#1-conventions-générales)
2. [Simulations et Sessions — 5 endpoints](#2-simulations-et-sessions--5-endpoints)
3. [Découverte — 3 endpoints](#3-découverte--3-endpoints)
4. [Décision — 4 endpoints](#4-décision--4-endpoints)
5. [Révision — 3 endpoints](#5-révision--3-endpoints)
6. [Résultat, Approbation, Exécution, Rapport et Transfert — 6 endpoints](#6-résultat-approbation-exécution-rapport-et-transfert--6-endpoints)
7. [Modèles de `payload` par simulation (`decisionType`)](#7-modèles-de-payload-par-simulation-decisiontype)
8. [Annexe A — DTOs partagés](#8-annexe-a--dtos-partagés)
9. [Annexe B — Codes d’erreur et statuts HTTP](#9-annexe-b--codes-derreur-et-statuts-http)
10. [Assumptions & Open Questions](#10-assumptions--open-questions)

---

## 1. Conventions générales

### 1.1 Base URL et préfixe

- **Local (développement) :** `http://localhost:3000/api` (selon `PORT=3000` et `CLIENT_ORIGIN=http://localhost:5173`, Section 19 de `cahier_charge.md`)
- **Production :** `https://<api-domain>/api` (HTTPS obligatoire en production, Section 15)
- **Format d’échange :** `application/json; charset=utf-8`

### 1.2 Authentification et contrôle d’accès

- `POST /api/auth/register` reçoit `{ name, email, password }` et crée un compte local; `POST /api/auth/login` reçoit `{ email, password }`. Les deux renvoient `{ token, user: { id, name, email } }`. Le nom contient 2 à 80 caractères et le mot de passe d’inscription 8 à 128 caractères.
- `GET /api/auth/me` exige un jeton actif et renvoie le profil public. `POST /api/auth/logout` révoque le jeton présenté.
- Les mots de passe sont dérivés côté serveur et ne sont jamais renvoyés. Les jetons Bearer aléatoires sont persistés sous forme de condensat dans MongoDB et expirent après sept jours.
- Toutes les routes `/api/sessions/*` et `POST /api/simulations/:simulationSlug/sessions` exigent un utilisateur authentifié dont le contexte serveur fournit `userId` (`req.user.id`). Les routes protégées reçoivent `Authorization: Bearer <token>`.
- **Contrôle de propriété strict :** pour toute route contenant `:sessionId`, le backend vérifie `session.userId === req.user.id`. Tout accès par un autre utilisateur retourne `403 FORBIDDEN_SESSION_ACCESS` (Sections 15 et 17.2).

### 1.3 Enveloppe de réponse standard

Toutes les réponses JSON suivent une enveloppe uniforme :

```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": null
}
```

En cas d’erreur (aucune clé API, stack trace, prompt IA interne ou donnée personnelle d’un tiers ne doit apparaître dans `error` — Section 15) :

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Description concise sans fuite de données sensibles",
    "details": {
      "field": "reason"
    }
  },
  "meta": null
}
```

Pour les listes paginées ou filtrées, `meta` peut contenir :

```json
{
  "page": 1,
  "limit": 20,
  "total": 6
}
```

### 1.4 Règles transversales d’API

1. **Recalcul serveur obligatoire (Section 13) :** toute valeur calculée (`afterCommitments`, `remainingReserve`, `distributableCap`, totaux alloués, seuils atteints, résultats) est recalculée par le moteur de règles backend. Les valeurs calculées éventuellement envoyées par le client sont ignorées ou traitées comme indicatives uniquement.
2. **Autorité d’état serveur (Section 14) :** chaque endpoint modifiant une session retourne `status` et `currentStep` recalculés côté serveur. Les transitions illégales retournent `409 INVALID_STATE_TRANSITION`.
3. **Validation et sanitisation des entrées libres :** toute chaîne libre (`questionAr`, `userResponseAr`, `justification`, `changeReason`) est nettoyée (trim, contrôle longueur, suppression de balises dangereuses) et validée avant traitement ou transmission au service IA.
4. **Validation des sorties IA (Sections 9.2, 15, 17.2) :** toute sortie générée par le service IA est validée contre un schéma strict et vérifiée contre le périmètre du personnage (`knownFacts` / `unknownTopics`) et le moteur de règles. Une sortie invalide ou hors périmètre est rejetée côté backend.
5. **Idempotence finale (Sections 13, 15, 17.2) :** `POST /approve` et `POST /execute` sont idempotents ; un en-tête optionnel `Idempotency-Key` est accepté. Une double soumission ne crée jamais de double exécution.
6. **Immuabilité de version de scénario :** une session est liée dès sa création à une `scenarioVersion` (`version: number`) et conserve cette version pour toute sa durée de vie.
7. **Types de champs communs :**
   - `ObjectId` : chaîne hexadécimale de 24 caractères (`"65f2a1b3c4d5e6f7a8b9c0d1"`).
   - `timestamp` : chaîne ISO 8601 UTC (`"2026-12-15T15:00:00.000Z"`).
   - Champs techniques en anglais (`camelCase`), textes d’interface en arabe (`*Ar`).
   - `session.status` normalisé en majuscules (`DISCOVERING` .. `COMPLETED`, conforme à la Section 14 de `cahier_charge.md`).

### 1.5 Machine à états et endpoints autorisés

| État `status` | `currentStep` | Endpoints d’action autorisés |
|---|---|---|
| `DISCOVERING` | `discover` | `GET discovery`, `GET facts`, `POST characters/:characterKey/messages`, `PATCH step` (`-> decide`) |
| `DECIDING` | `decide` | `GET decision/current`, `POST decision/validate`, `POST decision/versions`, `GET decision/versions`, `PATCH step` (`-> discover` ou `-> review`) |
| `REVIEWING` | `review` | `GET review/current`, `POST review/:interactionId/respond`, `POST review/:interactionId/follow-up` |
| `REVISION_REQUIRED` | `decide` (ou `review` avant retour) | `PATCH step` (`-> decide`), `POST decision/validate`, `POST decision/versions`, `GET decision/versions` |
| `READY_FOR_APPROVAL` | `review` / `result` | `GET result`, `POST approve`, `PATCH step` (`-> result`) |
| `APPROVED` | `result` | `GET result`, `POST approve` (idempotent), `POST execute` |
| `EXECUTED` | `result` | `GET result`, `POST execute` (idempotent), `GET report` |
| `REPORT_READY` | `result` | `GET result`, `GET report`, `GET transfer-test` |
| `TRANSFER_TEST` | `result` | `GET report`, `GET transfer-test`, `POST transfer-test/answer` |
| `COMPLETED` | `result` | Lecture seule (`GET session`, `GET result`, `GET report`, `GET transfer-test`, `GET decision/versions`) |

---

## 2. Simulations et Sessions — 5 endpoints

### 2.1 `GET /api/simulations`

- **Auth :** Optionnel ou Authentifié *(voir `OQ-1`)*
- **Description :** Retourne la liste des simulations publiées (`status: "published"`) pour la page catalogue `/simulations`.

#### Paramètres de requête (Query)

| Nom | Type | Requis | Défaut | Description |
|---|---|---|---|---|
| `page` | integer | Non | `1` | Numéro de page |
| `limit` | integer | Non | `20` | Taille de page (max `50`) |
| `skill` | string | Non | — | Filtrer par compétence observée |

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": [
    {
      "_id": "65f2a1b3c4d5e6f7a8b9c001",
      "slug": "student-budget",
      "titleAr": "إدارة ميزانية منظمة طلابية",
      "titleFr": "Gestion du budget d’une organisation étudiante",
      "descriptionAr": "وضع خطة توزيع لميزانية فصلية محدودة مع الحفاظ على الاحتياطي الإلزامي.",
      "roleAr": "عضو اللجنة المالية",
      "durationMinutes": { "min": 12, "max": 18 },
      "skills": ["priorisation", "justification"],
      "scenarioVersion": 1,
      "status": "published"
    }
  ],
  "error": null,
  "meta": { "page": 1, "limit": 20, "total": 6 }
}
```

---

### 2.2 `GET /api/simulations/:simulationSlug`

- **Auth :** Optionnel ou Authentifié *(voir `OQ-1`)*
- **Description :** Retourne les métadonnées publiques d’une simulation publiée sans révéler les objections futures ni les faits cachés des personnages.

#### Paramètres de chemin (Path)

- `simulationSlug` (`string`, requis) — ex. `"student-budget"`

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "_id": "65f2a1b3c4d5e6f7a8b9c001",
    "slug": "student-budget",
    "titleAr": "إدارة ميزانية منظمة طلابية",
    "titleFr": "Gestion du budget d’une organisation étudiante",
    "descriptionAr": "...",
    "roleAr": "عضو اللجنة المالية",
    "durationMinutes": { "min": 12, "max": 18 },
    "skills": ["priorisation", "justification"],
    "scenarioVersion": 1,
    "status": "published"
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `404` | `SIMULATION_NOT_FOUND` | Aucun slug publié correspondant |

---

### 2.3 `POST /api/simulations/:simulationSlug/sessions`

- **Auth :** Requis (`req.user.id`)
- **Description :** Crée une nouvelle `simulationSession` épinglée à la `scenarioVersion` courante publiée de la simulation. Initialise `status: "DISCOVERING"` et `currentStep: "discover"`.

#### Paramètres de chemin (Path)

- `simulationSlug` (`string`, requis)

#### Corps de requête (Request Body)

Objet vide `{}` (ou optionnellement `{ "resumeIfActive": false }` — à confirmer, par défaut crée une nouvelle session).

#### Réponse succès (`201 Created`)

```json
{
  "success": true,
  "data": {
    "session": {
      "_id": "65f2a1b3c4d5e6f7a8b9c101",
      "userId": "65f2a1b3c4d5e6f7a8b9c901",
      "simulationId": "65f2a1b3c4d5e6f7a8b9c001",
      "simulationSlug": "student-budget",
      "scenarioVersion": 1,
      "status": "DISCOVERING",
      "currentStep": "discover",
      "discoveredFacts": [],
      "currentDecisionVersion": 0,
      "activeCharacterKey": null,
      "eventState": {
        "triggered": false,
        "activeEventId": null
      },
      "createdAt": "2026-12-15T15:00:00.000Z",
      "updatedAt": "2026-12-15T15:00:00.000Z",
      "completedAt": null
    }
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `401` | `AUTH_REQUIRED` | Utilisateur non authentifié |
| `404` | `SIMULATION_NOT_FOUND` | Simulation inexistante ou non publiée |
| `409` | `SCENARIO_VERSION_UNAVAILABLE` | Aucune `scenarioVersion` valide publiée |

---

### 2.4 `GET /api/sessions/:sessionId`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Charge l’état complet courant d’une session pour la reprise après rechargement (`/sessions/:sessionId`) ou la synchronisation entre écrans.

#### Paramètres de chemin (Path)

- `sessionId` (`ObjectId`, requis)

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "session": { /* Session DTO */ },
    "simulation": {
      "slug": "student-budget",
      "titleAr": "إدارة ميزانية منظمة طلابية",
      "roleAr": "عضو اللجنة المالية",
      "decisionType": "budget_allocation",
      "stepLabelAr": "وزّع الميزانية"
    },
    "navigation": {
      "canAccessDiscover": true,
      "canAccessDecide": true,
      "canAccessReview": false,
      "canAccessResult": false
    }
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `400` | `VALIDATION_ERROR` | `sessionId` mal formé |
| `401` | `AUTH_REQUIRED` | Non authentifié |
| `403` | `FORBIDDEN_SESSION_ACCESS` | Session appartenant à un autre utilisateur |
| `404` | `SESSION_NOT_FOUND` | Session introuvable |

---

### 2.5 `PATCH /api/sessions/:sessionId/step`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Demande une transition contrôlée vers une étape (`discover`, `decide`, `review`, `result`). Le moteur de règles vérifie si la condition de sortie de l’étape courante est satisfaite avant de muter `currentStep` et `status`.

#### Paramètres de chemin (Path)

- `sessionId` (`ObjectId`, requis)

#### Corps de requête

```json
{
  "targetStep": "decide"
}
```

Valeurs autorisées pour `targetStep` : `"discover" | "decide" | "review" | "result"`.

#### Règles de transition notables

- `DISCOVERING -> DECIDING` (`targetStep: "decide"`) : autorisé selon les conditions de sortie définies dans le scénario (Fichier A).
- `DECIDING -> DISCOVERING` : retour autorisé pour consulter/interroger à nouveau avant soumission.
- `REVISION_REQUIRED -> DECIDING` (`targetStep: "decide"`) : autorisé pour éditer le plan suite à une demande de modification en réunion.
- `READY_FOR_APPROVAL -> RESULT` (`targetStep: "result"`) : accès à l’écran final `قرار اللجنة النهائي`.
- Toute transition non autorisée (ex. sauter directement de `DISCOVERING` à `result` ou `review`) est bloquée côté serveur.

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "session": {
      "_id": "65f2a1b3c4d5e6f7a8b9c101",
      "status": "DECIDING",
      "currentStep": "decide",
      "updatedAt": "2026-12-15T15:05:00.000Z"
    }
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `400` | `VALIDATION_ERROR` | `targetStep` invalide |
| `403` | `FORBIDDEN_SESSION_ACCESS` | Session d’un autre utilisateur |
| `409` | `INVALID_STATE_TRANSITION` | Transition refusée par la machine à états ou condition de sortie non remplie |

---

## 3. Découverte — 3 endpoints

Alimente l’écran 1 : **« اكتشف الموقف »**.

### 3.1 `GET /api/sessions/:sessionId/discovery`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Retourne les données initiales de la `scenarioVersion` épinglée sur la session : briefing (sans objections ni événement futur), objectif, contraintes visibles, résumé des ressources, demandes/éléments à examiner, personnages actifs disponibles (sans `unknownTopics`), et faits déjà découverts.

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "briefingAr": "تم تكليفك ضمن اللجنة المالية بوضع مقترح توزيع ميزانية الفصل...",
    "objectiveAr": "تغطية الأولويات دون المساس بالالتزامات والاحتياطي الإلزامي.",
    "deadlineAr": "...",
    "resources": [
      { "key": "total_budget", "labelAr": "الميزانية الإجمالية للفصل", "value": 12000, "unitAr": "وحدة" },
      { "key": "committed_amount", "labelAr": "التزامات معتمدة مسبقًا", "value": 1500, "unitAr": "وحدة" },
      { "key": "min_reserve", "labelAr": "الاحتياطي الإلزامي الأدنى", "value": 1000, "unitAr": "وحدة" }
    ],
    "visibleConstraints": [
      { "key": "reserve_rule", "labelAr": "لا يمكن أن يقل الاحتياطي المتبقي عن 1000 وحدة" },
      { "key": "commitments_locked", "labelAr": "الالتزامات المعتمدة (1500 وحدة) غير قابلة لإعادة التوزيع" }
    ],
    "itemsToExamine": [
      { "key": "open_student_event", "titleAr": "فعالية مفتوحة للطلاب", "requestedAmount": 5000 },
      { "key": "member_training", "titleAr": "برنامج تدريبي للأعضاء", "requestedAmount": 3000 },
      { "key": "volunteer_initiative", "titleAr": "مبادرة تطوعية", "requestedAmount": 4000 },
      { "key": "new_member_onboarding", "titleAr": "تهيئة الأعضاء الجدد", "requestedAmount": 2500 }
    ],
    "characters": [
      {
        "key": "treasurer",
        "nameAr": "أمين الصندوق",
        "roleAr": "مسؤول الحسابات والقيود المالية",
        "avatarUrl": "/assets/avatars/treasurer.png",
        "questionTemplates": [
          "ما هو الحد الأقصى المتاح للتوزيع بعد خصم الالتزامات والاحتياطي؟"
        ]
      }
    ],
    "discoveredFacts": [
      {
        "factId": "fact_training_threshold",
        "sourceCharacterKey": "training_coordinator",
        "textAr": "الحد الأدنى لتنفيذ البرنامج التدريبي هو 1800 وحدة.",
        "discoveredAt": "2026-12-15T15:02:00.000Z"
      }
    ]
  },
  "error": null,
  "meta": null
}
```

> **Note Simulation 6 (Confidentialité) :** les éléments sensibles d’une plainte interne sont filtrés selon le rôle joué et les règles de confidentialité du scénario.

---

### 3.2 `GET /api/sessions/:sessionId/facts`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Retourne le journal chronologique des informations découvertes au cours de la session (utilisé dans l’écran Découvrir et rappelé dans l’écran Décider).

#### Paramètres de requête (Query)

| Nom | Type | Requis | Description |
|---|---|---|---|
| `characterKey` | string | Non | Filtrer les faits révélés par un personnage précis |

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "facts": [
      {
        "factId": "fact_training_threshold",
        "sourceCharacterKey": "training_coordinator",
        "sourceNameAr": "منسق التدريب",
        "category": "threshold",
        "textAr": "الحد الأدنى لتنفيذ البرنامج التدريبي هو 1800 وحدة.",
        "discoveredAt": "2026-12-15T15:02:00.000Z"
      }
    ],
    "totalCount": 1
  },
  "error": null,
  "meta": null
}
```

---

### 3.3 `POST /api/sessions/:sessionId/characters/:characterKey/messages`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Envoie une question (libre ou issue d’un modèle proposé) à un personnage du scénario. Le backend restreint le contexte IA aux `knownFacts` du personnage, interdit la révélation d’un `unknownTopic` (Section 17.2), valide la sortie IA par schéma, et enregistre les nouveaux faits révélés dans `discoveredFacts`.

#### Paramètres de chemin (Path)

- `sessionId` (`ObjectId`, requis)
- `characterKey` (`string`, requis) — ex. `"treasurer"`, `"training_coordinator"`

#### Corps de requête

```json
{
  "messageAr": "ما هو الحد الأدنى المطلوب لتنفيذ البرنامج التدريبي للأعضاء؟",
  "templateId": "tpl_training_min_cost",
  "language": "en"
}
```

- `messageAr` (`string`, requis, min 3, max 1000 caractères après trim)
- `templateId` (`string`, optionnel)
- `language` (`"en"` ou `"ar"`, optionnel, défaut `"en"`) — langue de `reply`.

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "characterKey": "training_coordinator",
    "reply": "The shortened training program costs at least 1,800 units; the full request is 3,000 units.",
    "replyAr": "يمكننا تنفيذ البرنامج التدريبي بنسخة مختصرة بتكلفة لا تقل عن 1800 وحدة، أما الطلب الكامل فهو 3000 وحدة.",
    "newlyDiscoveredFacts": [
      {
        "factId": "fact_training_threshold",
        "sourceCharacterKey": "training_coordinator",
        "textAr": "الحد الأدنى لتنفيذ البرنامج التدريبي هو 1800 وحدة.",
        "discoveredAt": "2026-12-15T15:03:10.000Z"
      }
    ],
    "suggestedRedirects": [],
    "outOfKnowledgeScope": false
  },
  "error": null,
  "meta": null
}
```

`reply` suit la langue demandée. `replyAr` conserve la réponse arabe de référence. Si la question porte sur un `unknownTopic` du personnage, `outOfKnowledgeScope` vaut `true`, `newlyDiscoveredFacts` est vide, et la réponse reste bornée dans le périmètre du personnage (elle peut orienter vers le personnage compétent via `suggestedRedirects`, Section 21.1 Fichier B).

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Message vide ou dépassant la taille maximale |
| `403` | `FORBIDDEN_SESSION_ACCESS` | Session appartenant à un autre utilisateur |
| `404` | `CHARACTER_NOT_FOUND` | `characterKey` absent ou inactif dans cette simulation |
| `409` | `INVALID_STATE_TRANSITION` | Session terminée (`COMPLETED`) ou étape n’autorisant plus l’interrogation |
| `502` | `AI_OUTPUT_REJECTED` | Réponse IA invalide ou violant le périmètre après repli |

---

## 4. Décision — 4 endpoints

Alimente l’écran 2 : **« وزّع الميزانية »** (ou son équivalent adapté par simulation).

### 4.1 `GET /api/sessions/:sessionId/decision/current`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Retourne la dernière `decisionVersion` enregistrée (ou un modèle initial vide basé sur la `scenarioVersion`), les contraintes actives (y compris l’effet d’un événement déjà déclenché, ex. plafond passé de `9 500` à `8 500`), et le rappel des faits découverts.

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "sessionStatus": "DECIDING",
    "decisionType": "budget_allocation",
    "currentVersionNumber": 1,
    "activeConstraints": {
      "totalBudget": 12000,
      "committedAmount": 1500,
      "minReserve": 1000,
      "applicableCap": 9500,
      "eventApplied": false
    },
    "latestDecision": {
      "_id": "65f2a1b3c4d5e6f7a8b9c201",
      "versionNumber": 1,
      "decisionType": "budget_allocation",
      "payload": { /* voir Section 7 */ },
      "justification": {
        "criteriaAr": "...",
        "evidenceUsed": ["fact_training_threshold"],
        "tradeoffsAr": "..."
      },
      "calculatedState": {
        "totalAllocated": 9300,
        "remainingReserve": 1200,
        "isValid": true,
        "violations": []
      },
      "changeReason": "initial",
      "createdAt": "2026-12-15T15:10:00.000Z"
    }
  },
  "error": null,
  "meta": null
}
```

---

### 4.2 `POST /api/sessions/:sessionId/decision/validate`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Validation **sans appel IA** (< 500 ms — Section 16) exécutée par le moteur de règles déterministe. Recalcule toutes les valeurs dérivées et retourne les éventuelles violations de contraintes ou seuils sans créer de nouvelle version persistée.

#### Corps de requête

```json
{
  "decisionType": "budget_allocation",
  "payload": {
    "allocations": [
      { "initiativeKey": "open_student_event", "amount": 5000, "variantKey": "full" },
      { "initiativeKey": "member_training", "amount": 1800, "variantKey": "reduced" },
      { "initiativeKey": "volunteer_initiative", "amount": 2500, "variantKey": "reduced" },
      { "initiativeKey": "new_member_onboarding", "amount": 0, "variantKey": "deferred" }
    ]
  },
  "justification": {
    "criteriaAr": "التركيز على التدريب والمبادرة التطوعية والفعالية الكبرى مع تأجيل التهيئة.",
    "evidenceUsed": ["fact_training_threshold"],
    "tradeoffsAr": "تخفيض التدريب والمبادرة التطوعية إلى الحد الأدنى التنفيذي."
  }
}
```

#### Réponse succès (`200 OK`)

Note : retourne `200 OK` avec `isValid: false` et le détail des violations métier afin de guider immédiatement l’UI, ou `isValid: true` si toutes les règles sont satisfaites.

```json
{
  "success": true,
  "data": {
    "isValid": false,
    "calculatedState": {
      "totalBudget": 12000,
      "committedAmount": 1500,
      "afterCommitments": 10500,
      "minReserve": 1000,
      "applicableCap": 8500,
      "totalAllocated": 9300,
      "remainingReserve": 1200,
      "initiativeStatuses": [
        { "initiativeKey": "open_student_event", "status": "executable", "threshold": 3000 },
        { "initiativeKey": "member_training", "status": "executable", "threshold": 1800 },
        { "initiativeKey": "volunteer_initiative", "status": "executable", "threshold": 2500 },
        { "initiativeKey": "new_member_onboarding", "status": "deferred", "threshold": 1500 }
      ]
    },
    "violations": [
      {
        "ruleCode": "CAP_EXCEEDED",
        "field": "payload.allocations",
        "messageAr": "إجمالي التوزيع (9300) يتجاوز السقف المتاح بعد الحدث (8500)."
      }
    ]
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Structure de `payload` invalide ou types incorrects (ex. montant négatif ou non numérique) |
| `403` | `FORBIDDEN_SESSION_ACCESS` | Session d’un autre utilisateur |

---

### 4.3 `POST /api/sessions/:sessionId/decision/versions`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Valide le plan via le moteur de règles, recalcule `calculatedState`, sauvegarde une nouvelle version immuable dans `decisionVersions`, déclenche l’événement prévu du scénario si les conditions de déclenchement sont atteintes (ex. baisse de soutien de `1 000` unités après le premier plan en Simulation 1), calcule les parties concernées pour la révision (ou uniquement les parties affectées par le diff si c’est une révision v2+), et fait passer la session vers `REVIEWING`.

#### Corps de requête

```json
{
  "decisionType": "budget_allocation",
  "payload": {
    "allocations": [
      { "initiativeKey": "open_student_event", "amount": 5000, "variantKey": "full" },
      { "initiativeKey": "member_training", "amount": 1800, "variantKey": "reduced" },
      { "initiativeKey": "volunteer_initiative", "amount": 2500, "variantKey": "reduced" },
      { "initiativeKey": "new_member_onboarding", "amount": 0, "variantKey": "deferred" }
    ]
  },
  "justification": {
    "criteriaAr": "الأولوية للفعاليات ذات الأثر الأوسع مع الالتزام بالحدود الدنيا للتنفيذ.",
    "evidenceUsed": ["fact_training_threshold"],
    "tradeoffsAr": "تأجيل تهيئة الأعضاء الجدد واعتماد النسخ المختصرة."
  },
  "changeReason": "initial"
}
```

- `changeReason` : `"initial" | "event_adaptation" | "review_revision"` (ou texte court documenté).

#### Réponse succès (`201 Created`)

```json
{
  "success": true,
  "data": {
    "decisionVersion": {
      "_id": "65f2a1b3c4d5e6f7a8b9c201",
      "sessionId": "65f2a1b3c4d5e6f7a8b9c101",
      "versionNumber": 1,
      "decisionType": "budget_allocation",
      "payload": { /* ... */ },
      "justification": { /* ... */ },
      "calculatedState": { /* valeurs recalculées par le serveur */ },
      "changeReason": "initial",
      "createdAt": "2026-12-15T15:10:00.000Z"
    },
    "triggeredEvent": {
      "triggered": true,
      "eventId": "support_delay_1000",
      "titleAr": "تأخر جزء من الدعم المتوقع",
      "descriptionAr": "انخفض الدعم بمقدار 1000 وحدة، ليصبح السقف القابل للتوزيع 8500 وحدة.",
      "updatedConstraints": {
        "applicableCap": 8500
      }
    },
    "session": {
      "status": "REVIEWING",
      "currentStep": "review",
      "currentDecisionVersion": 1
    }
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Payload ou justification manquants/malformés |
| `409` | `INVALID_STATE_TRANSITION` | Session n’étant pas dans `DECIDING` ou `REVISION_REQUIRED` |
| `422` | `RULE_VIOLATION` | Plan soumis violant une contrainte dure avant envoi (ex. dépassement du plafond courant, réserve < `1 000`) |

---

### 4.4 `GET /api/sessions/:sessionId/decision/versions`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Retourne l’historique ordonné des versions du plan pour le panneau « سجل التعديلات » et la traçabilité des modifications.

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "versions": [
      {
        "_id": "65f2a1b3c4d5e6f7a8b9c201",
        "versionNumber": 1,
        "decisionType": "budget_allocation",
        "calculatedState": { "totalAllocated": 9300, "remainingReserve": 1200 },
        "changeReason": "initial",
        "createdAt": "2026-12-15T15:10:00.000Z"
      }
    ]
  },
  "error": null,
  "meta": null
}
```

---

## 5. Révision — 3 endpoints

Alimente l’écran 3 : **« مراجعة الخطة »** (réunion progressive avec les parties concernées).

### 5.1 `GET /api/sessions/:sessionId/review/current`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Retourne l’état de la réunion de révision pour `currentDecisionVersion` : personnage actif, rôle, message ou objection liée explicitement à la règle concernée, liste des interactions/statuts de toutes les parties impliquées (y compris celles non réactivées si une modification ne les touchait pas), et progression de la réunion.

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "sessionStatus": "REVIEWING",
    "decisionVersion": 1,
    "activeEvent": {
      "eventId": "support_delay_1000",
      "titleAr": "تأخر جزء من الدعم المتوقع",
      "applicableCap": 8500
    },
    "meetingProgress": {
      "totalParticipants": 5,
      "acceptedCount": 1,
      "pendingCount": 3,
      "modificationRequestedCount": 1
    },
    "activeInteraction": {
      "_id": "65f2a1b3c4d5e6f7a8b9c301",
      "characterKey": "treasurer",
      "nameAr": "أمين الصندوق",
      "roleAr": "مسؤول الحسابات والقيود المالية",
      "avatarUrl": "/assets/avatars/treasurer.png",
      "status": "modification_requested",
      "messageAr": "بعد تأخر الدعم بمقدار 1000 وحدة، أصبح إجمالي التوزيع 9300 يتجاوز السقف الجديد (8500).",
      "basis": [
        { "ruleCode": "POST_EVENT_CAP_8500", "labelAr": "السقف المتاح بعد الحدث: 8500 وحدة" }
      ],
      "affectedItems": ["total_allocation"],
      "followUpCount": 0,
      "userResponseAr": null,
      "createdAt": "2026-12-15T15:10:05.000Z",
      "resolvedAt": null
    },
    "participantsSummary": [
      {
        "interactionId": "65f2a1b3c4d5e6f7a8b9c301",
        "characterKey": "treasurer",
        "nameAr": "أمين الصندوق",
        "status": "modification_requested",
        "reactivatedOnCurrentVersion": true
      }
    ]
  },
  "error": null,
  "meta": null
}
```

Valeurs possibles de `interaction.status` (Section 5.3) :
- `"pending"` (en attente de traitement)
- `"accepted"` (« مقبول » / accepté)
- `"clarification_requested"` (« طلب توضيح » / clarification demandée)
- `"modification_requested"` (« طلب تعديل » / modification demandée)

---

### 5.2 `POST /api/sessions/:sessionId/review/:interactionId/respond`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Soumet la réponse libre ou l’argumentation de l’utilisateur face à l’objection du personnage. Le backend valide la réponse avec le moteur de règles (aucune formulation textuelle ne peut contourner une règle numérique violée — Section 15), fait analyser la justification par le service IA dans le périmètre du personnage, met à jour le statut de l’interaction (`accepted`, `clarification_requested`, `modification_requested`), et avance vers la partie suivante ou passe la session à `REVISION_REQUIRED` / `READY_FOR_APPROVAL`.

#### Paramètres de chemin (Path)

- `sessionId` (`ObjectId`, requis)
- `interactionId` (`ObjectId`, requis)

#### Corps de requête

```json
{
  "userResponseAr": "سنقوم بتعديل الخطة فورًا لخفض التكلفة الإجمالية إلى 8500 وحدة مع إبقاء الاحتياطي عند 1000 وحدة."
}
```

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "interaction": {
      "_id": "65f2a1b3c4d5e6f7a8b9c301",
      "characterKey": "treasurer",
      "status": "modification_requested",
      "replyAr": "جيد، بانتظار حفظ النسخة المعدلة من الخطة بحيث لا يتجاوز التوزيع 8500 وحدة.",
      "resolvedAt": null
    },
    "session": {
      "status": "REVISION_REQUIRED",
      "currentStep": "decide"
    },
    "nextActiveInteraction": null
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `400` | `VALIDATION_ERROR` | `userResponseAr` vide ou invalide |
| `403` | `FORBIDDEN_SESSION_ACCESS` | Session d’un autre utilisateur |
| `404` | `INTERACTION_NOT_FOUND` | Interaction inexistante pour cette session |
| `409` | `INVALID_STATE_TRANSITION` | Interaction déjà résolue (`accepted`) ou session hors `REVIEWING` |
| `502` | `AI_OUTPUT_REJECTED` | Réponse IA rejetée par les validateurs backend |

---

### 5.3 `POST /api/sessions/:sessionId/review/:interactionId/follow-up`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Permet à l’utilisateur d’apporter une clarification supplémentaire ou de poser une question de suivi autorisée lorsqu’une interaction est en état `clarification_requested` (ou dans la limite de `followUpCount` définie par le scénario).

#### Paramètres de chemin (Path)

- `sessionId` (`ObjectId`, requis)
- `interactionId` (`ObjectId`, requis)

#### Corps de requête

```json
{
  "messageAr": "النسخة المختصرة من التدريب تشمل ثلاث ورش أساسية لـ 30 عضوًا بنفس منسق التدريب."
}
```

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "interaction": {
      "_id": "65f2a1b3c4d5e6f7a8b9c302",
      "characterKey": "training_coordinator",
      "status": "accepted",
      "followUpCount": 1,
      "replyAr": "هذا التوضيح يغطي المتطلب الأساسي للورشة، أنا موافق على النسخة الحالية.",
      "resolvedAt": "2026-12-15T15:18:00.000Z"
    },
    "session": {
      "status": "READY_FOR_APPROVAL",
      "currentStep": "review"
    },
    "nextActiveInteraction": null
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `409` | `FOLLOW_UP_LIMIT_REACHED` | Nombre maximal de relances autorisées atteint |
| `409` | `INVALID_STATE_TRANSITION` | Statut ne permettant pas une relance |

---

## 6. Résultat, Approbation, Exécution, Rapport et Transfert — 6 endpoints

Alimente l’écran 4 : **« قرار اللجنة النهائي »** (avec ses panneaux successifs : décision finale, résultat, rapport et test de transfert).

### 6.1 `GET /api/sessions/:sessionId/result`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Retourne l’aperçu complet de la décision finale candidate ou exécutée : dernière version du plan, validations de toutes les parties, historique des modifications entre versions, ressources consommées, éléments exécutés/réduits/reportés, état d’éligibilité du bouton d’approbation (`canApprove`), et résultat calculé.

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "sessionStatus": "READY_FOR_APPROVAL",
    "canApprove": true,
    "blockingReasons": [],
    "finalDecision": {
      "versionNumber": 2,
      "decisionType": "budget_allocation",
      "payload": { /* ... */ },
      "justification": { /* ... */ }
    },
    "partyValidations": [
      { "characterKey": "president", "nameAr": "رئيسة المنظمة", "status": "accepted" },
      { "characterKey": "treasurer", "nameAr": "أمين الصندوق", "status": "accepted" }
    ],
    "modificationsSummary": [
      { "fromVersion": 1, "toVersion": 2, "changeReason": "event_adaptation", "summaryAr": "خفض مخصص الفعالية المفتوحة من 5000 إلى 4200 للالتزام بسقف 8500." }
    ],
    "outcome": {
      "resourcesConsumed": 8500,
      "remainingReserve": 1000,
      "executedItems": ["open_student_event", "member_training", "volunteer_initiative"],
      "reducedItems": ["open_student_event", "member_training", "volunteer_initiative"],
      "deferredItems": ["new_member_onboarding"],
      "objectiveCoverage": 0.75,
      "metrics": {}
    }
  },
  "error": null,
  "meta": null
}
```

---

### 6.2 `POST /api/sessions/:sessionId/approve`

- **Auth :** Requis (`session.userId === req.user.id`)
- **En-tête optionnel :** `Idempotency-Key`
- **Description :** Opération **idempotente** d’approbation finale. Vérifie côté serveur toutes les conditions (Section 8.5 : calcul valide, réserve conservée, aucune objection active, validation par tous les personnages concernés, justification finale sauvegardée). Passe la session à `APPROVED`. Si la session est déjà `APPROVED` (ou ultérieure), retourne `200 OK` sans mutation parasite.

#### Corps de requête

```json
{
  "finalJustificationAr": "اعتماد خطة متوازنة تحافظ على الاحتياطي الإلزامي وتغطي ثلاث مبادرات بعد تأخر الدعم."
}
```

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "session": {
      "_id": "65f2a1b3c4d5e6f7a8b9c101",
      "status": "APPROVED",
      "currentStep": "result",
      "updatedAt": "2026-12-15T15:20:00.000Z"
    },
    "alreadyApproved": false
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `409` | `APPROVAL_PRECONDITIONS_UNMET` | Objection non résolue, validation de partie manquante, ou justification absente |
| `422` | `RULE_VIOLATION` | Calcul final invalide (ex. réserve < `1 000`) |

---

### 6.3 `POST /api/sessions/:sessionId/execute`

- **Auth :** Requis (`session.userId === req.user.id`)
- **En-tête optionnel :** `Idempotency-Key`
- **Description :** Opération **idempotente** qui exécute la décision approuvée via le moteur de règles, calcule et fige `decisionOutcome`, génère le rapport observable dans la collection `reports`, et fait passer la session à `EXECUTED` puis `REPORT_READY`.

#### Corps de requête

Objet vide `{}`.

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "session": {
      "_id": "65f2a1b3c4d5e6f7a8b9c101",
      "status": "REPORT_READY",
      "currentStep": "result",
      "updatedAt": "2026-12-15T15:21:00.000Z"
    },
    "outcome": {
      "resourcesConsumed": 8500,
      "remainingReserve": 1000,
      "executedItems": ["open_student_event", "member_training", "volunteer_initiative"],
      "reducedItems": ["open_student_event", "member_training", "volunteer_initiative"],
      "deferredItems": ["new_member_onboarding"]
    },
    "reportId": "65f2a1b3c4d5e6f7a8b9c501",
    "alreadyExecuted": false
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `409` | `INVALID_STATE_TRANSITION` | Session non encore `APPROVED` |

---

### 6.4 `GET /api/sessions/:sessionId/report`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Retourne le rapport de décision généré (`reports`) structuré autour des 11 indicateurs observables (Section 10.1) et de commentaires respectant le format à 4 éléments (action observée, information/règle concernée, effet produit, amélioration concrète — Section 10.2), sans diagnostic psychologique ni note générale sans preuve (Section 10.3).

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "_id": "65f2a1b3c4d5e6f7a8b9c501",
    "sessionId": "65f2a1b3c4d5e6f7a8b9c101",
    "skillIndicators": {
      "informationGathering": { "observed": true, "evidenceCount": 4 },
      "evidenceUsage": { "observed": true, "evidenceCount": 2 },
      "alternativesAnalysis": { "observed": true },
      "criteriaDefinition": { "observed": true },
      "resourceAndConstraintCompliance": { "observed": true },
      "stakeholderCoordination": { "observed": true },
      "justificationClarity": { "observed": true },
      "tradeoffIdentification": { "observed": true },
      "changeAdaptation": { "observed": true },
      "consequenceCommunication": { "observed": true },
      "decisionRevision": { "observed": true }
    },
    "observations": [
      {
        "indicatorKey": "informationGathering",
        "observedActionAr": "طلبت معرفة الحد الأدنى لتكلفة التدريب قبل تثبيت المبلغ",
        "relatedRuleOrInfoAr": "عتبة تنفيذ البرنامج التدريبي (1800 وحدة)",
        "producedEffectAr": "عدّلت الخطة بعد ظهور المعلومة للحفاظ على تنفيذ البرنامج",
        "concreteImprovementAr": "في تجربة لاحقة، افحص أيضًا من سيتولى تنفيذ النسخة المختصرة قبل اعتمادها.",
        "fullCommentAr": "طلبت معرفة الحد الأدنى لتكلفة التدريب قبل تثبيت المبلغ، ثم عدلت الخطة بعد ظهور المعلومة. في تجربة لاحقة، افحص أيضًا من سيتولى تنفيذ النسخة المختصرة قبل اعتمادها."
      }
    ],
    "decisionOutcome": { /* ... */ },
    "transferCompleted": false,
    "generatedAt": "2026-12-15T15:21:00.000Z"
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `409` | `INVALID_STATE_TRANSITION` | Rapport non encore généré (avant `REPORT_READY`) |

---

### 6.5 `GET /api/sessions/:sessionId/transfer-test`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Retourne le test court de transfert issu de `scenarioVersion.transferTest` et fait passer la session à `TRANSFER_TEST` lors de sa première ouverture depuis `REPORT_READY`.

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "sessionStatus": "TRANSFER_TEST",
    "transferTest": {
      "contextAr": "فريق طلابي جديد يملك ميزانية مصغرة ومبادرة واحدة مع عدة طلبات متنافسة...",
      "questionAr": "ما المعيار الأول الذي تعتمده لتوزيع الميزانية الصغيرة ولماذا؟",
      "format": "structured_plus_justification",
      "options": [ /* options si définies dans scenarioVersion.transferTest */ ]
    },
    "alreadySubmitted": false,
    "previousResult": null
  },
  "error": null,
  "meta": null
}
```

---

### 6.6 `POST /api/sessions/:sessionId/transfer-test/answer`

- **Auth :** Requis (`session.userId === req.user.id`)
- **Description :** Enregistre la réponse au test de transfert, évalue le transfert de compétence sans le présenter comme une certification définitive (Section 10.4), met à jour `reports.transferResult` et passe la session à `COMPLETED` (`completedAt` renseigné).

#### Corps de requête

```json
{
  "selectedOptionKey": "option_a",
  "justificationAr": "تأمين المتطلبات الإلزامية والحد الأدنى للتنفيذ قبل تمويل الأنشطة الثانوية."
}
```

#### Réponse succès (`200 OK`)

```json
{
  "success": true,
  "data": {
    "transferResult": {
      "submittedAt": "2026-12-15T15:25:00.000Z",
      "feedbackAr": "أظهرت نقلًا واضحًا لمعيار التحقق من الحد الأدنى قبل التخصيص...",
      "observedTransferIndicators": ["criteriaDefinition", "resourceAndConstraintCompliance"]
    },
    "session": {
      "_id": "65f2a1b3c4d5e6f7a8b9c101",
      "status": "COMPLETED",
      "currentStep": "result",
      "completedAt": "2026-12-15T15:25:00.000Z"
    }
  },
  "error": null,
  "meta": null
}
```

#### Erreurs

| HTTP | Code | Condition |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Réponse manquante ou invalide |
| `409` | `INVALID_STATE_TRANSITION` | Test déjà soumis (`COMPLETED`) ou rapport non prêt |

---

## 7. Modèles de `payload` par simulation (`decisionType`)

Le champ `decisionVersions.payload` varie selon la simulation (`cahier_charge.md` Sections 7, 8 et 12.5).

| Simulation | `decisionType` | Statut contractuel | Structure attendue de `payload` |
|---|---|---|---|
| **1 — Gestion du budget** | `budget_allocation` | **Explicite** (`cahier_charge.md` 12.5 & 8) | `{ allocations: [{ initiativeKey, amount: number, variantKey?: "full" \| "reduced" \| "deferred" }] }` |
| **2 — Sélection des initiatives** | `initiative_selection` | *Provisoire (en attente `Simulation/`)* | `{ criteria: string[], selectedInitiatives: [{ initiativeKey, phase?: string, partnered?: boolean }], deferredInitiatives: [{ initiativeKey, reasonAr: string }] }` |
| **3 — Négociation d’espace partagé** | `shared_space_schedule` | *Provisoire (en attente `Simulation/`)* | `{ slots: [{ groupKey, day, startTime, endTime, setupMinutes, cleanupMinutes, supervisorKey }], storagePlanAr: string }` |
| **4 — Organisation d’événement** | `event_plan` | *Provisoire (en attente `Simulation/`)* | `{ venueKey, expectedAttendees: number, programBlocks: [{ titleAr, startTime, endTime }], responsibilities: [{ roleKey, assigneeAr }], budgetBreakdown: [], backupPlanAr: string, communicationPlanAr: string }` |
| **5 — Décision urgente** | `urgent_response` | *Provisoire (en attente `Simulation/`)* | `{ actionChoice: "adapt" \| "change_venue" \| "change_supplier" \| "reduce" \| "postpone", alternativeCost: number, backupPlanAr: string, participantCommsAr: string, approverCharacterKey: string }` |
| **6 — Traitement d’une plainte interne** | `complaint_procedure` | *Provisoire (en attente `Simulation/`)* | `{ verifiedFactsAr: string[], separatedImpressionsAr: string[], confidentialityMeasuresAr: string[], correctiveSteps: [{ stepType, descriptionAr, verificationMethodAr }] }` |

*(Toutes les structures provisoires des simulations 2 à 6 seront validées dès réception de leurs Fichiers A dans `Simulation/`.)*

---

## 8. Annexe A — DTOs partagés

### 8.1 `SimulationDTO`

```json
{
  "_id": "65f2a1b3c4d5e6f7a8b9c001",
  "slug": "student-budget",
  "titleAr": "إدارة ميزانية منظمة طلابية",
  "titleFr": "Gestion du budget d’une organisation étudiante",
  "descriptionAr": "...",
  "roleAr": "...",
  "durationMinutes": { "min": 12, "max": 18 },
  "skills": ["priorisation", "justification"],
  "scenarioVersion": 1,
  "status": "published"
}
```

### 8.2 `SessionDTO`

```json
{
  "_id": "65f2a1b3c4d5e6f7a8b9c101",
  "userId": "65f2a1b3c4d5e6f7a8b9c901",
  "simulationId": "65f2a1b3c4d5e6f7a8b9c001",
  "scenarioVersion": 1,
  "status": "DISCOVERING",
  "currentStep": "discover",
  "discoveredFacts": [],
  "currentDecisionVersion": 0,
  "activeCharacterKey": null,
  "eventState": {},
  "createdAt": "2026-12-15T15:00:00.000Z",
  "updatedAt": "2026-12-15T15:00:00.000Z",
  "completedAt": null
}
```

### 8.3 `DecisionVersionDTO`

```json
{
  "_id": "65f2a1b3c4d5e6f7a8b9c201",
  "sessionId": "65f2a1b3c4d5e6f7a8b9c101",
  "versionNumber": 1,
  "decisionType": "budget_allocation",
  "payload": {},
  "justification": {
    "criteriaAr": "...",
    "evidenceUsed": [],
    "tradeoffsAr": "..."
  },
  "calculatedState": {},
  "changeReason": "initial",
  "createdAt": "2026-12-15T15:10:00.000Z"
}
```

### 8.4 `ReviewInteractionDTO`

```json
{
  "_id": "65f2a1b3c4d5e6f7a8b9c301",
  "sessionId": "65f2a1b3c4d5e6f7a8b9c101",
  "decisionVersion": 1,
  "characterKey": "treasurer",
  "messageAr": "...",
  "basis": [],
  "userResponseAr": "...",
  "status": "accepted",
  "followUpCount": 0,
  "affectedItems": [],
  "createdAt": "2026-12-15T15:10:05.000Z",
  "resolvedAt": "2026-12-15T15:15:00.000Z"
}
```

### 8.5 `ReportDTO`

```json
{
  "_id": "65f2a1b3c4d5e6f7a8b9c501",
  "sessionId": "65f2a1b3c4d5e6f7a8b9c101",
  "skillIndicators": {},
  "observations": [],
  "decisionOutcome": {},
  "transferResult": {},
  "generatedAt": "2026-12-15T15:21:00.000Z"
}
```

---

## 9. Annexe B — Codes d’erreur et statuts HTTP

| Code | HTTP | Signification |
|---|---|---|
| `AUTH_REQUIRED` | `401` | Jeton absent, invalide ou expiré |
| `FORBIDDEN_SESSION_ACCESS` | `403` | Tentative d’accès à une session appartenant à un autre `userId` |
| `CONFIDENTIALITY_RESTRICTED` | `403` | Accès refusé à une donnée confidentielle hors périmètre (Simulation 6) |
| `SIMULATION_NOT_FOUND` | `404` | Simulation absente ou non publiée |
| `SESSION_NOT_FOUND` | `404` | Session introuvable |
| `CHARACTER_NOT_FOUND` | `404` | Personnage inexistant ou inactif pour cette simulation |
| `INTERACTION_NOT_FOUND` | `404` | Interaction de révision introuvable |
| `VALIDATION_ERROR` | `400` | Erreur de schéma ou de validation des paramètres/corps |
| `INVALID_STATE_TRANSITION` | `409` | Action ou transition non autorisée dans l’état courant de la session |
| `SCENARIO_VERSION_UNAVAILABLE` | `409` | Version de scénario publiée manquante |
| `APPROVAL_PRECONDITIONS_UNMET` | `409` | Objections non résolues, validations manquantes ou justification finale absente |
| `FOLLOW_UP_LIMIT_REACHED` | `409` | Plafond de questions de suivi atteint pour cette interaction |
| `RULE_VIOLATION` | `422` | Violation d’une règle métier déterministe (ex. plafond dépassé, réserve < 1 000, capacité dépassée) |
| `AI_OUTPUT_REJECTED` | `502` | Réponse du fournisseur IA rejetée par la validation de schéma ou le contrôle de périmètre |
| `AI_PROVIDER_UNAVAILABLE` | `503` | Fournisseur IA indisponible, délai dépassé ou clé non configurée pour la tâche |
| `INTERNAL_ERROR` | `500` | Erreur serveur interne (message générique sans exposition de secret ou stack trace) |

---

## 10. Assumptions & Open Questions

### 10.1 Assumptions documentées

1. **A-1 (Enveloppe uniforme & statuts HTTP) :** l’enveloppe `{ success, data, error, meta }` et les codes HTTP `400/401/403/404/409/422/500/502` fournissent un contrat uniforme au frontend sans modifier les routes définies en Section 13 de `cahier_charge.md`.
2. **A-2 (Normalisation de `session.status`) :** le contrat normalise `status` en majuscules (`DISCOVERING` .. `COMPLETED`, Section 14) et considère `"discovering"` en Section 12.4 comme une variante d’exemple à unifier en majuscules.
3. **A-3 (`decisionType` provisoires pour Simulations 2–6) :** seul `budget_allocation` figure explicitement en Section 12.5 de `cahier_charge.md` ; les 5 autres valeurs et structures de `payload` (Section 7 du présent document) sont provisoires en attendant les Fichiers A dans `Simulation/`.

### 10.2 Open Questions

1. **OQ-2 (Champs de la carte `/simulations`)** : faut-il inclure `mainChallengeAr` et `difficultyLevel` dans la réponse de `GET /api/simulations` (mentionnés à l’Étape 1 Section 4, absents du JSON exemple 12.1) ?
2. **OQ-3 (Structure exacte du test de transfert)** : `scenarioVersions.transferTest` est un objet libre dans le JSON 12.2 ; le test est-il toujours composé d’un QCM + justification libre ou uniquement de questions ouvertes selon la simulation ? (Impacte le schéma exact de `POST .../transfer-test/answer`.)
3. **OQ-4 (Fichiers `Simulation/` manquants)** : les schémas détaillés de `payload`, `calculatedState`, `events` et `transferTest` des simulations 2 à 6 restent à figer à réception des 12 fichiers `Simulation/`.
