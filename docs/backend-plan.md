# MIRAS — Plan d’implémentation backend

Phase 3 · Node.js · MongoDB Atlas · API REST v1 du document [api-contract.md](api-contract.md) (préfixe `/api`, sans segment de version).

## 1. Responsabilités et dépendances

Appliquer le [cahier des charges](../cahier_charge.md) sections 7 à 17 et 21 et [l’architecture](architecture.md) sections 8 à 12. Un seul monolithe modulaire sert les six simulations. Les rôles joués dans le scénario ne donnent aucun droit technique.

Choix proposés pour A-1 et A-2 de l’architecture — TypeScript, Express, pilote MongoDB et Zod pour les schémas. Versionner les personnages séparément. Ces choix permettent de tester le moteur sans HTTP et de figer les dialogues avec le parcours.

- `src/routes` associe chaque opération ci-dessous à un contrôleur du module. Celui-ci valide chemin, paramètres et corps, appelle le service et sérialise uniquement le DTO public (§ 8 du contrat). Aucun calcul métier dans les routes.
- `auth` expose inscription, connexion, profil et déconnexion. Enregistrer les comptes dans `users`, normaliser l’adresse électronique, dériver le condensat du mot de passe avec `scrypt` et conserver uniquement le condensat des jetons dans `authSessions` avec expiration. `middleware` vérifie le Bearer actif et exige `req.user.id` à la création et sur toute session. Ne jamais accepter un propriétaire envoyé dans le corps. Vérifier l’appartenance avant de charger les enfants, puis rechercher chaque interaction par session, version et identifiant. Filtrer aussi par destinataire autorisé dans la plainte.
- `src/modules` orchestre les cas d’usage. `db` fournit dépôts et transactions. `rules` reçoit un instantané de scénario, la session et la proposition et renvoie calculs, violations, effets et parties affectées. `ai` ne dispose d’aucun accès en écriture.
- Nettoyer les textes, retirer les balises dangereuses, vérifier longueurs, ObjectId, types, clés autorisées et références au scénario. Refuser les opérateurs de requête injectés. Ne jamais faire confiance aux totaux, validations de personnages ou états fournis par le navigateur.

## 2. Publication et données

### Sources disponibles et limites

Le répertoire [similations](../similations/) contient des documents de travail. `ressources/` et le répertoire cible `Simulation/` sont absents. L’inventaire complète l’observation historique de l’architecture § 17.1. `Simulations_MIRAS_AR.md` recoupe les six fiches du cahier § 7 et les thèmes de transfert. Il ne remplace aucune paire A/B.

| ID actuel | Parcours A candidat | Personnages B candidats et contrôle |
|---|---|---|
| 1 | `Simulation_1_Budget_Committee_AR.md` | `قاعدة معرفة الشخصيات 1.md`. Comparer la base aussi incluse dans A, conserver B comme autorité des dialogues, éviter une double importation. |
| 2 | Sélection d’initiatives, synthèse § 2 seulement | Écarter `MIRAS_Simulation2_Proposal_AR.md` et `قاعدة معرفة الشخصيات.md` qui traitent d’une expérience d’amélioration de la participation. |
| 3 | `المحاكاة الثالثة_ التفاوض على استخدام مساحة مشتركة.md` | `قاعدة معرفة الشخصيات والأطراف.md`. Le représentant de l’organisation demandeuse est l’utilisateur. |
| 4 | Organisation d’événement, synthèse § 4 | Paire dédiée à compléter. |
| 5 | `المحاكاة الخامسة_ قرار عاجل يؤثر في نشاط المنظمة الطلابية.md` | `قاعدة معرفة الشخصيات (1).md`. Vérifier l’identité par le titre interne. |
| 6 | Plainte interne, synthèse § 6 | Paire dédiée à compléter. |

### Commande de validation et de seed à réaliser

1. Résoudre explicitement `slug + version → A, B` sous la convention du cahier § 21.2. Contrôler présence, identifiants communs et champs requis du § 21.1. Normaliser les sections validées en données structurées traçables jusqu’au fichier et à la rubrique. Refuser une section ambiguë sans interprétation automatique par IA.
2. Vérifier chaque sortie d’étape, source de donnée visible, périmètre de personnage, critère d’objection, règle de résultat, test de transfert, référence de dialogue et cohérence numérique. Renvoyer la liste des erreurs avec emplacement et quitter en échec avant publication. Un thème seul ne constitue pas un test complet.
3. En transaction, insérer le scénario et ses personnages, puis basculer le pointeur publié. Une relance identique ne duplique rien. Refuser de remplacer une version existante par un contenu différent. Pour tout changement A ou B, incrémenter la version, revalider règles, écrans et recette. Ne jamais migrer une session active vers le nouveau contenu.

| Collection du cahier § 12 | Accès et index proposés |
|---|---|
| `simulations` | `slug` unique, statut et compétences pour le catalogue, pointeur `scenarioVersion`. |
| `scenarioVersions` | `(simulationId, version)` unique, briefing, ressources, contraintes, règles, événements, résultats et transfert immuables. |
| `characters` | `(simulationId, scenarioVersion, key)` unique, identité, faits, exclusions, intérêts, formulations et critères de B. |
| `simulationSessions` | Par identifiant et propriétaire, index `(userId, status, updatedAt)`. Conserver étape, version figée, faits, événement, partie active, version courante et dates. |
| `decisionVersions` | `(sessionId, versionNumber)` unique, ajout seul du plan, justification, calcul et motif. |
| `reviewInteractions` | Index `(sessionId, decisionVersion, characterKey)`, conserver base, réponse, statut, relances, éléments touchés et dates. |
| `reports` | `sessionId` unique, résultat figé, indicateurs, observations et résultat de transfert. |

## 3. Contrôleurs et services dans l’ordre du parcours

Les références numérotées renvoient au contrat. Dans ce tableau **S** désigne `/api/sessions/:sessionId`. Appliquer la matrice d’états du § 1.5 à chaque action.

| Module et contrat | Opérations | Effet attendu |
|---|---|---|
| simulations 2.1–2.2 | `GET /api/simulations` et `GET /api/simulations/:simulationSlug` | Filtrer sur publié, `skill` facultatif, page 1 et limite 20 par défaut, maximum 50. Projection publique sans faits cachés, objections ni événement futur. |
| sessions 2.3–2.5 | `POST /api/simulations/:simulationSlug/sessions`, `GET S`, `PATCH S/step` | Résoudre la paire publiée, créer en `DISCOVERING` avec version de décision 0, reprendre par ID sans changer de version. Contrôler `targetStep` et la sortie de A. |
| characters 3.1–3.3 | `GET S/discovery`, `GET S/facts`, `POST S/characters/:characterKey/messages` | Briefing visible, journal chronologique filtrable par `characterKey`. Personnage actif, `messageAr` de 3 à 1 000 caractères après nettoyage, `templateId` facultatif autorisé. Ajouter seulement les faits effectivement révélés et validés, sans doublons. |
| decisions 4.1–4.2 | `GET S/decision/current`, `POST S/decision/validate` | Retourner plan ou modèle vide, contraintes actives et faits. Recalcul pur sans IA ni écriture. Une violation métier donne 200 et `isValid: false` avec détails. |
| decisions 4.3–4.4 | `POST S/decision/versions`, `GET S/decision/versions` | Vérifier type, payload, justification et `changeReason`. Créer la version et préparer la réunion selon § 4 ci-dessous. Lire l’historique sans le modifier. |
| reviews 5.1–5.3 | `GET S/review/current`, `POST S/review/:interactionId/respond`, `POST S/review/:interactionId/follow-up` | Exposer progression, événement actif et objection motivée. Traiter `userResponseAr` puis, si autorisé, `messageAr`. Vérifier et incrémenter `followUpCount` selon B. |
| reports 6.1–6.3 | `GET S/result`, `POST S/approve`, `POST S/execute` | Projeter version, avis, modifications, ressources, conséquences et `canApprove`. Revalider avant chaque première opération finale. Exécution simulée uniquement. |
| reports 6.4–6.6 | `GET S/report`, `GET S/transfer-test`, `POST S/transfer-test/answer` | Servir le rapport prêt puis le test épinglé. Première ouverture depuis `REPORT_READY` vers `TRANSFER_TEST`. Vérifier la réponse selon le test et enregistrer ensemble `transferResult`, `COMPLETED` et `completedAt`. Refuser la seconde réponse. |

## 4. Invariants à programmer avant l’IA

### Versions et transitions

- `DISCOVERING ↔ DECIDING` selon A avant soumission. En `REVISION_REQUIRED`, permettre le retour à `decide` et les opérations prévues au contrat. Contrôler `criteriaAr`, `evidenceUsed` (faits découverts) et `tradeoffsAr` dans `justification`. Distinguer `initial`, `event_adaptation` et `review_revision`.
- Valider sur les contraintes en vigueur avant dépôt. En cas de violation dure, retourner 422 sans écriture. Sinon, en transaction conditionnée par l’état et le numéro courant, ajouter la version, appliquer une seule fois l’événement prévu si son déclencheur est satisfait, réévaluer ses effets, préparer les interactions et passer en `REVIEWING` (201). Conserver le calcul historique antérieur à l’événement. Un plan devenu inadéquat appelle une révision.
- Le dépôt § 4.3 ouvre déjà la réunion. Pour `PATCH step` vers `review` (§ 1.5), vérifier les mêmes préconditions, sans fabriquer de version ni rejouer l’événement. Refuser un saut sans plan recevable.
- Comparer les éléments et contraintes modifiés aux `affectedItems` et critères de B. Réexaminer seulement les parties touchées, reporter les accords encore applicables avec leur provenance. Conserver les interactions antérieures. De `pending` vers `accepted`, `clarification_requested` ou `modification_requested` selon les critères. Une clarification reste en réunion, une modification requise conduit à `REVISION_REQUIRED`. Autoriser le maintien motivé si les règles le permettent.
- Une fois tous les avis requis obtenus, passer à `READY_FOR_APPROVAL`. `result` est une étape. Vérifier calcul, réserve applicable, objections résolues, accords de la version et justification finale sauvegardée (`finalJustificationAr`) avant `APPROVED`. Exécuter une fois, figer le résultat, puis passer de `EXECUTED` à `REPORT_READY` après production du rapport.
- Pour `approve` et `execute`, accepter `Idempotency-Key` facultative. Même sans clé, protéger la transition par écriture conditionnelle et unicité du rapport. Sur répétition, restituer le résultat acquis (200). Si la génération a été interrompue après exécution, reprendre le rapport manquant depuis le résultat figé sans recalculer les effets. Relire après conflit concurrent. Aucune mutation en `COMPLETED`.

### Adaptateurs de règles et tests de frontière

Sélectionner par `decisionType` et version. Les cinq derniers formats restent provisoires (§ 7 du contrat). Les valeurs des dossiers candidats servent à la vérification documentaire avant publication.

| Type | Entrées et contrôles | Cas de recette |
|---|---|---|
| `budget_allocation` | Allocations uniques, montants finis non négatifs, variantes documentées. 12 000 − 1 500 = 10 500, réserve ≥ 1 000, plafond 9 500 puis 8 500 après retard de 1 000 au premier plan. | Tester plafond et plafond + 1 avant/après. Demande/seuil pour événement 5 000/3 000, formation 3 000/1 800, bénévolat 4 000/2 500, accueil 2 500/1 500. Vérifier report et seuil moins un sans variante admise. |
| `initiative_selection` | Critères, sélection, phases, partenariat et motifs de report. Croiser temps, coût, autorisations et bénévoles. | Recalculer la charge après changement d’effectif ou soutien prévu, conserver les reports. |
| `shared_space_schedule` | Créneaux avec installation et rangement, supervision, stockage et responsabilités. | Refuser chevauchement et dépassement de capacité (20 dans B § 2.1), réévaluer un créneau indisponible. |
| `event_plan` | Lieu, affluence, blocs horaires, responsabilités, budget, communication et solution de repli. | Vérifier durée, capacité, sécurité et effectif disponible après changement. |
| `urgent_response` | Choix, coût vérifié, délai, approbateur compétent, accessibilité, secours et information des participants. | Vérifier la mise à jour de l’alternative, interdire la salle fermée du dossier candidat B § 2.1. |
| `complaint_procedure` | Séparer exemples vérifiés, impressions, confidentialité et étapes correctives vérifiables. | Préserver l’écoute et la réévaluation, exclure les détails privés de toute projection non autorisée. |

## 5. Dialogue, rapport et exploitation

Limiter chaque appel IA au rôle actif, aux faits autorisés, aux seules objections possibles et aux données utiles expurgées. Valider schéma, références, chiffres, destinataire et cohérence avec le moteur avant stockage ou affichage. Une formulation persuasive ne lève aucune contrainte. Utiliser un repli documenté s’il existe, sinon `502 AI_OUTPUT_REJECTED` pour une sortie rejetée. Faire l’appel hors transaction puis revérifier la version et la partie active avant écriture.

Construire les onze indicateurs du cahier § 10.1 à partir du journal, des versions et des interactions. Séparer raisonnement et conséquences. Chaque commentaire associe action observable, information ou règle, effet et amélioration concrète. Rejeter intention supposée, diagnostic, note sans preuve et certification définitive. Évaluer le transfert dans un contexte différent avec les mêmes catégories.

Répondre en JSON UTF-8 `{success,data,error,meta}` selon sections 1 et 9 du contrat. Tester 400 schéma, 401 identité, 403 propriété ou confidentialité, 404 ressource, 409 état/version/prérequis/relances, 422 règle, 502 sortie IA et 500 générique. Journaliser opération, durée, statut et code sans jeton, prompt, texte libre ni donnée personnelle. Pas de cache partagé de session, tâche planifiée, file, notification ou téléversement requis. La publication est une commande interne.

## 6. Lots et critères de sortie

1. Brancher routes, identité injectable en test, Atlas et dépôts. Prouver le refus interutilisateur sur toutes les routes de session.
2. Valider les paires, le seed et les index. Tester une publication incomplète, puis la reprise d’une session après changement de A et B.
3. Tester le moteur pur et le parcours commun avec le budget comme référence, puis chaque adaptateur sur sa paire validée. Mesurer la validation hors IA sous 500 ms.
4. Intégrer la réunion, les écritures concurrentes et les opérations finales. Simuler perte de réponse et double clic. Vérifier historique, événement unique et réouverture ciblée.
5. Brancher l’IA contrôlée, le rapport et le transfert. Pour chaque simulation, exécuter les 15 étapes du cahier § 17.1 dont deux interlocuteurs, les négatifs § 17.2 et les cas sections 17.3–17.8. Documenter les commandes de seed, tests et publication lors de l’implémentation.

**Questions ouvertes** — Confirmer l’émetteur d’identité et l’accès catalogue, les champs défi/difficulté, les paires canoniques, les formats de transfert et les payloads provisoires. Préciser le cas d’usage de `PATCH step` vers `review` indépendamment du dépôt. Aucun endpoint additionnel ni contenu de remplacement n’est présumé.
