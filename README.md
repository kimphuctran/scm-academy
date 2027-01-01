# SCM Academy

**English** · [Français](README.fr.md) · [Nederlands](README.nl.md) · [Tiếng Việt](README.vi.md)

**Kim Phuc Tran**

An interactive, browser-based supply chain management laboratory for learning,
simulation and decision support. The models combine analytical calculations with
seeded simulations, visual explanations and practice exercises.

## Interface previews

Screenshots captured from the running offline simulator.

### Safety stock and service level

![Safety stock simulation with demand distribution and reorder threshold](docs/images/safety-stock.png)

### Inventory flow

![Inventory replenishment simulation](docs/images/inventory.png)

### Bullwhip effect

![Supply-chain bullwhip simulation](docs/images/bullwhip.png)

## Run locally

Download or clone this repository, then open `index.html` in a modern browser.
No package installation, external service, account or network connection is
required. A local web server is also supported:

```bash
python -m http.server 8000
```

Open http://localhost:8000. The interface starts with safety stock and reorder
point calculations in English. The language menu lists English, French, Dutch
and Vietnamese. Only an explicit language link overrides the English default.

## Try a higher service target

In **Safety stock and service**, keep the initial demand (68 units per day, standard deviation 4), the three-day lead time, independent days and seed 7. Raise the cycle service target from 95% to 99%. The reorder point moves from 216 to 221 units. Why does it rise by five units when expected demand over three days stays at 204?

## Modules

- Demand forecasting, trend analysis and seasonality.
- Economic order and production quantities, quantity discounts.
- Safety stock, reorder point and service-level scenarios.
- Inventory flow, replenishment and cost simulation.
- Production planning, bullwhip effect and information sharing.
- Sourcing, ABC classification and process-network scheduling.
- Exercises, explanations and progress tracking.
- Reinforcement learning and decision support (BCRL): integrated into the existing navigation under **IA & aide à la décision / RL decision support**.

The numerical models are in `js/models.js`; the exercise bank, interactive
controls and interface are separate modules. Values represent educational
scenarios, not forecasts or recommendations for a particular firm. Assumptions
are shown alongside simulation results; random simulations use a configurable
seed. Student progress is stored locally in the browser.

## Numerical tests

```bash
node tests/models.test.js
```

These tests verify representative calculations and deterministic simulation
behavior. No external dependencies are required.

## Project history

I drew on my research and teaching in 2016–2023 to explore a practical supply chain question. In the simulation I prepared and shared in 2026–2027, students raise the service target and measure how much extra stock they need.

— Kim Phuc Tran

## Research extension: budgeted counterfactual RL

**Budgeted Counterfactual Reinforcement Learning for Interactive Supply Chain Decision Support** — Kim Phuc Tran.

**Status: Under review.** Open `index.html` and choose **RL decision support** (English) or **IA & aide à la décision** (French). The research module is embedded in SCM Academy, without a separate application or repository; its standalone laboratory is also available for projection. The [research artefact](research/bcrl/) includes the three-echelon inventory environment, residual Double DQN, paired simulation evidence, finite-budget recommendation gates, reproducible evaluation and [offline interactive exercise](research/bcrl/exercises/interactive_rl.html). Results are synthetic and do not establish human learning effects.
