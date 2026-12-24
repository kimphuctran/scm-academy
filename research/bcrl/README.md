# Budgeted Counterfactual Reinforcement Learning (BCRL) for interactive SCM

**English** · [Français](README.fr.md) · [Nederlands](README.nl.md) · [Tiếng Việt](README.vi.md)

**Kim Phuc Tran** — research artefact associated with *Budgeted Counterfactual Reinforcement Learning for Interactive Supply Chain Decision Support*.

**Status: Under review.**

The project extends SCM Academy with a conservation-preserving three-echelon inventory environment, residual Double DQN, paired forecast-based evidence, finite recommendation budgets and multi-model abstention. The experiments use synthetic data only. No human-user or commercial outcome is claimed.

## Interactive exercise

Open [interactive_rl.html](exercises/interactive_rl.html) in a modern browser after downloading or cloning the repository. No server, network or dependencies are required. Stable demand, shift and disruption scenarios are included. Learners can compare the reference order and learned candidate, inspect model-specific cost evidence, accept optional advice or make manual decisions, and export the decision log. The browser uses its own seeded scenario generator and rounded weights; its paths are not bit-identical to the Python benchmark.

### Try two advice budgets

Select **Disruption + surge** and seed 2026. Run the exercise with an advice budget of 0, then restart with the same seed and a budget of 10. Follow the reference order whenever no advice is accepted. Export both logs. Did accepting advice change the fill rate, the cost or both? The budget counts accepted recommendations. Manual decisions remain available.

## Reproduce the experiments

From this directory, install Python dependencies and run:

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

Training takes place on CPU; five training seeds and 48 vectorised environments per seed are used. Training writes the five frozen models, buffers and training traces. Evaluation creates pilot and confirmation episode-level CSVs; analysis produces `results/summary.csv` and figures. The confirmation benchmark evaluates 9 policy/budget variants over 1,500 scenario/seed combinations (13,500 rows), with paired exogenous paths. Re-running with different numeric libraries may cause small or larger changes in learned weights; supplied summary and configuration describe the manuscript run.

## Results and limitations

The reference is tuned on a separate training-regime grid. The ten-budget multi-model gate averaged 4.58, 7.03 and 7.85 accepted interventions on nominal, shift and stress tests. Its mean cost difference versus the reference was −15.33, −14.80 and +19.67 cost units, respectively. Single-model screening performed better in nominal conditions but was more detrimental during stress. The simulated advice screen is not a calibrated safety certificate; results do not demonstrate human learning or live supply-chain benefits. See the manuscript and summary, including paired uncertainty intervals and secondary metrics.

## Files

- `scm.py`: state, conservation, stochastic data generation and reference.
- `train.py`: grid selection, residual Double DQN and frozen models.
- `evaluate.py`: independent pilot and confirmation designs, comparator gates.
- `analyze.py`: paired hierarchical bootstrap, tabulation, figures.
- `exercises/`: standalone lab, generator, and source template.
- `tests/`: conservation, budget, reproducibility and interactive logic checks.
- `results/`: configuration and numerical summary; episode data regenerate from scripts.
- Manuscript draft is retained by the author for review; the repository contains the reproducibility artefact.

This research directory does not modify the existing SCM Academy application.
