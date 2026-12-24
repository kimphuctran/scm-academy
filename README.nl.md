# SCM Academy

[English](README.md) · [Français](README.fr.md) · **Nederlands** · [Tiếng Việt](README.vi.md)

**Kim Phuc Tran**

In dit interactieve practicum over ketenbeheer onderzoek je in de browser wat er gebeurt als je een andere beslissing neemt. Je combineert berekeningen met reproduceerbare simulaties, grafieken en oefeningen.

## Beelden uit de offline simulator

### Veiligheidsvoorraad en serviceniveau

![Verdeling van de vraag en het bestelpunt](docs/images/safety-stock.png)

### Voorraadverloop

![Simulatie van voorraadaanvulling](docs/images/inventory.png)

### Opslingereffect

![Toenemende vraagschommelingen in de keten](docs/images/bullwhip.png)

## Lokaal starten

Download of kloon deze repository en open `index.html` in een recente browser. Je hebt geen extra pakketten, externe diensten, account of internetverbinding nodig. Je kunt ook een lokale webserver starten.

```bash
python -m http.server 8000
```

Open http://localhost:8000. Je begint met de veiligheidsvoorraad en het bestelpunt. De standaardtaal is Engels, tenzij de link een andere taal vermeldt. In het taalmenu kies je Engels, Frans, Nederlands of Vietnamees.

## Wat verandert er bij een hoger serviceniveau?

Open **Veiligheidsvoorraad en service**. Houd de dagen onafhankelijk, de gemiddelde vraag op 68 eenheden per dag, de standaardafwijking op 4, de levertijd op drie dagen en de startwaarde voor de simulatie op 7. Verhoog het beoogde serviceniveau per bestelcyclus van 95% naar 99%. Het bestelpunt stijgt van 216 naar 221 eenheden. Waarom komen er vijf eenheden bij terwijl de verwachte vraag over drie dagen 204 blijft?

## Onderdelen

- Vraagvoorspelling, trends en seizoenspatronen.
- Optimale bestel- en productiegrootte en kwantumkortingen.
- Veiligheidsvoorraad, bestelpunt en serviceniveaus.
- Voorraadverloop, aanvulling en kostensimulatie.
- Productieplanning, opslingereffect en informatie delen binnen de keten.
- Leverancierskeuze, ABC-analyse en netwerkplanning.
- Oefeningen, toelichting en voortgang.
- Bekrachtigingsleren en beslissingsondersteuning (BCRL) via **RL en beslissingen**.

De rekenmodellen staan in `js/models.js`. De oefeningen, de bediening en de interface zijn afzonderlijke modules. Je ziet de aannames naast de uitkomsten en kunt de startwaarde van de toevalsgenerator instellen. De browser bewaart je voortgang lokaal. De scenario’s zijn bedoeld voor onderwijs. Ze geven geen prognoses of adviezen voor een specifiek bedrijf.

## Numerieke tests

```bash
node tests/models.test.js
```

De tests controleren een aantal berekeningen en de reproduceerbaarheid van de simulaties. Er zijn geen externe afhankelijkheden.

## Onderzoek naar contrafeitelijk bekrachtigingsleren met een beperkt budget

**Budgeted Counterfactual Reinforcement Learning for Interactive Supply Chain Decision Support** — Kim Phuc Tran.

**Artikel in beoordeling.** Kies in `index.html` voor **RL en beslissingen**. Het practicum is in SCM Academy ingebouwd en kan ook afzonderlijk op het volledige scherm worden geprojecteerd. De [onderzoeksmap](research/bcrl/) bevat een voorraadmodel met drie schakels, een residueel Double DQN, gepaarde simulaties, selectieregels voor adviezen met een beperkt budget, een reproduceerbaar evaluatieprotocol en een [offline oefening](research/bcrl/exercises/interactive_rl.html). Uit de synthetische resultaten valt geen conclusie te trekken over wat deelnemers leren.
