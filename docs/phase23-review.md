# Revue documentaire des phases 2 et 3

Cette revue compare le contrat, le plan backend, l’architecture et le cahier des charges. Elle sert de trace aux tâches P2.1–P2.2 et P3.1–P3.2. Elle ne constitue pas le rapport indépendant demandé au Verification Agent par `docs/ai-workflow.md` § 7.

## Contrat API · P2

Les 21 opérations se répartissent comme annoncé dans `docs/api-contract.md`.

| Groupe | Opérations | Accès et effet vérifiés |
|---|---:|---|
| Simulations et sessions · 2.1–2.5 | 5 | Catalogue et détail publiés. Création protégée et liée à la version active. Lecture et navigation protégées par propriétaire. |
| Découverte · 3.1–3.3 | 3 | Briefing projeté, faits filtrables et personnage actif. La question libre est bornée par B. |
| Décision · 4.1–4.4 | 4 | Lecture du plan et calcul sans écriture, dépôt séparé, historique en lecture. |
| Révision · 5.1–5.3 | 3 | Interaction ciblée sur la version, réponse et relance plafonnée. |
| Résultat, rapport et transfert · 6.1–6.6 | 6 | Résultat projeté, approbation et exécution idempotentes, rapport unique et transfert lié à la version. |

Les enveloppes JSON, les ObjectId, les dates UTC, les états en majuscules et les codes 400, 401, 403, 404, 409, 422, 500 et 502 sont cohérents avec l’annexe B et le cahier § 14–15. Les mutations vérifient l’état serveur. Les données privées des personnages et des plaintes sont exclues des projections qui ne les autorisent pas.

Les références restent ouvertes selon `api-contract.md` § 10.1–10.2. L’émetteur de l’identité et l’accès au catalogue doivent être précisés avec l’hôte. Les champs défi et difficulté n’existent pas dans le DTO de catalogue. Les cinq formats de décision après le budget et la forme du transfert attendent les paires canoniques. Le DTO de session de l’opération 2.3 montre `simulationSlug`, alors que l’exemple partagé 8.2 ne le contient pas. L’implémentation conserve le slug sur la session pour la reprise et garde les champs propres à la simulation dans la projection associée.

## Plan backend · P3

Les routes, contrôleurs, services, dépôts, moteur déterministe et adaptateur IA ont chacun une responsabilité dans `docs/backend-plan.md` § 1. Les sept collections et les index correspondent au cahier § 12. Les contraintes d’accès précèdent le chargement du contenu enfant. Les versions de scénario sont immuables, le pointeur publié avance après validation, et une session conserve le numéro de version reçu à sa création.

Le plan associe chaque famille d’opérations à son module, son effet persistant et sa projection publique. Les opérations M2/M3 déjà branchées sont indiquées séparément des lots ultérieurs ; les opérations 4.3–6.6 ne sont pas présentées comme réalisées.

| Opérations du contrat | Module / dépôt | DTO et effet | État de réalisation |
|---|---|---|---|
| 2.1–2.2 | `simulations` · versions publiées | `SimulationDTO` · projection du catalogue et du détail publiés | M2 implémenté |
| 2.3–2.5 | `sessions` · session et version épinglée | `SessionDTO` et navigation · création, reprise et transition conditionnelle | M2/M3 implémenté |
| 3.1–3.3 | `characters` · session et faits révélés | DTO de découverte, journal et réponse · accès propriétaire, projection et ajout sans doublon | M3 implémenté |
| 4.1–4.2 | `decisions` · scénario épinglé et règles | DTO courant et validation calculée · pas d’écriture en 4.2 | M3 couvre le budget de test ; les autres formats restent à spécifier |
| 4.3–4.4 | `decisions` · versions de décision | `DecisionVersionDTO` · ajout immuable et historique en lecture | M4, à réaliser |
| 5.1–5.3 | `reviews` · interactions ciblées | `ReviewInteractionDTO` · réponse, relance et critères de B | M4, à réaliser |
| 6.1–6.6 | `reports` · résultat et rapport épinglés | `ReportDTO` et DTO de transfert · approbation, exécution unique, rapport et test | M5–M7, à réaliser |

Les invariants du § 4 couvrent les dix états.

| État | Espace et garde vérifiés dans le plan |
|---|---|
| `DISCOVERING` | Découverte ; ajouter seulement les faits de B effectivement révélés. Avancer selon les conditions de sortie de A. |
| `DECIDING` | Décision ; recalculer sur la version épinglée. Le dépôt ouvre la révision et crée une seule version. |
| `REVIEWING` | Révision ; répondre à l’interaction active et à la version ciblée seulement. |
| `REVISION_REQUIRED` | Décision ; corriger les éléments touchés et revalider avant un nouveau dépôt. |
| `READY_FOR_APPROVAL` | Résultat ; exiger calcul valide, réserve, avis et justification finale sauvegardée. |
| `APPROVED` | Résultat ; approbation idempotente, puis exécution autorisée une fois. |
| `EXECUTED` | Résultat ; figer l’effet et permettre la reprise du rapport sans réexécuter. |
| `REPORT_READY` | Résultat / transfert ; créer ou lire le rapport unique et ouvrir le test épinglé. |
| `TRANSFER_TEST` | Transfert ; valider une seule réponse par rapport à la version. |
| `COMPLETED` | Lecture seule ; aucune mutation après achèvement. |

Le moteur calcule les valeurs et décisions métier sans IA. Les appels de langage sont contrôlés séparément. Les sessions, versions, événements et effets finaux doivent être écrits de manière conditionnelle ou transactionnelle, avec rapport unique. Les lots M3 à M7 s’appuient sur les paires A/B qui n’existent pas encore dans le dépôt.

L’exemple de transition `PATCH /step` dépend des conditions de sortie propres à A. Le contrat n’impose pas un seuil pédagogique identique à tous les scénarios. L’API 4.2 retourne une validation métier en HTTP 200 et `isValid: false`, tandis qu’un format invalide retourne 400 et un dépôt qui enfreint une règle dure retourne 422. Cette distinction est reprise par les validateurs.

## Inventaire de contenu pour M2

Les fichiers sous `similations/` sont des candidats et synthèses. Ils ne forment pas les 12 sources canoniques attendues par le cahier § 21.1–21.2. Aucun n’est publié par le seed.

| N° | Slug / version canonique | Source A · fichier / rubrique | Source B · fichier / rubrique | État |
|---:|---|---|---|---|
| 1 | À attribuer / non versionnée | `Simulation_1_Budget_Committee_AR.md` · « المحاكاة الأولى: إدارة ميزانية منظمة طلابية » | Attendu : `Simulation_1_Budget_Committee_Characters_AR.md` · candidat `قاعدة معرفة الشخصيات 1.md`, rubrique « محاكاة إدارة ميزانية منظمة طلابية » | A et B candidats. B à vérifier et à placer sous le nom canonique. |
| 2 | À attribuer / non versionnée | Fiche canonique à produire | Fiche personnages canonique à produire | Manquant. `MIRAS_Simulation2_Proposal_AR.md` et `قاعدة معرفة الشخصيات.md` portent sur l’amélioration de la participation et sont écartés. |
| 3 | À attribuer / non versionnée | `المحاكاة الثالثة_ التفاوض على استخدام مساحة مشتركة.md` · « المحاكاة الثالثة: التفاوض على استخدام مساحة مشتركة » | Attendu : `Simulation_3_Shared_Space_Negotiation_Characters_AR.md` · candidat `قاعدة معرفة الشخصيات والأطراف.md`, rubrique « المحاكاة الثالثة: التفاوض على استخدام مساحة مشتركة » | A et B candidats à vérifier. |
| 4 | À attribuer / non versionnée | Fiche canonique à produire | Fiche personnages canonique à produire | Manquant. |
| 5 | À attribuer / non versionnée | `المحاكاة الخامسة_ قرار عاجل يؤثر في نشاط المنظمة الطلابية.md` · « المحاكاة الخامسة: قرار عاجل يؤثر في نشاط المنظمة الطلابية » | Attendu : `Simulation_5_Urgent_Decision_Characters_AR.md` · candidat `قاعدة معرفة الشخصيات (1).md`, rubrique « المحاكاة الخامسة: قرار عاجل يؤثر في نشاط المنظمة الطلابية » | A et B candidats à vérifier. |
| 6 | À attribuer / non versionnée | Fiche canonique à produire | Fiche personnages canonique à produire | Manquant. |

Les versions, titres internes, rubriques, faits et critères des paires candidates doivent être rapprochés avant conversion. Le répertoire `Simulation/` absent n’est pas créé avec des contenus de remplacement.

## Vérifications exécutées

- Les opérations API sont comptées à partir de la liste du contrat et comparées au découpage du cahier § 13.
- Les états et transitions sont comparés au cahier § 14 et à l’architecture § 12.
- Le modèle générique et ses index sont comparés au cahier § 12 et au backend § 2.
- Les dépendances de publication et les questions ouvertes sont reportées sans résoudre les décisions de l’hôte ni fabriquer une paire.
- Le 16 décembre 2026, `npm run build` a compilé les deux projets.
- `npm test` a réussi : 14/14 contrôles, avec un replica set MongoDB temporaire pour l’intégration M2/M3. Le fixture budgétaire est synthétique, stocké dans la base de test isolée, puis supprimé. Aucune version n’a été publiée dans la base de développement.
- `npm run browser:phase23` a réussi avec des réponses API interceptées. Il couvre création unique, reprise, layouts RTL, SVG, réponses de validation tardives, erreurs reliées aux champs et conservation des saisies. Les captures sont inventoriées dans `docs/evidence/README.md` et portent explicitement le suffixe `mock`.
- La vérification Atlas et la recette navigateur avec sources métier canoniques n’ont pas été exécutées ; elles restent dans M2.10 et M3.10.

**Audit à obtenir** — `Agents.md`, appelé par le guide de travail, est absent à la racine. Le verdict de cette revue reste une auto-vérification et ne remplace pas le rapport en lecture seule du Verification Agent.
