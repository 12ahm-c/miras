# MIRAS — Plan d’implémentation frontend

Phase 4 · React + Vite · Interface arabe RTL · TypeScript recommandé

## 1. Périmètre et références

Le [cahier des charges](../cahier_charge.md) § 4 décrit huit étapes pédagogiques. Les sections 5 et 6 les regroupent en quatre espaces internes. Le choix initial appartient à la plateforme générale. Le rapport et le transfert restent dans le quatrième espace. Suivre [architecture.md](architecture.md) § 9, [api-contract.md](api-contract.md) sections 1 à 9 et [backend-plan.md](backend-plan.md) pour les transitions et la publication.

Les maquettes sont présentes sous [images](../images/). Les liens du § 3 corrigent leur emplacement pour cette lecture. Les règles fonctionnelles et le contenu publié priment sur les exemples visuels.

## 2. Entrée, navigation et état

1. Entrée `/` — présenter l’idée de Miras, sa promesse et des liens vers `/register` et `/login`. Les formulaires appellent `POST /api/auth/register` et `POST /api/auth/login`; après succès, garder le jeton d’accès de l’onglet et charger le profil via `GET /api/auth/me`. Prévoir la déconnexion avec `POST /api/auth/logout` et renvoyer vers la page d’accueil.
2. Catalogue `/simulations` — consommer `GET /api/simulations` (page, limite et compétence si demandées) et `GET /api/simulations/:simulationSlug`. Carte avec rôle, situation, défi principal, compétences, durée et difficulté. Les deux champs défi et difficulté restent à contractualiser. Ne pas les déduire du titre. Si aucune simulation publiée, afficher un état vide sans carte fictive. Toute création de session exige un jeton valide.
3. Sur « ابدأ », verrouiller le bouton et appeler une seule fois `POST /api/simulations/:simulationSlug/sessions`. Le client HTTP envoie le Bearer du compte authentifié. Un rôle simulé ne débloque aucune action technique.
4. Reprise via `/sessions/:sessionId` — lire `GET /api/sessions/:sessionId`, résoudre la simulation, sa version, `status`, `currentStep` et `navigation`. Placer l’utilisateur dans la route permise. Proposition pour les routes par slug, conserver uniquement la référence de session dans l’état d’historique de l’onglet et la revérifier après rechargement. Sans référence, revenir au catalogue sans créer de session ni déduire une session du slug.
4. Les routes ci-dessous sont relatives à `/simulations/:simulationSlug`. Les opérations relatives à **S** utilisent `/api/sessions/:sessionId`. Une navigation demandée passe par `PATCH S/step` avec `targetStep` quand le contrat l’autorise. Un changement d’URL, le bouton retour ou une étape visuellement active ne change aucun droit.

| État reçu | Affichage et prochaine action |
|---|---|
| `DISCOVERING` | `/discover` puis demande vers `decide` selon les sorties du scénario. |
| `DECIDING` | `/decide`, retour possible vers `discover` avant dépôt, soumission vers la réunion. |
| `REVIEWING` | `/review`, interaction active uniquement. |
| `REVISION_REQUIRED` | Respecter `currentStep`. Depuis la réunion demander `decide`, puis rouvrir la version à corriger. |
| `READY_FOR_APPROVAL` | Si encore sur la réunion, demander `result`. Charger le récapitulatif avant approbation. |
| `APPROVED`, `EXECUTED` | `/result`, exécution seulement après approbation, puis attente du rapport. |
| `REPORT_READY`, `TRANSFER_TEST`, `COMPLETED` | Même espace, panneau correspondant, lecture seule après la fin. |

### Composants et données partagés

- `SimulationLayout` porte `lang="ar"`, `dir="rtl"` et la barre supérieure « مِراس », « المحاكاة », « سجل التعديلات », « مغادرة الاجتماع » et l’espace utilisateur. En bas, « استكشف → وزّع الميزانية → راجع الخطة → اعتمد القرار » dans l’ordre de lecture RTL. Adapter le second libellé au scénario publié. Marquer l’étape active et expliquer les actions indisponibles.
- Hypothèse A-3 retenue — « سجل التعديلات » ouvre une fenêtre accessible avec numéro, motif, date et calcul disponibles via `GET S/decision/versions` dans les états permis. Présenter l’absence de version explicitement. Hors de ces états, respecter les données autorisées et indiquer l’indisponibilité. Restituer le focus à la fermeture. L’action de sortie reste à préciser avec l’hôte, sans promesse de sauvegarde automatique.
- Séparer client HTTP typé, contexte de session, vues par étape, formulaires de décision et composants communs. Conserver en mémoire les lectures par utilisateur, session et version. Garder saisies, focus, fenêtres et état de requête dans la vue. Purger à la sortie ou au changement d’identité. Aucune donnée de plainte dans l’URL, le stockage persistant, les traces ou un cache partagé.
- Après mutation, appliquer l’état confirmé et invalider les lectures affectées. Si la réponse est partielle, relire S. Ignorer une réponse tardive d’une autre session ou d’une saisie dépassée. En cas de résultat réseau incertain, resynchroniser avant toute nouvelle soumission. Le rechargement restitue l’état enregistré.

## 3. Les quatre espaces

### 3.1 [اكتشف الموقف — Découverte](../images/miras_exploration_screen.png) · `/discover`

Afficher le briefing, le rôle, l’objectif, l’échéance, les ressources, les contraintes visibles et les dossiers à examiner de `GET S/discovery`. Placer les cartes illustrées des personnages disponibles à côté du dossier et le journal dans un panneau consultable. Masquer les informations encore à découvrir, l’événement et les objections futures.

Le dialogue sélectionne un personnage actif. Envoyer `messageAr` nettoyé (3 à 1 000 caractères) et éventuellement le `templateId` fourni à `POST S/characters/:characterKey/messages`. Afficher l’attente puis `replyAr` et les renvois autorisés. Une question hors compétence ne crée aucun fait. Intégrer `newlyDiscoveredFacts` et relire `GET S/facts`, filtrable par `characterKey`. Distinguer journal encore vide et lecture impossible. Ne pas imposer un nombre de questions à partir des tests de recette.

### 3.2 [وزّع الميزانية — Décision](../images/miras_distribution_screen_clean.png) · `/decide`

Charger `GET S/decision/current`. Initialiser depuis `latestDecision` ou le modèle vide. Afficher les contraintes actives et le rappel des faits, puis le formulaire du § 4. Associer à la décision les critères (`criteriaAr`), les faits sélectionnés (`evidenceUsed`) et les compromis (`tradeoffsAr`).

Vérifier formats et champs localement. À chaque modification pertinente, invalider le calcul précédent et envoyer `decisionType`, `payload` et `justification` à `POST S/decision/validate`. Afficher uniquement le dernier `calculatedState` confirmé. Même en HTTP 200, `isValid: false` interdit le dépôt. Relier chaque `violations[].field` au contrôle avec son `messageAr`.

Présenter une action explicite d’enregistrement de version et d’envoi en révision. Ajouter `changeReason` et appeler `POST S/decision/versions`. La réponse 201 sauvegarde la version et ouvre la réunion. Ne pas doubler avec un second PATCH. Afficher `triggeredEvent` seulement quand le serveur le déclenche. Une validation simple ne sauvegarde rien. Aucun endpoint de brouillon indépendant n’est défini.

### 3.3 [مراجعة الخطة — Réunion](../images/miras_plan_review_screen.png) · `/review`

Utiliser `GET S/review/current` pour afficher événement actif, progression, résumé des parties et une seule intervention active. Associer avatar, nom, rôle, message et règle de `basis`. Rendre accessible le résumé des faits de la session. Afficher `pending`, `accepted`, `clarification_requested` et `modification_requested` par texte arabe et icône.

Envoyer la réponse libre non vide `userResponseAr` à `POST S/review/:interactionId/respond`. Si autorisé, utiliser `POST S/review/:interactionId/follow-up` avec `messageAr`. Respecter le plafond serveur. Afficher la prochaine interaction ou relire la session si elle est absente. Permettre le maintien motivé par la réponse, l’édition dès autorisation et la consultation des informations. Après correction, présenter uniquement les réouvertures décidées par le moteur. Ne jamais accorder soi-même une validation.

### 3.4 [قرار اللجنة النهائي — Résultat](../images/miras_decision_result_screen.png) · `/result`

1. Charger `GET S/result` dans les états autorisés. Présenter décision finale, accords, modifications, ressources consommées, éléments exécutés, réduits ou reportés et conséquences calculées. Distinguer aperçu et résultat exécuté. Afficher `blockingReasons` et respecter `canApprove`.
2. Recueillir la justification finale et appeler `POST S/approve` avec `finalJustificationAr`. Après `APPROVED`, proposer `POST S/execute`. Verrouiller chaque opération en vol. Réutiliser la même `Idempotency-Key` si utilisée pour une reprise de la même opération. Aucune exécution réelle.
3. Lire `GET S/report` dès disponibilité. Si le rapport est encore en préparation, relire l’état avant de réessayer. Séparer conséquences et onze indicateurs du cahier § 10.1. Chaque observation montre action, règle ou information, effet et piste concrète. Ne pas produire de note ou de diagnostic local.
4. Ouvrir `GET S/transfer-test` uniquement sur demande après le rapport ou à la reprise du panneau déjà ouvert. Aucun préchargement, car la première lecture engage le test. Afficher contexte, question et options effectivement reçues. Envoyer `POST S/transfer-test/answer` selon le format validé (`selectedOptionKey` si applicable et justification selon contrat). En fin de session, restituer le résultat sans nouvelle soumission ni affirmation de maîtrise définitive.

## 4. Contenus et formulaires par simulation

Référence de lecture — [synthèse arabe](../similations/Simulations_MIRAS_AR.md) sections 1 à 6 et inventaire A/B du [plan backend](backend-plan.md) § 2. Les exemples détaillés de 1, 3 et 5 proviennent des paires candidates. Charger les valeurs selon leur visibilité et la version publiée. Les événements ci-dessous guident la recette, sans annonce anticipée. Les formats 2 à 6 du contrat § 7 restent provisoires.

| Simulation | Découvrir | Décider | Réviser | Résultat et thème de transfert |
|---|---|---|---|---|
| 1 · إدارة ميزانية منظمة طلابية | Commission financière, quatre demandes, sept interlocuteurs du cahier § 8.3 | `budget_allocation`, montant et variante par initiative | Retard de soutien de 1 000, plafond de 9 500 à 8 500, revoir les parties touchées | Réserve, exécution et reports, puis petite enveloppe d’une nouvelle équipe |
| 2 · اختيار مبادرات المنظمة الطلابية | Commission de planification, porteurs, coûts, durée et bénévoles | `initiative_selection`, critères, projets retenus, phases, partenariat et reports motivés | Disponibilité bénévole, lieu ou partenaire selon A | Charge et groupes servis, puis deux projets sous contraintes |
| 3 · التفاوض على استخدام مساحة مشتركة بين المنظمات | Représentant demandeur face à l’autre organisation, au club et aux installations | `shared_space_schedule`, grille jour et heures, installation, rangement, supervision, stockage | Réexaminer disponibilité, supervision ou accès au stockage | Créneaux, responsabilités et conflits, puis équipement partagé pour un salon |
| 4 · تنظيم فعالية للمنظمة الطلابية مع تغير الظروف | Responsable d’équipe, public, lieu, équipement et effectifs | `event_plan`, lieu, fréquentation, programme, responsabilités, budget, secours et communication | Ajuster selon bénévoles, fournisseur, inscriptions ou budget | Capacité, sécurité, calendrier et dépenses, puis rencontre d’accueil avec changement de lieu et d’effectif |
| 5 · قرار عاجل يؤثر في نشاط المنظمة الطلابية | Équipe dirigeante, atelier, salle fermée, délai, alternatives et autorités | `urgent_response`, choix, coût, secours, approbateur et avis aux participants | Actualisation du coût ou de la disponibilité, vérification des accords | Accès, engagements et sécurité, puis absence d’un intervenant |
| 6 · التعامل مع شكوى داخل المنظمة الطلابية | Commission interne, écoute, exemples et accès aux opportunités | `complaint_procedure`, faits et impressions séparés, confidentialité, étapes et méthodes de vérification | Vérifier diffusion ou formation accessible sans révéler de détail privé | Équité de la procédure et réévaluation, puis participation d’un nouveau membre |

**Cas budget à vérifier** — Sur les 12 000 unités, afficher les engagements de 1 500 et la réserve minimale de 1 000. Les demandes de فعالية مفتوحة للطلاب, برنامج تدريبي للأعضاء, مبادرة تطوعية et تهيئة الأعضاء الجدد valent respectivement 5 000, 3 000, 4 000 et 2 500. Les quatre seuils de 3 000, 1 800, 2 500 et 1 500 totalisent 8 800. Tester ce plan recevable avant événement et insuffisamment financé après. Montrer les seuils selon les faits révélés et les validations reçues.

## 5. Présentation, accessibilité et erreurs

- Desktop 16:9 puis tablette. Fond gris très clair, cartes blanches arrondies, bordures fines, ombres légères, titres marine, turquoise pour actions et validations, ambre pour alertes et reports. Illustrations et icônes simples. Conserver la hiérarchie titre, explication, données, action.
- Sur largeur réduite, placer les panneaux secondaires sous le contenu, adapter la grille des personnages et empiler les lignes complexes. Garder progression, commandes et focus visibles sans défilement horizontal. Employer des propriétés CSS logiques, des unités homogènes et isoler les fragments bidirectionnels.
- Fournir libellés, contraste suffisant, ordre clavier RTL, focus visible et retour au premier champ invalide. Relier l’erreur au champ avec `aria-describedby`. Annoncer chargements IA, résultats et erreurs via une région dynamique. Texte utilisateur en arabe, identifiants de code en anglais.
- Pendant une lecture, afficher l’attente puis données, état vide ou reprise. Ne pas confondre absence de contenu et zéro. Pour une écriture, désactiver les doubles envois, préserver la saisie en cas d’échec récupérable. Aucune donnée de démonstration publiée.
- Traiter `error.code` et `error.details` du contrat § 9. 400/422, corriger les champs. 401, supprimer le jeton périmé et diriger l’utilisateur vers la connexion. 403, retirer les données interdites. 404, indiquer la ressource indisponible. 409, relire l’état et expliquer le blocage ou la limite de relance. 500/502, offrir une reprise sûre sans afficher d’erreur technique ni fabriquer une réponse IA.

## 6. Ordre de réalisation et recette

1. Monter le cadre RTL, les routes et le client avec des réponses de test conformes au contrat, puis vérifier la reprise et l’isolation entre utilisateurs sur l’API.
2. Assembler les quatre espaces dans l’ordre, en validant le budget de bout en bout. Simuler une réponse de validation tardive, un double clic, une révision ciblée, un rechargement et une interruption après approbation.
3. Brancher les cinq autres formulaires sur les versions validées. Vérifier les 15 actions du cahier § 17.1 pour chaque scénario, les refus du § 17.2 et les cas sections 17.3 à 17.8. Contrôler en particulier la confidentialité de la plainte.
4. Comparer aux quatre maquettes sur desktop et tablette. Tester au clavier, avec textes arabes longs et chiffres. Mesurer par écran le chargement initial sous 3 s sur connexion standard et la validation locale ou budgétaire sous 500 ms hors IA. Vérifier l’indicateur pendant chaque appel IA.

**Questions ouvertes** — Comportement de « مغادرة الاجتماع » avec saisie non envoyée, disponibilité de l’historique hors états autorisés, champs de carte, formats de transfert et paires de publication. Le projet d’amélioration de la participation étiqueté 2 dans le dépôt ne fournit aucun contenu pour la sélection d’initiatives.
