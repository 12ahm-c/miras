# MIRAS — Plan directeur de réalisation

Phase 6 · Du socle technique à la livraison des six simulations

## 1. Mode d’emploi

Les lots M1 à M8 décrivent le travail à réaliser après la rédaction des spécifications. Ils suivent l’ordre du [cahier des charges](../cahier_charge.md) § 20. Les critères de sortie ci-dessous sont à démontrer lors du développement.

| Décision | Référence à appliquer |
|---|---|
| Périmètre, huit étapes pédagogiques, quatre espaces internes, six simulations | Cahier § 3 à 7 et [architecture](architecture.md) § 2 à 9 |
| Contrats entre navigateur et serveur | [API](api-contract.md) § 1 à 9, 21 opérations. Les numéros d’opération ci-dessous renvoient à ce document. |
| Documents, données, moteur et transactions | [Plan backend](backend-plan.md) § 2 à 5 et cahier § 8 à 15 et 21 |
| Composants, routes, formulaires et références visuelles | [Plan frontend](frontend-plan.md) § 2 à 5 et [maquettes](../images/) |
| Environnements, publication, supervision et restauration | [Plan infrastructure](infra-plan.md) § 1 à 5 |

**Dépendances.** M1 → M2 → M3 → M4 → M5 → M6 → M7 → M8. M2 prépare les six identifiants et le contrôle documentaire. M5 applique le parcours de référence aux cinq autres scénarios, indépendamment les uns des autres. Dès M1, l’inventaire des sources peut avancer en parallèle. Pour chaque lot, l’interface peut travailler avec des réponses de test conformes au contrat pendant le développement de l’API. Valider leur intégration sur le backend réel avant de clôturer le lot.

Distinguer le socle commun, l’intégration par simulation et la livraison complète. Si une paire manque, poursuivre les travaux indépendants, y compris les tests techniques des lots ultérieurs dont les dépendances sont satisfaites. Garder la ligne de recette concernée ouverte. Aucun exemple de contrat, doublure de test ou résumé ne remplace une paire publiable.

## 2. Lots d’implémentation

### M1 — Ouvrir l’application et isoler les accès

**Entrée et objectif.** À partir de l’architecture et du contrat § 1, établir une communication contrôlée entre React + Vite, le monolithe Node.js et MongoDB Atlas.

- **Backend.** Créer les limites entre routes, contrôleurs, services, dépôts, règles et IA. Normaliser les enveloppes JSON, erreurs et validations. Isoler la vérification de l’identité et le contrôle de propriété. Utiliser deux identités de test en attendant la décision sur l’émetteur.
- **Frontend.** Monter le cadre arabe RTL, les barres persistantes, le client HTTP et les routes du plan frontend § 2. Préparer chargement, absence de données et erreurs accessibles. Le choix de simulation appartient à la plateforme hôte.
- **Données et infrastructure.** Séparer Atlas développement et production. Configurer les sept variables du cahier § 19 et un exemple sans secret. Vérifier connexion serveur, origine autorisée et accès local sur 5173 et 3000.
- **Intégration et tests.** Compiler les deux applications, vérifier la connexion et tester les gardes avec une session de test. Vérifier le refus sans identité et avec un autre propriétaire, et l’absence de clé dans le navigateur.

**Sortie.** Socle reproductible avec notice locale. Les erreurs protégées correspondent aux 401 et 403 du contrat. La validation de l’identité réelle reste requise avant exploitation.

### M2 — Préparer les contenus et reprendre une session

**Entrée et objectif.** M1 et inventaire du § 3. Rendre reproductible le passage de deux documents de référence à une session épinglée.

- **Backend.** Construire la commande interne de contrôle et de seed du cahier § 21. Vérifier les correspondances de fichiers, sorties d’étapes, sources des faits, critères, dialogues, règles, événements, résultats et transfert. Implémenter catalogue, détail, création et lecture de session (2.1 à 2.4).
- **Frontend.** Raccorder la carte et « ابدأ » à la création unique. Reprendre via `/sessions/:sessionId` en utilisant la navigation serveur. Montrer l’état vide pour un catalogue sans entrée publiée.
- **Données et infrastructure.** Installer les sept collections et index du plan backend § 2. Écrire ensemble scénario et personnages versionnés avant activation du pointeur publié. Réserver la commande aux environnements et droits prévus. Garder les sources hors de l’hébergement public.
- **Intégration et tests.** Refuser une paire incomplète ou contradictoire sans mutation. Rejouer le seed sans doublon. Publier deux versions en environnement isolé et vérifier qu’une ancienne session conserve parcours et personnages, tandis qu’une nouvelle reçoit la seconde version.

**Sortie.** Validateur, seed, guide de publication et reprise en `DISCOVERING`. Produire le bilan de complétude par simulation, avec rubrique et motif de chaque refus.

### M3 — Explorer et construire une décision sans IA

**Entrée et objectif.** M2, contrat 2.5, 3.1 à 3.3 et 4.1 à 4.2. Développer la machine à états et le moteur déterministe avant le service de langage.

- **Backend.** Contrôler les sorties de A, filtrer le briefing, les interlocuteurs et leurs faits selon B. En test, isoler l’adaptateur de dialogue derrière une réponse contrôlée issue des sources. Calculer les ressources, seuils et violations sans écriture pour la validation.
- **Frontend.** Construire « اكتشف الموقف » avec dossiers, personnages et journal, puis « وزّع الميزانية » avec formulaire adaptable, contraintes, preuves, critères et compromis. Associer les violations aux champs. Ignorer toute réponse de validation dépassée.
- **Données et infrastructure.** Enregistrer les faits effectivement révélés dans la session, sans doublon. Mesurer le temps de validation indépendamment des appels IA. Ne pas mettre les sessions en cache partagé.
- **Intégration et tests.** Explorer deux parties, revenir de la décision à la découverte et recharger. Vérifier l’absence d’événement futur au briefing, le refus d’un saut vers le résultat et la distinction entre erreur de forme 400 et validation 200 avec `isValid: false`.

**Sortie.** Deux premiers espaces intégrés. La validation locale ou budgétaire reste sous 500 ms hors IA. Le client ne peut ni changer le plafond ni créer une version en validant.

### M4 — Réviser et exécuter le budget de référence

**Entrée et objectif.** M3, budget du cahier § 8 et paire 1 validée pour la recette métier. Intégrer 4.3 à 4.4, 5.1 à 5.3 et 6.1 à 6.3.

- **Backend.** Recalculer avant dépôt. Enregistrer la version immuable, déclencher une fois le changement prévu et ouvrir la réunion. Lier chaque objection à sa règle. Traiter réponse, relance, maintien justifié ou correction. Reprendre uniquement les avis concernés. Revalider calcul, réserve, accords, objections et justification finale avant approbation.
- **Frontend.** Associer enregistrement et envoi à une seule soumission. Afficher « سجل التعديلات », « مراجعة الخطة » et « قرار اللجنة النهائي » selon les droits. Présenter événement, progression, avis, modifications, conséquences et motifs de blocage. Séparer approbation et exécution simulée.
- **Données et infrastructure.** Protéger `decisionVersions`, `reviewInteractions`, état de session et résultat par transactions et écritures conditionnelles. Assurer l’unicité du rapport. Désactiver le rejeu automatique des écritures par l’infrastructure. Préparer le raccordement du rapport de M7 avec un substitut réservé aux tests.
- **Intégration et tests.** Sur 12 000, préserver 1 500 d’engagements et au moins 1 000 de réserve. Les seuils 3 000 + 1 800 + 2 500 + 1 500 donnent 8 800. Vérifier le passage de 9 500 à 8 500 après le premier plan, puis l’impossibilité de maintenir ces quatre montants. Tester une correction, une objection non résolue, deux clics concurrents et une perte de réponse.

**Sortie.** Quatre espaces traversables en environnement de test. L’historique survit au rechargement, le changement ne se répète pas et une même approbation ou exécution ne produit qu’un effet. Le dépôt 4.3 suffit pour ouvrir la réunion.

### M5 — Décliner les cinq autres simulations

**Entrée et objectif.** M4 et, pour chaque ligne 2 à 6 du § 3, paire A/B validée et schéma de décision confirmé. Réutiliser les quatre espaces et les opérations existantes.

- **Backend.** Décliner le moteur par type et version. Confronter chaque format provisoire de l’API § 7 aux étapes, contraintes, événements et issues réellement documentés. Formaliser les écarts dans le contrat avant intégration.
- **Frontend.** Brancher les cinq formulaires du plan frontend § 4. Adapter titre, unités, ressources, interlocuteurs et présentation du résultat. Conserver le même parcours et les restrictions de visibilité.
- **Données et infrastructure.** Importer chaque paire séparément en environnement isolé. Vérifier les versions de personnages, les références et la projection des données sensibles, notamment pour la plainte.
- **Intégration et tests.** Exécuter les cas du § 3 et du cahier § 17.4 à 17.8. Rejouer le budget pour détecter une régression commune. Vérifier qu’aucune donnée ni règle ne passe d’un scénario à l’autre.

**Sortie.** Une preuve par scénario du parcours de découverte à exécution avec moteur déterministe. Les résultats partiels restent identifiés par slug et version.

### M6 — Raccorder l’IA sous contrôle du moteur

**Entrée et objectif.** Moteur et interactions de M3 à M5 testés pour les scénarios visés. Remplacer les doublures par l’intégration contrôlée du service IA.

- **Backend.** Borner le contexte à la partie active et aux faits, objections et formulations autorisés. Valider structure, portée, nombres et cohérence avant affichage ou sauvegarde. Vérifier à nouveau l’état après l’appel distant. Employer le repli documenté ou l’erreur prévue.
- **Frontend.** Indiquer toute attente IA, protéger la saisie et proposer une reprise sûre. Ne pas faire progresser la réunion après rejet.
- **Données et infrastructure.** Appeler le fournisseur depuis Node.js uniquement, hors transaction. Garder les clés côté serveur, expurger les traces et suivre latence, indisponibilité et rejets.
- **Intégration et tests.** Provoquer une révélation interdite, un montant inventé, une acceptation contraire à une règle et une réponse tardive après changement de version. Vérifier le rejet 502 sans repli pour une sortie invalide.

**Sortie.** Dialogues et révisions opérationnels, sans changement possible des effets, autorisations ou déclencheurs par l’IA. La validation déterministe fonctionne indépendamment du fournisseur.

### M7 — Produire le rapport et terminer le transfert

**Entrée et objectif.** M4 à M6 et tests de transfert définis. Finaliser l’exécution 6.3 et les opérations 6.4 à 6.6.

- **Backend.** Construire les onze indicateurs du cahier § 10 à partir des actions observées. Contrôler chaque commentaire selon action, information ou règle, effet et amélioration. Distinguer qualité du raisonnement et résultat. Évaluer la réponse au test de la version épinglée.
- **Frontend.** Dans le dernier espace, afficher successivement résultat, rapport et transfert. Ouvrir le test sur demande seulement. Afficher les options si le format les prévoit et préserver la lecture seule après clôture.
- **Données et infrastructure.** Figer les conséquences dans `reports`. Reprendre une génération interrompue sans nouvelle exécution. Exclure le test du préchargement. Enregistrer résultat de transfert et date de fin avec la clôture.
- **Intégration et tests.** Vérifier `EXECUTED → REPORT_READY → TRANSFER_TEST → COMPLETED`, rapport prématuré refusé, réouverture du test et seconde réponse refusée. Écarter tout commentaire sans preuve, diagnostic ou certification définitive.

**Sortie.** Chaque parcours accepté possède un résultat unique, un rapport traçable et un transfert dans un autre contexte.

### M8 — Vérifier et livrer

**Entrée et objectif.** M1 à M7 validés pour les six simulations, décisions d’exploitation du § 4 résolues. Préparer une livraison récupérable.

- **Backend et frontend.** Vérifier les 21 opérations, les accès, les écrans arabes RTL sur desktop 16:9 et tablette, l’ordre clavier, les contrastes, les erreurs reliées aux champs et la navigation sans défilement horizontal des commandes critiques. Comparer les quatre espaces aux maquettes.
- **Données et infrastructure.** Contrôler les index et sauvegardes, exercer une restauration isolée, vérifier HTTPS, origines et absence de secrets. Déployer l’API compatible puis les ressources statiques et le document d’entrée selon le plan infrastructure § 4. Vérifier les liens directs.
- **Intégration et tests.** Avant diffusion, exécuter les quinze étapes du cahier § 17.1 pour chaque version, les tests négatifs § 17.2 et les cas spécifiques § 17.3 à 17.8. Mesurer chaque chargement initial sous 3 s sur connexion standard et la validation sous 500 ms hors IA. Après bascule, contrôler les lectures, les refus d’accès et les signaux d’erreur.

**Sortie.** Six versions validées, résultats de recette par version, artefacts identifiables et livrables du cahier § 18, dont installation, exemple d’environnement, documentation API, seed, guide de publication et procédure de reprise.

## 3. Matrice de contenu et de recette

Le répertoire `ressources/` et le dossier cible `Simulation/` sont absents. Utiliser la [synthèse arabe](../similations/Simulations_MIRAS_AR.md) pour identifier les thèmes et l’inventaire du plan backend § 2 pour les correspondances candidates. A régit parcours et règles, B régit personnages et dialogues. La matrice oriente les tests. Le déclencheur exact et le libellé de chaque question viennent de la paire validée.

| ID et source | Découverte | Décision | Révision à vérifier | Résultat et contexte de transfert |
|---|---|---|---|---|
| 1 · Budget, paire candidate | Demandes et sept parties | Allocations et variantes | Retard de soutien et réouverture ciblée | Réserve, réductions et reports, puis petite enveloppe d’une nouvelle équipe |
| 2 · Initiatives, paire manquante | Projets, coûts et bénévoles | Critères, phases, choix et reports motivés | Effet d’une baisse d’effectif ou d’un partenaire | Charge et groupes servis, puis choix de deux projets |
| 3 · Espace, paire candidate | Groupes, matériel et supervision | Créneaux, installation, rangement, stockage | Indisponibilité, chevauchement, capacité et responsabilités | Faisabilité de l’accord, puis équipement partagé pour un salon |
| 4 · Événement, paire manquante | Public, lieu et effectifs | Programme, durée, budget, responsabilités et secours | Variation des moyens ou des inscriptions | Capacité et sécurité, puis accueil avec changement de lieu et d’effectif |
| 5 · Urgence, paire candidate | Délai, alternatives et pouvoirs | Coût, approbateur, secours et communication | Mise à jour de l’alternative et accès des participants | Engagements tenus, puis absence d’un intervenant |
| 6 · Plainte, paire manquante | Écoute et exemples précis | Faits, impressions, confidentialité et correction | Accès à l’information ou à la formation | Réévaluation de la procédure, puis participation d’un nouveau membre |

Le dossier candidat numéroté 2 sur l’amélioration de la participation ne documente pas la sélection d’initiatives. Ne pas l’importer pour combler ce manque.

## 4. Décisions, preuves et retour arrière

| Échéance | Question à résoudre | Travail possible dans l’intervalle |
|---|---|---|
| M1–M2 | Émetteur d’identité, accès catalogue, champs défi et difficulté | Gardes testables et carte limitée aux données fournies |
| M3–M4 | Sortie de réunion, historique par état et usage distinct du PATCH vers la révision | Suivre les actions autorisées par l’API § 1.5, sans inventer de sauvegarde de brouillon |
| M2–M7 | Paires canoniques, formats provisoires, tests et fournisseur IA | Contrôles de structure, moteur pur, composants et adaptateurs isolés |
| M8 | Hébergement, domaines, capacité, disponibilité, rétention et objectifs de reprise | Répétition isolée du déploiement et de la restauration |

Pour chaque lot, conserver dans le compte rendu la révision testée, les versions de scénario, les contrôles exécutés, les écarts et les dépendances encore ouvertes. Une modification de A ou B impose une nouvelle version et une nouvelle vérification des écrans, règles et tests concernés.

En cas d’échec, suspendre la diffusion concernée. Pour un contenu défectueux, rétablir le dernier pointeur valide pour les nouvelles sessions et conserver les anciennes versions. Pour une régression applicative, restaurer le frontend et l’API compatibles avec les données présentes. Réserver la restauration de données aux pertes ou corruptions selon le plan infrastructure § 5. Rejouer les contrôles de reprise, d’accès et d’idempotence avant réouverture.
