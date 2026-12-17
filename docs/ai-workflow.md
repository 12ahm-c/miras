# MIRAS — Guide de travail des agents IA

Phase 7 · Affectation, réalisation, contrôle et transmission des tâches

## 1. Responsabilités

Ce guide organise le travail de développement prévu dans le [plan directeur](master-plan.md). Les responsabilités ci-dessous peuvent être exercées successivement. Elles ne confèrent aucun droit dans MIRAS. Le service IA appelé par Node.js pendant une simulation reste limité aux fonctions linguistiques du cahier § 9.2.

| Responsabilité | Travail attendu | Limite et transmission |
|---|---|---|
| Coordination | Identifier la demande, le lot M1 à M8, les dépendances et les critères de sortie. Découper les tâches par résultat observable. | Transmettre les sources et les décisions encore ouvertes. Éviter deux écritures concurrentes sur le même fichier. |
| Réalisation | Implémenter le périmètre attribué dans l’interface, le backend, les données ou l’infrastructure. Ajouter les tests associés et tenir la documentation à jour. | Signaler tout écart avec le contrat ou les documents A/B. Rendre les changements et les résultats reproductibles. |
| Revue de code et de tests | Examiner en lecture seule le changement, ses effets sur les autres couches, les données, la confidentialité et les cas d’échec. | Renvoyer les constats localisés à la réalisation pour correction et nouvelle preuve. |
| Verification Agent | Appliquer [Agents.md](../Agents.md) à chaque phase documentaire terminée et lors d’une nouvelle vérification des spécifications. | Lecture seule, rapport uniquement. Un résultat FAIL empêche la phase documentaire suivante jusqu’à correction et nouvel audit. |

Les sept phases de [tasks.md](../tasks.md) produisent les documents. Les huit lots M1 à M8 organisent ensuite l’implémentation. Un audit favorable des documents ne démontre pas le fonctionnement du logiciel.

## 2. Charger le contexte à chaque affectation

1. Relire la demande, les instructions applicables et les sections pertinentes du [cahier des charges](../cahier_charge.md). Vérifier le périmètre MIRAS, les six simulations, les quatre espaces internes, le parcours et les exclusions. Le choix initial relève de l’hôte. Le rapport et le transfert restent dans le quatrième espace.
2. Rechercher les ressources métier pour toute tâche liée à un affichage, un scénario, un calcul, un dialogue, un événement, un résultat, une évaluation ou un exemple de test. Vérifier leur présence réelle et leur version comme indiqué au § 3. Pour une tâche purement technique, identifier si elle expose, transporte ou stocke ces contenus.
3. Lire [architecture.md](architecture.md), le lot du [master-plan.md](master-plan.md) et les documents de la matrice. Examiner ensuite les fichiers de travail existants et les tests voisins. Vérifier la disponibilité des outils et scripts avant de citer une commande.
4. Identifier la preuve de sortie du lot précédent et les contraintes propres à la simulation. Si une dépendance manque, isoler le travail affecté. Poursuivre les tâches indépendantes déjà autorisées dont les prérequis sont réunis.

### Matrice de lecture complémentaire

Les références API désignent [api-contract.md](api-contract.md), BE le [plan backend](backend-plan.md), FE le [plan frontend](frontend-plan.md) et INF le [plan infrastructure](infra-plan.md). Pour toute interaction réseau, relire également API § 1, 8 et 9.

| Lot et tâche | Cahier et contenu | Spécifications à consulter | Résultat attendu de l’affectation |
|---|---|---|---|
| M1 · Socle et identité | § 11, 15, 16, 19 | BE § 1, FE § 2, INF § 1 et 2 | Connexion serveur, accès isolés, cadre RTL et gestion d’erreurs |
| M2 · Import, catalogue, reprise | § 4, 12, 21 et les deux sources de chaque version | API 2.1 à 2.4, BE § 2, FE § 2, INF § 3 | Seed contrôlé et session liée à sa paire |
| M3 · Découverte et décision | § 5.1, 5.2, 7 à 9, 14 et A/B | API 2.5, 3 et 4.1 à 4.2, BE § 3 et 4, FE § 3.1 et 3.2 | Faits limités au personnage, validation pure et navigation contrôlée |
| M4 · Budget et réunion | § 5.3, 5.4, 8, 17.3 et paire 1 | API 4.3 à 4.4, 5 et 6.1 à 6.3, BE § 4, FE § 3.3 et 3.4 | Événement unique, réouverture ciblée, résultat idempotent |
| M5 · Adaptation par scénario | § 7, 17.4 à 17.8 et paire concernée | API § 7 et opérations utilisées, BE § 4, FE § 4, INF § 3 | Cohérence des règles, formulaires et effets pour chaque version |
| M6 · Dialogue IA | § 9.2, 15 et A/B, surtout les limites de B | Architecture § 10, API 3.3 et 5, BE § 5, FE § 5, INF § 5 | Sorties vérifiées avant affichage et écriture |
| M7 · Rapport et transfert | § 10, 14, 17 et test de A avec faits et échanges autorisés | API 6.3 à 6.6, BE § 5, FE § 3.4, INF § 1 | Commentaires étayés, transfert unique et session terminée |
| M8 · Recette et livraison | § 6, 15 à 21, six paires et [maquettes](../images/) | API complète, BE § 6, FE § 6, INF § 4 et 5 | Preuves par scénario, artefacts et reprise vérifiée |

## 3. Contrôler la provenance du contenu

Le cahier fixe l’organisation commune. Pour le détail d’une simulation, appliquer le cahier § 21. Le fichier **A** porte les données visibles, étapes, règles, événements, conséquences et test. Le fichier **B** porte les identités, connaissances, formulations arabes, objections, critères et relances. Relire les deux, même si un seul change.

- Chercher `ressources/`, `Ressources.md` et les paires de `Simulation/`. À la rédaction, ces emplacements sont absents. [similations/](../similations/) contient une synthèse et des documents candidats. Consulter l’inventaire BE § 2 et la matrice du plan directeur § 3. Vérifier titre interne, identifiant, slug et version avant association.
- Les paires candidates concernent le budget, l’espace partagé et l’urgence (1, 3 et 5). Les paires dédiées pour les initiatives, l’événement et la plainte (2, 4 et 6) restent à compléter. Le projet d’amélioration de la participation portant le numéro 2 ne convient pas aux initiatives.
- Pour une donnée métier, noter dans le compte rendu la source, la rubrique, la version et le test correspondant. Contrôler aussi le moment de révélation et le destinataire. Une valeur connue du moteur peut être cachée à l’étudiant.
- En cas de manque, rechercher les variantes de nom et les renvois dans les sources. Si la question persiste, consigner le fait absent, l’effet sur la tâche et la décision attendue. Ne pas fabriquer une option, un chiffre, un fait, une question ou un message. Les exemples de DTO et les maquettes ne complètent pas une paire.
- Documenter toute hypothèse technique réversible avec sa justification, sa portée et le moyen de la vérifier. Laisser une règle métier ambiguë ouverte. En cas de contradiction numérique, empêcher la publication concernée. Le dossier [principales files](../principales%20files/) sert uniquement de référence méthodologique.

## 4. Attribuer et réaliser une tâche

### Fiche d’affectation réutilisable

À renseigner dans le contexte de travail sans imposer la création d’un fichier supplémentaire.

| Champ | Information à fournir |
|---|---|
| Objectif | Lot, comportement observable, simulation et version si applicable |
| Prérequis | Résultats antérieurs, dépendances, questions non résolues et partie réalisable |
| Sources | Sections du cahier, documents A/B et rubriques, opérations API et plans |
| Périmètre | Composants et fichiers visés, interfaces à préserver, exclusions |
| Preuves | Cas nominal, refus attendu, reprise ou concurrence si utile, sortie de lot concernée |
| Transmission | Responsable de la réalisation, revue attendue, documents à actualiser et retour arrière |

### Cycle d’exécution

1. Reproduire le comportement de départ ou décrire le résultat absent. Préserver les modifications existantes et limiter les changements à la tâche.
2. Définir le test observable avant l’implémentation. Pour un échange HTTP, préciser méthode, route, état autorisé, corps, DTO, code d’erreur et effet persistant d’après le contrat.
3. Réaliser une modification vérifiable. Le serveur contrôle identité, propriété, calculs, autorisations et transitions. L’interface affiche l’état confirmé, collecte la saisie et gère l’attente. Les données durables restent dans Atlas côté serveur.
4. Si les deux couches progressent séparément, utiliser en test des échanges conformes aux DTO. Retirer les doublures du parcours livré et vérifier une interaction réelle avant clôture. Tester le moteur sans IA avant le raccordement M6.
5. Exécuter les contrôles du § 5, examiner le changement complet puis transmettre la preuve et les limites. Ne jamais présenter un test simulé comme une validation du fournisseur, de l’identité hôte ou de la production.

### Exemple d’affectation M4

**Objectif.** Vérifier le premier dépôt budgétaire et la révision après le retard de soutien. Sources à confronter — cahier § 8 et 17.3, paire 1 dont B § 2.1 et 2.2, API 4.2, 4.3 et 5.1, BE § 4 et FE § 3.2 et 3.3.

**Réalisation.** Tester les quatre montants minimaux de 3 000, 1 800, 2 500 et 1 500. Avec 8 800 au total, la validation initiale sous 9 500 ne crée pas de version. Le dépôt recevable crée une version et ouvre la réunion. Le plafond devient 8 500. Afficher l’événement reçu et conserver le calcul initial dans l’historique.

**Revue.** Vérifier que la nouvelle contrainte empêche l’approbation du plan inchangé, que la reprise ne rejoue pas le retard et qu’une modification ne réactive que les parties touchées. Ne pas ajouter de second envoi vers la réunion ni de route de brouillon. Sans paire validée, distinguer le test arithmétique de la recette métier encore ouverte.

## 5. Contrôles avant transmission

| Contrôle | Preuve recherchée | Action en cas d’échec |
|---|---|---|
| Périmètre et code | Chaque changement a une exigence ou une justification technique traçable. Pas de fonctionnalité étrangère, de règle dupliquée ni de secret. | Isoler l’écart et faire corriger par la réalisation. |
| Contrat et état | Enveloppe `{success,data,error,meta}`, champs, statuts et transitions cohérents. Tester accès croisé, 401/403 et transition 409. Distinguer validation 200 invalide et dépôt refusé 422. | Identifier le producteur ou consommateur fautif et rejouer les deux côtés. |
| Données | Seed répétable, versions figées, historique conservé, opérations finales idempotentes même sans clé. | Reproduire la concurrence ou l’interruption en environnement isolé avant correction. |
| Confidentialité et IA | Ni prompt, ni clé, ni plainte dans les traces. Aucun fait inconnu ou effet inventé. Sortie invalide écartée avant stockage, 502 si rejet sans repli. | Suspendre le chemin fautif, réduire le contexte et tester de nouveau le refus. |
| Interface | Arabe RTL, quatre espaces, clavier, contrastes, indicateur IA, affichage tablette, double clic et rechargement. Chargement < 3 s en connexion standard et validation locale ou budgétaire < 500 ms hors IA. | Localiser le défaut par écran et mesurer à nouveau dans les mêmes conditions. |
| Intégration et livraison | Tests ciblés à chaque tâche. En M8, quinze étapes du cahier § 17.1 par simulation, refus § 17.2, cas § 17.3 à 17.8, maquettes et restauration isolée. | Garder le critère concerné ouvert et préciser ce qui reste à vérifier. |

Le relecteur indique pour chaque constat la priorité, le fichier et la ligne ou section, la source, le scénario de reproduction, l’effet et le correctif attendu. Après correction, rejouer le cas défaillant puis les contrôles voisins. Distinguer défaut confirmé, question ouverte et risque résiduel.

## 6. Changements, arbitrages humains et reprise

- **Architecture ou API.** Si le besoin dépasse le contrat, comparer les références et préciser les impacts sur producteurs, consommateurs, sécurité et sessions existantes. Faire trancher les choix de produit ou ruptures non autorisés avant d’engager le changement dépendant. Documenter le motif, la compatibilité, les plans et tests affectés. Ne pas rendre définitifs les formats provisoires du contrat § 7 par simple usage.
- **Contenu.** Faire arbitrer les sources contradictoires ou le contenu manquant par le responsable du scénario. Pour toute correction autorisée de A ou B, incrémenter la version, exécuter la validation du cahier § 21.5 et recontrôler écrans, règles et recette. Préserver les versions des sessions en cours.
- **Décisions ouvertes.** Consulter le plan directeur § 4 avant de demander une décision. L’identité, la sortie avec saisie non envoyée, le format de transfert et les paramètres d’exploitation requièrent une réponse seulement lorsqu’ils conditionnent le travail demandé. Réutiliser les décisions déjà prises.
- **Opération sensible.** Vérifier la cible et l’autorisation avant publication réelle, changement irréversible ou restauration. Une demande de rédaction ne vaut pas autorisation de déployer. Si une décision humaine manque, présenter l’impact et les options étayées et continuer les tâches indépendantes.
- **Incident.** Conserver une reproduction expurgée. En cas de réponse réseau incertaine, relire l’état avant de rejouer une mutation. Pour un défaut de contenu, rétablir le pointeur valide des nouvelles sessions. Pour une régression, revenir aux artefacts compatibles. En cas de corruption, suivre INF § 5 avec restauration isolée et vérification avant bascule. Préserver les travaux étrangers à la tâche.

## 7. Audit documentaire et clôture

Après chaque phase de spécification, relire [Agents.md](../Agents.md) et lancer le Verification Agent avant de passer à la suivante. Lors d’une modification ultérieure, réexaminer les dépendances et reprendre l’audit du document touché. L’auditeur relit le cahier complet, les ressources pertinentes disponibles, la production et ses dépendances. Il ne modifie aucun fichier.

Le rapport précise le verdict, puis les violations éventuelles avec numéro, fichier, emplacement, type, référence et correction proposée. Séparer structure, contenu, cohérence et emprunts indus au projet antérieur. Évaluer les hypothèses et les questions ouvertes. Toute incertitude sans preuve demeure une question.

- **PASS** — passage autorisé.
- **PASS WITH NOTES** — passage autorisé avec notes à suivre.
- **FAIL** — renvoyer les écarts à la réalisation, corriger puis relancer le Verification Agent sur le document corrigé avant toute phase dépendante.

Pour clôturer une tâche d’implémentation, transmettre le résultat observable, les fichiers changés, les sources et versions utilisées, les commandes réellement exécutées, les résultats, les contrôles non exécutés et les risques restants. Actualiser selon l’impact les instructions d’installation, la référence API, les exemples de configuration sans secret, les tests et le guide de publication. Garder ouverts les critères sans preuve. La coordination peut alors affecter les travaux dont les dépendances sont satisfaites.
