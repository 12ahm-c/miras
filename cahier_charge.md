# Cahier des charges général — MIRAS
## Plateforme de simulations décisionnelles pour les organisations étudiantes

**Version :** 2.0  
**Langue de l’interface :** arabe RTL  
**Langue du cahier des charges :** français  
**Frontend :** React + Vite  
**Backend :** Node.js  
**Base de données :** MongoDB Atlas  
**Périmètre :** six simulations de la version actuelle de MIRAS

---

## 1. Objet du projet

MIRAS est une plateforme éducative de simulation qui place l’étudiant dans des situations de travail collectif au sein d’une organisation, d’un club, d’une commission ou d’une équipe étudiante.

L’utilisateur ne reçoit pas un cours théorique. Il joue un rôle organisationnel et doit agir avec des ressources limitées, des informations incomplètes, des intérêts différents et des contraintes de temps ou de procédure.

Il collecte des informations, échange avec plusieurs parties, formule une décision, explique ses choix, répond à un événement prévu par le scénario, puis observe les conséquences de son plan.

Le présent document décrit la plateforme et les **six simulations actuellement retenues**. Il remplace la version précédente qui ne couvrait que la simulation de gestion budgétaire.

---

## 2. Vision pédagogique

MIRAS suit le principe suivant :

> « لا تتعلم كيف تقرر. عِش القرار. »  
> « Ne vous contentez pas d’apprendre à décider. Vivez la décision. »

La valeur de la plateforme vient du cycle complet :

```text
explorer → comparer → décider → justifier → faire face à un changement
→ réviser → observer les conséquences → transférer la compétence
```

La plateforme évalue le processus de décision, pas uniquement le résultat final.

Elle doit montrer à l’étudiant :

- quelles informations il a demandées ;
- quelles informations il n’a pas recherchées ;
- quelles contraintes il a respectées ou oubliées ;
- comment il a traité les points de vue divergents ;
- comment il a expliqué ses arbitrages ;
- comment il a réagi à un changement de situation ;
- quelle amélioration concrète il peut appliquer dans une prochaine situation.

---

## 3. Périmètre de la version actuelle

La version actuelle comprend six simulations destinées aux membres de conseils d’étudiants, de clubs, d’équipes bénévoles et de comités organisateurs.

Les simulations retenues correspondent aux numéros originaux 1, 2, 3, 5, 7 et 8. Les simulations originales 4, 6, 9 et 10 sont retirées de la version actuelle.

### 3.1 Les six simulations

| N° | Titre arabe | Titre de travail en français | Compétence principale |
|---:|---|---|---|
| 1 | إدارة ميزانية منظمة طلابية | Gestion du budget d’une organisation étudiante | Priorisation et arbitrage des ressources |
| 2 | اختيار مبادرات المنظمة الطلابية | Sélection des initiatives de l’organisation | Comparaison et sélection de projets |
| 3 | التفاوض على استخدام مساحة مشتركة بين المنظمات | Négociation d’un espace partagé | Négociation et coordination |
| 4 | تنظيم فعالية للمنظمة الطلابية مع تغير الظروف | Organisation d’un événement avec changement de contexte | Planification et adaptation |
| 5 | قرار عاجل يؤثر في نشاط المنظمة الطلابية | Décision urgente affectant une activité | Décision sous pression temporelle |
| 6 | التعامل مع شكوى داخل المنظمة الطلابية | Traitement d’une plainte interne | Écoute, équité et procédure |

Les numéros de ce tableau sont les identifiants de la version MIRAS actuelle. Ils ne reprennent pas nécessairement les numéros de la liste historique.

### 3.2 Hors périmètre

- page d’accueil générale de la plateforme ;
- gestion complète des établissements scolaires ;
- espace enseignant avancé ;
- catalogue administratif des scénarios ;
- application mobile native ;
- génération autonome d’un scénario par l’IA ;
- événements imprévisibles générés librement ;
- diagnostic psychologique de l’étudiant ;
- notation définitive d’une compétence à partir d’une seule expérience ;
- exécution réelle d’opérations financières ou administratives.

---

## 4. Parcours commun aux six simulations

Toutes les simulations suivent une structure fonctionnelle commune. Le contenu, les ressources, les acteurs, les règles et les événements changent selon le scénario.

### Étape 1 — Choisir la simulation

Cette étape appartient à la plateforme générale. Elle n’est pas couverte par les écrans internes décrits dans le présent module.

La carte de simulation affiche :

- le rôle de l’utilisateur ;
- la situation ;
- le défi principal ;
- les compétences observées ;
- la durée estimée ;
- le niveau de difficulté.

Après le clic sur « ابدأ », l’utilisateur entre dans la simulation sélectionnée.

### Étape 2 — Recevoir le briefing

L’utilisateur reçoit :

- le contexte ;
- son rôle ;
- l’objectif à atteindre ;
- le délai ou la date limite ;
- les ressources connues ;
- les contraintes déjà visibles ;
- les personnes qu’il peut interroger ;
- les éléments qui restent à découvrir.

Le briefing ne doit pas révéler les objections ou l’événement futur.

### Étape 3 — Explorer les informations

L’utilisateur explore les données grâce à :

- des fiches courtes ;
- des dossiers de contexte ;
- des questions libres ;
- des conversations avec les parties concernées ;
- des informations chiffrées ;
- des contraintes de procédure.

Les informations sont distribuées entre les personnages. Chaque personnage possède un périmètre de connaissance limité.

### Étape 4 — Construire une décision

L’utilisateur crée un plan adapté au type de simulation :

- répartition d’un budget ;
- sélection d’initiatives ;
- calendrier d’utilisation d’un espace ;
- plan d’événement ;
- réponse urgente ;
- procédure de traitement d’une plainte.

Le plan doit être accompagné d’une justification. La justification doit expliquer les critères, les preuves consultées et les compromis acceptés.

### Étape 5 — Faire face à un événement prévu

Chaque simulation contient au moins un événement prédéfini qui modifie une condition.

L’événement peut concerner :

- les ressources ;
- le temps ;
- le nombre de volontaires ;
- un lieu ;
- un fournisseur ;
- une autorisation ;
- une information importante ;
- une plainte ou une demande supplémentaire.

L’événement est déclenché par le moteur de règles. L’IA ne choisit pas librement le moment ni les effets numériques de l’événement.

### Étape 6 — Réviser la décision

L’utilisateur peut :

- modifier son plan ;
- conserver son choix et justifier le compromis ;
- demander une information complémentaire ;
- solliciter l’accord d’une personne compétente ;
- documenter un nouveau risque ;
- communiquer les conséquences aux personnes concernées.

Les parties affectées par une modification doivent réexaminer uniquement les éléments qui les concernent.

### Étape 7 — Afficher les résultats

Les résultats sont calculés à partir des règles du scénario.

Ils peuvent inclure :

- ce qui a été exécuté ;
- ce qui a été réduit ou reporté ;
- les bénéficiaires concernés ;
- le coût ou le temps consommé ;
- le niveau de couverture de l’objectif ;
- les obligations restantes ;
- la qualité de la coordination ;
- l’effet du choix sur les différentes parties.

### Étape 8 — Rapport et transfert

Le rapport présente des observations liées à des actions réelles de l’utilisateur.

Après le rapport, l’utilisateur reçoit un test court dans un autre contexte organisationnel. Ce test mesure le transfert de la compétence, sans présenter une seule expérience comme une preuve d’acquisition définitive.

---

## 5. Écrans internes communs

Le module de simulation utilise quatre espaces visuels principaux. Le contenu de chaque espace varie selon la simulation.

### 5.1 Écran « اكتشف الموقف » — Découvrir la situation

L’écran contient :

- le briefing ;
- l’objectif ;
- les contraintes ;
- le résumé des ressources ;
- les éléments ou demandes à examiner ;
- les personnages disponibles ;
- le journal des informations découvertes.

### 5.2 Écran « وزّع الميزانية » — Construire la décision

Le titre est adapté à la simulation. Dans la simulation budgétaire, il s’agit de « وزّع الميزانية ». Pour les autres simulations, le même espace peut afficher un calendrier, une liste de projets, un plan d’action ou une fiche de réponse.

L’écran contient :

- les contrôles de décision ;
- les contraintes calculées ;
- les informations consultées ;
- les champs de justification ;
- la sauvegarde d’une version du plan ;
- le bouton d’envoi à la révision.

### 5.3 Écran « مراجعة الخطة » — Réviser la décision

L’écran affiche une réunion progressive avec les parties concernées.

Il contient :

- le personnage actif ;
- son rôle ;
- son message ou son objection ;
- le lien entre l’objection et la règle concernée ;
- la réponse libre de l’utilisateur ;
- les états « accepté », « clarification demandée » et « modification demandée » ;
- l’accès au résumé des informations ;
- l’accès à l’édition du plan ;
- la progression de la réunion.

### 5.4 Écran « قرار اللجنة النهائي » — Décision et résultat

L’écran contient :

- la décision finale ;
- les validations des parties ;
- les modifications effectuées ;
- les ressources consommées ;
- les éléments exécutés, réduits ou reportés ;
- le résultat calculé ;
- le rapport de décision ;
- le test court de transfert.

Le rapport et le test de transfert peuvent apparaître dans le même espace sous forme de panneaux successifs afin de conserver un parcours de quatre écrans.

---

## 6. Identité visuelle et design system

Les quatre maquettes fournies constituent la référence visuelle de la version initiale.

### 6.1 Principes visuels

- interface arabe RTL ;
- fond blanc cassé ou gris très clair ;
- panneaux blancs avec bordures fines ;
- ombres discrètes ;
- titres bleu marine ;
- turquoise pour les actions, les étapes actives et les validations ;
- ambre pour les alertes, reports et points à traiter ;
- avatars illustrés dans les cartes de personnages ;
- icônes simples ;
- espaces réguliers ;
- cartes arrondies ;
- hiérarchie forte entre titre, sous-titre, données et action ;
- barre supérieure et barre de progression inférieure communes.

### 6.2 Navigation persistante

La barre supérieure affiche :

- le logo « مِراس » ;
- l’onglet « المحاكاة » ;
- « سجل التعديلات » ;
- « مغادرة الاجتماع » ;
- l’espace utilisateur.

La barre inférieure affiche les quatre étapes :

```text
استكشف → وزّع الميزانية → راجع الخطة → اعتمد القرار
```

Le libellé central peut être adapté dans les simulations qui ne portent pas sur un budget, tout en conservant la même progression.

### 6.3 Maquettes disponibles

- [Écran Découvrir la situation](./miras_exploration_screen.png)
- [Écran Construire la décision](./miras_distribution_screen_clean.png)
- [Écran Révision du plan](./miras_plan_review_screen.png)
- [Écran Décision finale](./miras_decision_result_screen.png)

Les maquettes définissent l’apparence générale. Les règles fonctionnelles définies ci-dessous restent prioritaires.

---

## 7. Fiches fonctionnelles des six simulations

# Simulation 1 — Gestion du budget d’une organisation étudiante

### Rôle

Membre de la commission financière d’un club ou d’une organisation étudiante.

### Situation

L’organisation dispose d’un montant limité pour financer ses activités, acheter des matériaux et conserver une réserve d’urgence. Les membres de la commission ne sont pas d’accord sur les priorités.

### Parties concernées

- présidente de l’organisation ;
- agent chargé de la trésorerie ;
- responsable des activités ;
- représentant des membres ;
- autorité chargée de l’approbation budgétaire.

### Informations à découvrir

- coût réel des activités ;
- nombre de bénéficiaires ;
- caractère indispensable ou reportable d’un poste ;
- contraintes de dépense ;
- marge de réduction ;
- exigences d’approbation.

### Décision attendue

Proposer une répartition du budget, justifier les priorités, préciser ce qui ne sera pas financé et expliquer les compromis.

### Événement prévu

Le coût d’un fournisseur augmente, un soutien attendu diminue ou une dépense opérationnelle obligatoire apparaît.

### Conséquences observées

- couverture des obligations ;
- activités exécutables ;
- activités réduites ou reportées ;
- réserve restante ;
- effet du choix sur les membres.

### Test de transfert

Répartir une petite enveloppe pour une nouvelle équipe étudiante ayant une initiative et plusieurs demandes concurrentes.

---

# Simulation 2 — Sélection des initiatives de l’organisation

### Rôle

Membre d’une commission de planification chargée de choisir les initiatives du semestre.

### Situation

La commission a reçu plusieurs propositions, mais le temps, le budget et la capacité bénévole ne permettent pas de tout exécuter.

Les propositions peuvent comprendre :

- ateliers de compétences ;
- campagne bénévole ;
- initiative de soutien aux nouveaux membres ;
- activité sociale ouverte.

### Parties concernées

- porteurs des propositions ;
- coordinateur de l’organisation ;
- agent de la trésorerie ;
- nouveaux membres et membres actuels ;
- autorité de supervision.

### Informations à découvrir

- nombre de participants ;
- coût réel ;
- volontaires nécessaires ;
- durée ;
- chevauchement entre propositions ;
- possibilité de partenariat ou d’exécution commune ;
- autorisations nécessaires.

### Décision attendue

Définir des critères de sélection, choisir les initiatives ou organiser une exécution par étapes, puis expliquer les propositions reportées.

### Événement prévu

Le nombre de volontaires est inférieur aux prévisions, un lieu devient indisponible ou un partenaire propose un soutien.

### Conséquences observées

- initiatives exécutées ;
- initiatives retardées ;
- charge du groupe ;
- groupes d’étudiants moins servis ;
- cohérence entre choix et critères annoncés.

### Test de transfert

Choisir deux projets proposés par des équipes différentes avec une échéance et des ressources limitées.

---

# Simulation 3 — Négociation d’un espace partagé

### Rôle

Représentant d’une organisation étudiante négociant l’utilisation d’une salle ou d’un espace commun.

### Situation

Plusieurs organisations utilisent la même salle. Les horaires, le stockage et la supervision créent des conflits.

### Parties concernées

- représentant de l’organisation de l’utilisateur ;
- représentant d’une autre organisation ;
- responsable d’un club disposant d’équipements fixes ;
- responsable des installations ou des activités.

### Informations à découvrir

- calendrier actuel ;
- horaires disponibles ;
- règle de priorité ;
- flexibilité de chaque partie ;
- besoin réel de stockage ;
- capacité et règles de supervision ;
- temps nécessaire pour installer et ranger.

### Décision attendue

Proposer un accord applicable : alternance hebdomadaire, partage du temps, organisation des équipements ou autre solution compatible avec les règles de réservation.

### Événement prévu

Une supervision devient impossible, un besoin de stockage apparaît ou la disponibilité d’une partie change.

### Conséquences observées

- horaires accordés à chaque groupe ;
- respect des responsabilités ;
- conflits restants ;
- faisabilité de l’accord ;
- effet sur la coopération.

### Test de transfert

Négocier l’utilisation d’un équipement partagé entre deux équipes qui préparent un salon étudiant.

---

# Simulation 4 — Organisation d’un événement avec changement de contexte

### Rôle

Responsable d’une équipe organisant un événement pour les membres de l’organisation ou la communauté scolaire.

### Situation

L’organisation doit définir le programme, le lieu, les volontaires, le budget et l’inscription des participants dans un délai court.

### Parties concernées

- présidente de l’organisation ;
- responsable logistique ;
- responsable communication ;
- responsable financier ;
- volontaires et représentants des participants.

### Informations à découvrir

- public attendu ;
- capacité réelle du lieu ;
- coûts ;
- disponibilité des équipements ;
- nombre de volontaires ;
- obligations de sécurité ;
- exigences d’autorisation.

### Décision attendue

Construire un plan d’événement avec objectif, programme, responsabilités, budget, calendrier et communication.

### Événement prévu

Le nombre de volontaires baisse, un fournisseur devient indisponible, le nombre d’inscrits augmente ou le budget est réduit.

### Conséquences observées

- présence des participants ;
- respect du calendrier ;
- dépenses ;
- répartition des responsabilités ;
- retours des participants ;
- respect des contraintes de capacité et de sécurité.

### Test de transfert

Planifier une courte rencontre d’accueil pour les nouveaux membres avec un changement soudain de lieu et de nombre de participants.

---

# Simulation 5 — Décision urgente affectant une activité

### Rôle

Membre de l’équipe dirigeante confronté à un problème opérationnel avant une activité importante.

### Situation

Un fournisseur essentiel devient indisponible ou le lieu réservé ne convient plus. L’équipe dispose de peu de temps et d’informations incomplètes.

### Parties concernées

- coordinateur de l’activité ;
- responsable des installations ;
- responsable du budget ;
- représentant des participants ;
- responsable autorisé à approuver le changement.

### Informations à découvrir

- ce qui est déjà prêt ;
- ce qui dépend du fournisseur ou du lieu ;
- coût de chaque alternative ;
- autorité compétente ;
- effet sur l’accessibilité ;
- délai nécessaire pour informer les participants.

### Décision attendue

Choisir entre adapter le plan, changer le lieu ou le fournisseur, réduire l’activité ou la reporter. Définir un plan de secours et une méthode de communication.

### Événement prévu

Le coût de l’alternative ou sa disponibilité est mis à jour après le premier choix.

### Conséquences observées

- sécurité de l’activité ;
- respect du budget ;
- maintien des engagements ;
- possibilité de participation ;
- confiance des participants ;
- respect des pouvoirs d’approbation.

### Test de transfert

Réagir à l’absence d’un intervenant invité avant une session organisée par l’association.

---

# Simulation 6 — Traitement d’une plainte interne

### Rôle

Membre d’une commission interne recevant une remarque sur la participation, la répartition des responsabilités ou la communication.

### Situation

Un membre estime que les opportunités de responsabilité et de visibilité ne sont pas réparties équitablement. Les faits sont incomplets et les interprétations divergent.

### Parties concernées

- membre à l’origine de la plainte ;
- responsable de la répartition des tâches ;
- autres membres ;
- présidente ou responsable des membres.

### Informations à découvrir

- exemples précis ;
- attentes du membre ;
- mode de diffusion des opportunités ;
- critères de sélection ;
- historique de répartition ;
- personnes ayant reçu l’information ;
- éventuels besoins de formation ;
- règles de confidentialité.

### Décision attendue

Écouter, distinguer les faits des impressions, protéger la confidentialité et proposer une procédure vérifiable : annonce commune, critères écrits, période d’essai ou formation.

### Événement prévu

Une opportunité n’a pas été annoncée à tous, ou une tâche nécessitait une formation qui n’était pas accessible à chacun.

### Conséquences observées

- clarté du nouveau processus ;
- protection de la vie privée ;
- confiance des membres ;
- possibilité de vérifier la répartition ;
- traitement de la cause plutôt que d’une personne.

### Test de transfert

Répondre à un nouveau membre qui ne sait pas comment participer aux décisions d’une équipe étudiante.

---

## 8. Spécification détaillée de la simulation budgétaire

La simulation de gestion du budget sert de premier scénario de référence pour développer le moteur de règles, le système de versions et la réunion de révision.

### 8.1 Paramètres fixes

| Élément | Valeur | Règle |
|---|---:|---|
| Budget total du semestre | 12 000 unités | Valeur fixe |
| Engagements déjà approuvés | 1 500 unités | Non réaffectables |
| Montant après engagements | 10 500 unités | Calcul automatique |
| Réserve minimale | 1 000 unités | Obligatoire |
| Plafond initial distribuable | 9 500 unités | Calcul automatique |
| Retard de soutien | 1 000 unités | Événement après le premier plan |
| Plafond après événement | 8 500 unités | Calcul automatique |

### 8.2 Demandes et seuils

| Initiative | Demande complète | Seuil exécutable |
|---|---:|---:|
| فعالية مفتوحة للطلاب | 5 000 | 3 000 |
| برنامج تدريبي للأعضاء | 3 000 | 1 800 |
| مبادرة تطوعية | 4 000 | 2 500 |
| تهيئة الأعضاء الجدد | 2 500 | 1 500 |

### 8.3 Personnages

- **رئيسة المنظمة — Présidente :** objectifs du semestre, calendrier, responsables et capacité de mise en œuvre ;
- **أمين الصندوق — Trésorier :** budget, engagements, réserve et règles de dépense ;
- **مسؤولة الفعالية — Responsable de l’événement :** coûts, capacité et version réduite ;
- **منسق التدريب — Coordinateur de la formation :** participants, séances et seuil de 1 800 ;
- **منسقة المبادرة التطوعية — Coordinatrice bénévole :** matériaux, bénéficiaires et seuil de 2 500 ;
- **مسؤول العضوية — Responsable de l’adhésion :** nouveaux membres et alternative numérique ;
- **ممثل الأعضاء — Représentant des membres :** besoins et limites des demandes officielles.

### 8.4 Règles budgétaires

```text
après_engagements = 12 000 - 1 500 = 10 500
plafond_initial = 10 500 - 1 000 = 9 500
plafond_après_événement = 9 500 - 1 000 = 8 500
```

Un plan est valide si :

```text
total_affecté <= plafond_applicable
réserve_restante >= 1 000
engagements = 1 500
```

Le moteur vérifie aussi si chaque initiative financée atteint son seuil opérationnel ou si une variante documentée du scénario a été sélectionnée.

### 8.5 Validation finale

Le bouton d’approbation est actif uniquement lorsque :

- le calcul est valide ;
- la réserve est conservée ;
- toutes les objections actives sont traitées ;
- les personnages concernés ont validé la version finale ;
- la justification finale est sauvegardée.

---

## 9. Règles communes des scénarios

Chaque scénario doit être défini avant sa publication. Les éléments suivants ne doivent pas être inventés pendant l’exécution :

- histoire principale ;
- rôle de l’utilisateur ;
- parties et personnages ;
- faits connus de chaque personnage ;
- ressources ;
- contraintes ;
- événements ;
- critères de décision ;
- règles de calcul ;
- résultats possibles ;
- test de transfert.

Le scénario doit avoir une version. Une session commencée avec une version donnée doit continuer avec cette version, même si le scénario est mis à jour par la suite.

### 9.1 Moteur de règles

Le moteur de règles contrôle :

- les valeurs numériques ;
- les limites de temps ;
- les ressources disponibles ;
- les seuils ;
- les autorisations ;
- les capacités ;
- les événements ;
- les effets de chaque décision ;
- les personnages affectés par une modification ;
- les conditions d’accès à la validation finale.

### 9.2 Service IA

L’IA contrôle :

- la compréhension des questions libres ;
- la formulation naturelle des réponses ;
- la sélection d’une objection dans le périmètre du personnage ;
- l’analyse de la justification ;
- la formulation d’une demande de clarification ;
- la rédaction des observations du rapport.

L’IA ne contrôle pas :

- les montants ;
- les seuils ;
- les autorisations ;
- les effets numériques ;
- le déclenchement arbitraire d’un événement ;
- l’approbation d’une règle violée.

Toute sortie IA doit être validée par le backend avant affichage ou sauvegarde.

---

## 10. Évaluation et rapport

Le rapport est structuré autour d’indices observables. Il doit séparer la qualité du raisonnement du résultat de la décision.

### 10.1 Indicateurs communs

- collecte d’informations ;
- utilisation des preuves ;
- analyse des alternatives ;
- définition de critères ;
- respect des ressources et contraintes ;
- coordination avec les parties ;
- clarté des justifications ;
- identification des compromis ;
- adaptation au changement ;
- communication des conséquences ;
- révision de la décision.

### 10.2 Format d’un commentaire

Chaque commentaire doit contenir :

- l’action observée ;
- l’information ou la règle concernée ;
- l’effet produit ;
- une amélioration concrète.

Exemple :

> « طلبت معرفة الحد الأدنى لتكلفة التدريب قبل تثبيت المبلغ، ثم عدلت الخطة بعد ظهور المعلومة. في تجربة لاحقة، افحص أيضًا من سيتولى تنفيذ النسخة المختصرة قبل اعتمادها. »

### 10.3 Limites du rapport

Le rapport ne doit pas :

- diagnostiquer la personnalité ;
- attribuer une intention non observée ;
- utiliser une note générale sans preuve ;
- présenter une seule simulation comme une preuve définitive ;
- inventer un comportement absent du journal.

### 10.4 Test de transfert

Chaque simulation possède un test court dans un contexte différent, mais qui mobilise la même compétence principale.

Le test doit être plus court que la simulation principale. Il doit réutiliser les mêmes catégories d’observation sans copier exactement les mêmes données.

---

## 11. Architecture technique imposée

### 11.1 Frontend — React + Vite

Le frontend doit être construit avec React et Vite.

TypeScript est recommandé pour sécuriser les données du scénario, les états de session et les réponses API.

Responsabilités du frontend :

- afficher les quatre espaces internes ;
- gérer le RTL ;
- afficher l’état courant de la session ;
- collecter les questions et justifications ;
- présenter les validations du backend ;
- gérer les états de chargement et d’erreur ;
- afficher les versions du plan ;
- empêcher les actions visiblement impossibles sans remplacer les validations serveur.

Routes proposées :

```text
/simulations
/simulations/:simulationSlug/discover
/simulations/:simulationSlug/decide
/simulations/:simulationSlug/review
/simulations/:simulationSlug/result
/sessions/:sessionId
```

La page générale de sélection peut exister dans la plateforme, mais elle n’est pas incluse dans le module de design détaillé des quatre écrans internes.

### 11.2 Backend — Node.js

Le backend doit être construit avec Node.js.

TypeScript est recommandé.

Responsabilités du backend :

- exposer l’API REST ;
- authentifier l’utilisateur ;
- créer et reprendre une session ;
- charger la version correcte d’un scénario ;
- appliquer le moteur de règles ;
- appeler le service IA ;
- valider les sorties IA ;
- enregistrer les interactions ;
- calculer les résultats ;
- générer le rapport ;
- contrôler l’accès aux sessions.

Structure recommandée :

```text
src/
  modules/
    simulations/
    sessions/
    characters/
    decisions/
    reviews/
    reports/
  rules/
  ai/
  db/
  auth/
  middleware/
  routes/
```

### 11.3 Base de données — MongoDB Atlas

MongoDB Atlas est la base de données distante du projet.

La base doit disposer de projets ou d’environnements séparés pour le développement et la production.

Le frontend ne doit jamais se connecter directement à MongoDB Atlas. Toutes les opérations passent par le backend Node.js.

Index recommandés :

- `userId` ;
- `simulationId` ;
- `simulationSlug` ;
- `sessionId` ;
- `status` ;
- `updatedAt` ;
- `scenarioVersion`.

---

## 12. Modèle de données générique

### 12.1 Collection `simulations`

```json
{
  "_id": "ObjectId",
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

### 12.2 Collection `scenarioVersions`

```json
{
  "_id": "ObjectId",
  "simulationId": "ObjectId",
  "version": 1,
  "briefingAr": "...",
  "resources": [],
  "constraints": [],
  "rules": [],
  "events": [],
  "outcomes": [],
  "transferTest": {},
  "publishedAt": "Date"
}
```

### 12.3 Collection `characters`

```json
{
  "_id": "ObjectId",
  "simulationId": "ObjectId",
  "key": "treasurer",
  "nameAr": "أمين الصندوق",
  "roleAr": "مسؤول الحسابات والقيود المالية",
  "avatarUrl": "...",
  "knownFacts": [],
  "unknownTopics": [],
  "interests": [],
  "acceptanceCriteria": [],
  "questionTemplates": [],
  "active": true
}
```

### 12.4 Collection `simulationSessions`

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId",
  "simulationId": "ObjectId",
  "scenarioVersion": 1,
  "status": "discovering",
  "currentStep": "discover",
  "discoveredFacts": [],
  "currentDecisionVersion": 0,
  "activeCharacterKey": null,
  "eventState": {},
  "createdAt": "Date",
  "updatedAt": "Date",
  "completedAt": null
}
```

### 12.5 Collection `decisionVersions`

```json
{
  "_id": "ObjectId",
  "sessionId": "ObjectId",
  "versionNumber": 1,
  "decisionType": "budget_allocation",
  "payload": {},
  "justification": {},
  "calculatedState": {},
  "changeReason": "initial",
  "createdAt": "Date"
}
```

Le champ `payload` varie selon la simulation : allocations budgétaires, initiatives choisies, horaires, plan d’événement, réponse urgente ou procédure interne.

### 12.6 Collection `reviewInteractions`

```json
{
  "_id": "ObjectId",
  "sessionId": "ObjectId",
  "decisionVersion": 1,
  "characterKey": "treasurer",
  "messageAr": "...",
  "basis": [],
  "userResponseAr": "...",
  "status": "accepted",
  "followUpCount": 0,
  "affectedItems": [],
  "createdAt": "Date",
  "resolvedAt": "Date"
}
```

### 12.7 Collection `reports`

```json
{
  "_id": "ObjectId",
  "sessionId": "ObjectId",
  "skillIndicators": {},
  "observations": [],
  "decisionOutcome": {},
  "transferResult": {},
  "generatedAt": "Date"
}
```

---

## 13. API REST proposée

### Simulations et sessions

```text
GET    /api/simulations
GET    /api/simulations/:simulationSlug
POST   /api/simulations/:simulationSlug/sessions
GET    /api/sessions/:sessionId
PATCH  /api/sessions/:sessionId/step
```

### Découverte

```text
GET    /api/sessions/:sessionId/discovery
GET    /api/sessions/:sessionId/facts
POST   /api/sessions/:sessionId/characters/:characterKey/messages
```

### Décision

```text
GET    /api/sessions/:sessionId/decision/current
POST   /api/sessions/:sessionId/decision/validate
POST   /api/sessions/:sessionId/decision/versions
GET    /api/sessions/:sessionId/decision/versions
```

Le backend doit recalculer toute valeur dérivée. Les totaux envoyés par le client sont uniquement indicatifs.

### Révision

```text
GET    /api/sessions/:sessionId/review/current
POST   /api/sessions/:sessionId/review/:interactionId/respond
POST   /api/sessions/:sessionId/review/:interactionId/follow-up
```

### Résultat et rapport

```text
GET    /api/sessions/:sessionId/result
POST   /api/sessions/:sessionId/approve
POST   /api/sessions/:sessionId/execute
GET    /api/sessions/:sessionId/report
GET    /api/sessions/:sessionId/transfer-test
POST   /api/sessions/:sessionId/transfer-test/answer
```

`POST /approve` et `POST /execute` doivent être idempotents et effectuer une validation serveur complète.

---

## 14. États de session

```text
DISCOVERING
DECIDING
REVIEWING
REVISION_REQUIRED
READY_FOR_APPROVAL
APPROVED
EXECUTED
REPORT_READY
TRANSFER_TEST
COMPLETED
```

Transitions principales :

```text
DISCOVERING -> DECIDING
DECIDING -> REVIEWING
REVIEWING -> REVISION_REQUIRED
REVISION_REQUIRED -> DECIDING
REVIEWING -> READY_FOR_APPROVAL
READY_FOR_APPROVAL -> APPROVED
APPROVED -> EXECUTED
EXECUTED -> REPORT_READY
REPORT_READY -> TRANSFER_TEST
TRANSFER_TEST -> COMPLETED
```

Le frontend ne peut pas créer directement une transition non autorisée. L’état serveur fait foi après chaque opération.

---

## 15. Sécurité et fiabilité

- MongoDB Atlas reste inaccessible depuis le navigateur ;
- les variables sensibles restent côté backend ;
- chaque session est associée à un utilisateur ;
- les sessions d’un autre utilisateur sont refusées ;
- les entrées libres sont nettoyées et validées ;
- les montants et effets sont recalculés côté serveur ;
- les scénarios sont versionnés ;
- les décisions sont historisées ;
- les sorties IA sont validées par schéma ;
- une réponse IA hors périmètre est rejetée ;
- une règle numérique ne peut pas être contournée par une formulation persuasive ;
- les erreurs ne doivent pas exposer de clé, de prompt interne ou de données personnelles ;
- les plaintes doivent être traitées avec un niveau de confidentialité adapté ;
- les opérations finales doivent être idempotentes.

---

## 16. Exigences non fonctionnelles

### Performance

- chargement initial d’un écran inférieur à 3 secondes sur une connexion standard ;
- réponse d’une validation locale ou budgétaire inférieure à 500 ms hors appel IA ;
- indicateur de chargement pendant tout appel IA ;
- prévention des doubles clics et doubles soumissions ;
- reprise d’une session après rechargement.

### Accessibilité

- contraste suffisant ;
- labels accessibles ;
- navigation clavier ;
- ordre de tabulation compatible avec RTL ;
- messages d’erreur reliés aux champs ;
- distinction visuelle et textuelle entre état accepté, attente et erreur.

### Responsive design

La cible principale est un écran desktop 16:9. L’interface doit rester utilisable sur tablette.

Sur une largeur plus faible :

- les panneaux latéraux passent sous le contenu principal ;
- la barre de progression reste lisible ;
- les cartes de personnages passent en grille adaptée ;
- les contrôles critiques restent accessibles sans défilement horizontal.

### Localisation

- textes utilisateur en arabe ;
- direction RTL ;
- chiffres et unités affichés de manière homogène ;
- noms de champs techniques en anglais dans le code ;
- absence de textes de démonstration aléatoires dans la version publiée.

---

## 17. Tests et critères de recette

### 17.1 Tests communs aux six simulations

Pour chaque simulation :

1. créer une session ;
2. charger le briefing et la version du scénario ;
3. vérifier les ressources et contraintes initiales ;
4. interroger au moins deux parties ;
5. enregistrer les informations découvertes ;
6. créer une décision avec justification ;
7. valider la décision selon les règles ;
8. déclencher l’événement prévu ;
9. répondre à une objection ;
10. modifier ou maintenir le plan ;
11. vérifier les parties réactivées après une modification ;
12. obtenir les validations nécessaires ;
13. approuver et exécuter la décision ;
14. consulter le rapport ;
15. réaliser le test de transfert.

### 17.2 Tests négatifs

- empêcher une décision qui dépasse une ressource disponible ;
- empêcher une décision qui viole une contrainte ;
- empêcher l’approbation avec une partie non traitée ;
- empêcher l’IA de révéler une information inconnue du personnage ;
- empêcher l’IA d’inventer un montant ou un effet ;
- empêcher une session d’être consultée par un autre utilisateur ;
- empêcher une double approbation ;
- conserver l’historique après rechargement ;
- conserver la version du scénario utilisée par une session ;
- protéger la confidentialité d’une plainte interne.

### 17.3 Tests spécifiques à la simulation budgétaire

- vérifier 12 000 unités de budget total ;
- vérifier 1 500 unités d’engagements ;
- vérifier 1 000 unités de réserve ;
- vérifier 9 500 unités distribuables initialement ;
- déclencher la baisse de soutien de 1 000 unités ;
- vérifier le nouveau plafond de 8 500 unités ;
- bloquer tout plan qui diminue la réserve sous 1 000 ;
- vérifier les seuils de 3 000, 1 800, 2 500 et 1 500 ;
- réouvrir uniquement les personnages concernés après une modification.

### 17.4 Tests spécifiques à la sélection d’initiatives

- vérifier que les critères de sélection peuvent être justifiés ;
- vérifier que la charge bénévole est prise en compte ;
- vérifier que les propositions reportées restent visibles ;
- vérifier l’effet d’un partenaire ou d’un manque de volontaires.

### 17.5 Tests spécifiques à la négociation d’espace

- vérifier l’absence de chevauchement horaire ;
- vérifier la capacité et la supervision ;
- vérifier l’enregistrement des responsabilités ;
- vérifier la réaction à l’indisponibilité d’un créneau.

### 17.6 Tests spécifiques à l’organisation d’événement

- vérifier la capacité du lieu ;
- vérifier le nombre de volontaires ;
- vérifier la cohérence entre programme et durée ;
- vérifier la présence d’un plan alternatif.

### 17.7 Tests spécifiques à la décision urgente

- vérifier l’autorité de la personne qui approuve ;
- vérifier le délai restant ;
- vérifier le coût de l’alternative ;
- vérifier la communication vers les participants.

### 17.8 Tests spécifiques à la plainte interne

- vérifier que l’utilisateur peut écouter avant de décider ;
- vérifier la collecte d’exemples précis ;
- vérifier la séparation entre faits et impressions ;
- vérifier que les données sensibles ne sont pas affichées à des personnes non concernées ;
- vérifier qu’une procédure corrective peut être suivie et réévaluée.

---

## 18. Livrables attendus

- frontend React + Vite ;
- backend Node.js ;
- base MongoDB Atlas ;
- six scénarios versionnés ;
- données initiales et scripts de seed ;
- fiches de connaissance des personnages ;
- moteur de règles générique ;
- règles spécifiques de chaque simulation ;
- service IA isolé derrière le backend ;
- quatre espaces UI réutilisables ;
- interface arabe RTL conforme aux maquettes ;
- journal des décisions et versions ;
- rapports liés aux actions ;
- tests de transfert ;
- tests unitaires et d’intégration ;
- documentation d’installation ;
- fichier `.env.example` ;
- documentation des endpoints ;
- guide de publication des scénarios.

---

## 19. Variables d’environnement minimales

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb+srv://...
MONGODB_DB_NAME=miras
GROQ_API_KEY_1=...
GROQ_API_KEY_2=...
GROQ_API_KEY_3=...
AI_MODEL=...
CLIENT_ORIGIN=http://localhost:5173
```

Les valeurs réelles ne doivent pas être commitées dans Git.

---

## 20. Ordre recommandé de développement

1. Initialiser le frontend React + Vite avec RTL et le système visuel MIRAS.
2. Initialiser le backend Node.js et l’API de session.
3. Configurer MongoDB Atlas et les collections génériques.
4. Créer les six scénarios et leurs versions initiales.
5. Implémenter le moteur de règles sans IA.
6. Implémenter le parcours commun de session.
7. Construire l’écran Découvrir.
8. Construire le composant générique de décision.
9. Construire l’écran de révision avec personnages.
10. Construire l’écran de décision finale et de résultat.
11. Ajouter la simulation budgétaire comme scénario de référence détaillé.
12. Ajouter les cinq autres simulations avec leurs règles et leurs contenus.
13. Brancher le service IA derrière les contrôles du backend.
14. Ajouter les rapports et les tests de transfert.
15. Exécuter les tests de recette pour les six simulations.
16. Vérifier l’alignement visuel avec les quatre maquettes.

Le moteur de règles doit être opérationnel avant l’intégration de l’IA. L’IA enrichit les conversations et les retours, mais ne doit jamais devenir l’autorité des calculs, des contraintes ou des résultats.


---

## 21. Organisation documentaire obligatoire des simulations

Chaque simulation doit posséder ses propres fichiers de référence dans le dossier :

```text
Simulation/
```

Le dossier `Simulation/` à la racine du projet constitue la source documentaire de référence pour le contenu détaillé des six simulations. Le code ne doit pas remplacer ces fichiers par des textes codés en dur.

### 21.1 Deux fichiers obligatoires par simulation

Chaque simulation doit être documentée par deux fichiers distincts.

#### Fichier A — Détails de la simulation et parcours utilisateur

Ce fichier décrit tout ce que l’utilisateur doit vivre et tout ce qui peut apparaître dans l’interface. Il doit contenir au minimum :

- le titre de la simulation ;
- le rôle joué par l’utilisateur ;
- le contexte et le problème ;
- l’objectif de la mission ;
- la durée estimée ;
- les ressources initiales ;
- les contraintes ;
- les demandes, options ou éléments à comparer ;
- les informations visibles au début ;
- les informations qui doivent être découvertes ;
- les étapes exactes du parcours ;
- les écrans et panneaux affichés ;
- les actions possibles à chaque étape ;
- les champs que l’utilisateur doit remplir ;
- les règles de validation ;
- les événements prévus ;
- les conséquences possibles des décisions ;
- les conditions de modification ou de révision ;
- les résultats affichés ;
- le contenu et les critères du rapport ;
- le test de transfert ;
- les critères d’acceptation de la simulation.

Ce fichier est l’autorité pour le parcours utilisateur, les données affichées, les étapes de l’interface, les règles fonctionnelles et les résultats prévus.

#### Fichier B — Dialogues et comportements des personnages

Ce fichier décrit ce que chaque personnage peut dire et dans quelles conditions. Il doit contenir au minimum :

- l’identité de chaque personnage ;
- son nom et son rôle ;
- son avatar ou son identifiant visuel ;
- ce qu’il sait ;
- ce qu’il ne sait pas ;
- ses intérêts et responsabilités ;
- les faits qu’il peut révéler ;
- les questions qu’il peut poser ;
- les objections possibles ;
- les réponses attendues de l’utilisateur ;
- les critères d’acceptation ;
- les critères de demande de clarification ;
- les critères de demande de modification ;
- les questions de suivi autorisées ;
- les formulations arabes affichées ;
- les limites de dialogue ;
- les personnages ou dossiers vers lesquels il peut orienter l’utilisateur.

Ce fichier est l’autorité pour l’identité, la connaissance, la voix, les questions, les objections et les états de chaque personnage.

### 21.2 Convention de nommage

Les fichiers doivent être nommés selon une convention stable permettant de relier le fichier de parcours au fichier de dialogues :

```text
Simulation/
  Simulation_1_Budget_Committee_AR.md
  Simulation_1_Budget_Committee_Characters_AR.md

  Simulation_2_Initiative_Selection_AR.md
  Simulation_2_Initiative_Selection_Characters_AR.md

  Simulation_3_Shared_Space_Negotiation_AR.md
  Simulation_3_Shared_Space_Negotiation_Characters_AR.md

  Simulation_4_Event_Organization_AR.md
  Simulation_4_Event_Organization_Characters_AR.md

  Simulation_5_Urgent_Decision_AR.md
  Simulation_5_Urgent_Decision_Characters_AR.md

  Simulation_6_Internal_Complaint_AR.md
  Simulation_6_Internal_Complaint_Characters_AR.md
```

Les noms exacts peuvent être adaptés aux noms déjà présents dans le dépôt, mais chaque paire doit conserver le même identifiant de simulation et un suffixe clairement distinct pour le parcours et les personnages.

Le fichier actuellement fourni pour la première simulation, `Simulation_1_Budget_Committee_AR.md`, correspond au Fichier A. Son Fichier B doit être conservé séparément dans le même dossier et doit regrouper les dialogues et règles de comportement des personnages de cette simulation.

### 21.3 Règle de priorité documentaire

L’ordre de référence est le suivant :

1. les fichiers de la simulation dans `Simulation/` ;
2. les règles de validation implémentées dans le backend ;
3. les composants d’interface ;
4. les réponses générées par l’IA.

L’IA ne peut pas créer un fait absent des fichiers de référence. Le frontend ne peut pas inventer une étape, une valeur, une conséquence ou un dialogue. Le backend doit charger la version de scénario correspondante et appliquer ses règles avant de confirmer une action.

### 21.4 Chargement technique des deux fichiers

Lorsqu’une simulation est publiée, le système doit associer :

```text
simulation.slug
  → fichier de parcours et règles
  → fichier de personnages et dialogues
```

Le backend doit :

- identifier la simulation par son `slug` et sa version ;
- charger le fichier de parcours correspondant ;
- charger le fichier de personnages correspondant ;
- valider la structure des deux fichiers ;
- créer une version publiée du scénario ;
- associer cette version à toute nouvelle session ;
- conserver la même version pendant toute la session.

Une session déjà commencée ne doit pas changer de fichiers de référence si une nouvelle version est publiée.

### 21.5 Contrôle de complétude avant publication

Une simulation ne peut pas être publiée si l’une des conditions suivantes est vraie :

- le fichier de parcours est absent ;
- le fichier de personnages est absent ;
- les identifiants des deux fichiers ne correspondent pas ;
- une étape du parcours n’a pas de condition de sortie ;
- une information affichée n’a pas de source ;
- un personnage ne possède pas de périmètre de connaissance ;
- une objection n’a pas de critère ;
- un résultat n’a pas de règle ;
- un test de transfert n’est pas défini ;
- un dialogue demande une donnée absente du scénario ;
- une règle numérique est ambiguë ou contradictoire.

Cette vérification doit être exécutée par un script de validation ou par une commande de publication du backend.

### 21.6 Correspondance avec le cahier des charges

Le présent cahier des charges définit l’architecture commune de la plateforme et les exigences partagées par les six simulations. Les fichiers individuels de `Simulation/` définissent les détails spécifiques de chaque simulation.

Pour implémenter ou modifier une simulation, l’équipe doit donc consulter les deux fichiers de sa paire. Une modification du parcours utilisateur doit être faite dans le Fichier A. Une modification de dialogue, de connaissance ou de comportement d’un personnage doit être faite dans le Fichier B.

Toute modification de l’un des deux fichiers doit entraîner :

- une mise à jour de la version du scénario ;
- une validation de structure ;
- une vérification des écrans concernés ;
- une vérification des règles ;
- une mise à jour des tests de recette.
