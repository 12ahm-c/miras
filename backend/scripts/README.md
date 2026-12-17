# Publication contrôlée des simulations

Le contenu de travail de `simulations/` n'est pas automatiquement publié. La publication requiert les deux sources Markdown canoniques sous `Simulation/`, un fichier JSON de normalisation qui cite les rubriques A/B et leurs empreintes SHA-256, puis une validation de structure sans appel IA. Les sources de travail restent inchangées; les fichiers canoniques sont des copies relues et nommées selon le contrat.

L'opérateur prépare un fichier de normalisation avec les propriétés `a`, `b` et `sourceManifest`. `a` suit le schéma A de `src/scenarios/schema.ts`; `b` suit le schéma B. `sourceManifest` contient `aPath`, `bPath`, `aSha256`, `bSha256`, `aSections` et `bSections`. Les objets `aSections` et `bSections` associent chaque champ normalisé au titre exact de sa rubrique Markdown. Les empreintes sont SHA-256 du contenu UTF-8 exact.

Exécuter depuis la racine du dépôt :

```powershell
npm run publish -w backend -- --check --a Simulation/Simulation_1_Budget_Committee_AR.md --b Simulation/Simulation_1_Budget_Committee_Characters_AR.md --data backend/scenarios/data/student-budget-v1.normalized.json
npm run publish -w backend -- --publish --a Simulation/Simulation_1_Budget_Committee_AR.md --b Simulation/Simulation_1_Budget_Committee_Characters_AR.md --data backend/scenarios/data/student-budget-v1.normalized.json
```

Les deux sources des simulations 3 et 5 se trouvent dans `simulations/`. Préparer leurs copies canoniques et leurs contrats normalisés avec :

```powershell
npm run prepare:simulations-3-5 -w backend
```

Vérifier les paires avant publication :

```powershell
npm run publish -w backend -- --check --a Simulation/Simulation_3_Shared_Space_Negotiation_AR.md --b Simulation/Simulation_3_Shared_Space_Negotiation_Characters_AR.md --data backend/scenarios/data/shared-space-negotiation-v1.normalized.json
npm run publish -w backend -- --check --a Simulation/Simulation_5_Urgent_Activity_Decision_AR.md --b Simulation/Simulation_5_Urgent_Activity_Decision_Characters_AR.md --data backend/scenarios/data/urgent-activity-decision-v1.normalized.json
```

Après validation, utiliser les mêmes commandes avec `--publish` à la place de `--check`. Les règles serveur pour `shared_space_schedule` et `urgent_response` se trouvent dans `src/rules/scenario-decision.ts`.

Le fichier de normalisation et ses textes peuvent être conservés hors du dossier public. Le schéma A couvre le rôle, les ressources et contraintes, les informations visibles et découvrables, les quatre écrans, les huit étapes et sorties, les règles, les événements, les conséquences, les issues, le rapport et le transfert. Le schéma B couvre les personnages, faits connus et sujets inconnus, intérêts, modèles de questions et réponses, objections, critères, limites de dialogue et redirections. Le validateur rapproche les identifiants et versions A/B, les références de faits, les personnages, les règles budgétaires et les titres exacts des rubriques Markdown cités par le manifeste. Un refus ne se connecte pas à MongoDB et ne modifie rien. La publication exige l'environnement `development`, utilise une transaction, conserve les anciennes versions et n'avance le pointeur publié qu'après l'insertion du scénario et des personnages. Une même version avec une empreinte différente est rejetée.

Atlas doit prendre en charge les transactions. Un serveur MongoDB autonome les refusera. Utiliser un replica set de développement pour vérifier le seed et la republication. Le script n'accepte pas `NODE_ENV=production`.
