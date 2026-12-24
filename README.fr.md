# SCM Academy

[English](README.md) · **Français** · [Nederlands](README.nl.md) · [Tiếng Việt](README.vi.md)

**Kim Phuc Tran**

Ce laboratoire de gestion de la chaîne logistique permet de tester une décision directement dans le navigateur. Les exercices associent calculs analytiques, simulations reproductibles et graphiques commentés.

## Aperçu du simulateur hors ligne

### Stock de sécurité et niveau de service

![Distribution de la demande et point de commande](docs/images/safety-stock.png)

### Évolution du stock

![Simulation des réapprovisionnements](docs/images/inventory.png)

### Effet coup de fouet

![Amplification des fluctuations de la demande le long de la chaîne logistique](docs/images/bullwhip.png)

## Lancement en local

Téléchargez ou clonez le dépôt et ouvrez `index.html` dans un navigateur récent. Aucune installation, connexion, inscription ou plateforme externe n’est nécessaire. Vous pouvez aussi lancer un serveur local.

```bash
python -m http.server 8000
```

Ouvrez http://localhost:8000. Le simulateur affiche en premier le stock de sécurité et le point de commande. L’anglais est la langue par défaut, sauf si le lien en précise une autre. Le menu propose l’anglais, le français, le néerlandais et le vietnamien.

## Que coûte un meilleur niveau de service en unités de stock ?

Dans **Stock de sécurité et service**, conservez les jours indépendants, une demande moyenne de 68 unités par jour, un écart type de 4, un délai de trois jours et la graine 7. Faites passer le niveau de service par cycle de 95 % à 99 %. Le point de commande passe de 216 à 221 unités. Pourquoi augmente-t-il de cinq unités alors que la demande attendue sur trois jours reste de 204 unités ?

## Modules

- Prévision de la demande, tendance et saisonnalité.
- Quantités économiques de commande et de production, remises sur quantité.
- Stock de sécurité, point de commande et scénarios de niveau de service.
- Flux de stock, réapprovisionnement et simulation des coûts.
- Planification de la production, effet coup de fouet et partage de l’information.
- Choix des fournisseurs, classification ABC et ordonnancement par réseau.
- Exercices, explications et suivi de la progression.
- Apprentissage par renforcement et aide à la décision (BCRL) dans **IA & aide à la décision**.

Le fichier `js/models.js` contient les modèles numériques. Les exercices, les commandes interactives et l’interface sont organisés en modules distincts. Chaque simulation présente ses hypothèses. Vous pouvez régler la graine du générateur aléatoire. Le navigateur conserve votre progression en local. Les scénarios ont une vocation pédagogique et ne fournissent aucune prévision ni recommandation pour une entreprise donnée.

## Tests numériques

```bash
node tests/models.test.js
```

Ces tests vérifient des calculs représentatifs et la reproductibilité des simulations. Ils n’utilisent aucune dépendance externe.

## Volet recherche sur l’apprentissage par renforcement contrefactuel à budget limité

**Budgeted Counterfactual Reinforcement Learning for Interactive Supply Chain Decision Support** — Kim Phuc Tran.

**Article en cours d’évaluation.** Dans `index.html`, ouvrez **IA & aide à la décision**. Ce module intégré à SCM Academy s’ouvre aussi en plein écran pour la projection. Le [dossier de recherche](research/bcrl/) réunit le modèle de stock à trois échelons, le Double DQN résiduel, les simulations appariées, les règles de sélection des recommandations sous contrainte de budget, le protocole de reproduction et un [exercice interactif hors ligne](research/bcrl/exercises/interactive_rl.html). Les résultats reposent sur des données synthétiques et ne permettent pas d’établir un effet sur l’apprentissage des participants.
