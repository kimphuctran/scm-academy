# Apprentissage par renforcement contrefactuel à budget limité (BCRL) pour la gestion de la chaîne logistique

[English](README.md) · **Français** · [Nederlands](README.nl.md) · [Tiếng Việt](README.vi.md)

**Kim Phuc Tran** — ressources de recherche associées à l’article *Budgeted Counterfactual Reinforcement Learning for Interactive Supply Chain Decision Support*.

**Article en cours d’évaluation.**

Cette extension de SCM Academy simule les stocks à trois échelons en respectant les bilans de flux. Un Double DQN résiduel propose des ajustements. Des simulations appariées fondées sur les prévisions comparent chaque proposition à la référence. Le système peut s’abstenir en fonction des résultats de plusieurs modèles et limite le nombre de conseils acceptés. Les expériences utilisent exclusivement des données synthétiques. Elles ne mesurent aucun effet sur les utilisateurs ni sur les résultats commerciaux.

## Exercice interactif

Après avoir téléchargé ou cloné le dépôt, ouvrez [interactive_rl.html](exercises/interactive_rl.html) dans un navigateur récent. Aucune connexion, aucun serveur ni paquet supplémentaire n’est nécessaire. Trois scénarios sont proposés, avec demande stable, changement de demande ou rupture d’approvisionnement. Comparez la commande de référence à la proposition apprise, examinez les estimations de coût de chaque modèle, acceptez le conseil ou décidez manuellement, puis exportez le journal des décisions. Le navigateur utilise son propre générateur de scénarios à graine fixe et des poids arrondis. Les trajectoires peuvent donc différer de celles du banc d’essai Python.

### Comparer deux budgets de conseils

Choisissez **Rupture et pic de demande** et la graine 2026. Faites un premier essai avec un budget de 0, puis recommencez avec la même graine et un budget de 10. Appliquez la commande de référence chaque fois que vous n’acceptez pas de conseil. Exportez les deux journaux. Les conseils acceptés ont-ils modifié le taux de satisfaction de la demande, le coût ou les deux ? Seuls les conseils acceptés consomment le budget. Les commandes manuelles restent possibles.

## Reproduire les expériences

Depuis ce dossier, installez les dépendances Python et exécutez les commandes suivantes.

```bash
python -m pip install -r requirements.txt
python train.py
python evaluate.py --pilot
python evaluate.py
python analyze.py
python exercises/build_demo.py
python -m unittest discover -s tests -v
node tests/test_demo.js
```

L’entraînement sur processeur utilise cinq graines, avec 48 environnements vectorisés par graine. Il enregistre les cinq modèles figés, les mémoires d’expérience et les traces d’entraînement. L’évaluation produit un CSV par phase, pilote et confirmation, avec une ligne par épisode. L’analyse génère `results/summary.csv` et les figures. Pour la confirmation, neuf variantes de politique et de budget partagent les mêmes trajectoires exogènes sur 1 500 combinaisons de scénario et de graine, soit 13 500 lignes. Un changement de bibliothèque numérique peut modifier sensiblement les poids appris. Le résumé et la configuration fournis correspondent à l’expérience de l’article.

## Résultats et limites

La politique de référence est réglée sur une grille distincte dans le régime d’entraînement. Avec un budget de dix interventions, le filtre multimodèle en accepte en moyenne 4,58 en régime nominal, 7,03 en cas de changement et 7,85 en situation de stress. Les écarts de coût moyen par rapport à la référence sont respectivement de −15,33, −14,80 et +19,67 unités. Le filtre à modèle unique obtient de meilleurs résultats en régime nominal, mais accroît davantage les coûts sous stress. Le filtre simulé ne constitue pas un certificat de sécurité calibré. L’étude ne démontre ni progrès pédagogique ni gain opérationnel réel. L’article et le résumé présentent les intervalles d’incertitude calculés sur les observations appariées et les indicateurs secondaires.

## Fichiers

- `scm.py` définit l’état, les bilans de flux, le générateur stochastique et la référence.
- `train.py` effectue la sélection sur grille, entraîne le Double DQN résiduel et fige les modèles.
- `evaluate.py` sépare l’étude pilote de la confirmation et compare les règles de sélection.
- `analyze.py` calcule le bootstrap hiérarchique apparié et produit les tableaux et graphiques.
- `exercises/` contient le laboratoire autonome, son générateur et son modèle source.
- `tests/` vérifie les bilans, les budgets, la reproductibilité et la logique interactive.
- `results/` contient la configuration et le résumé numérique. Les scripts régénèrent les données par épisode.

L’auteur conserve le manuscrit pour l’évaluation. Ce dossier fournit les ressources nécessaires à la reproduction des expériences et laisse l’application SCM Academy intacte.
