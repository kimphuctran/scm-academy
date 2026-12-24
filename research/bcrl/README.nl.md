# Contrafeitelijk bekrachtigingsleren met een beperkt budget (BCRL) voor interactief ketenbeheer

[English](README.md) · [Français](README.fr.md) · **Nederlands** · [Tiếng Việt](README.vi.md)

**Kim Phuc Tran** — onderzoeksmateriaal bij het artikel *Budgeted Counterfactual Reinforcement Learning for Interactive Supply Chain Decision Support*.

**Artikel in beoordeling.**

Deze uitbreiding van SCM Academy simuleert drie schakels in een voorraadketen en houdt de goederenbalans per schakel bij. Een residueel Double DQN stelt aanpassingen voor. Gepaarde simulaties op basis van prognoses vergelijken de voorstellen met de referentie. Op basis van meerdere modellen kan het systeem afzien van advies. Voor aanvaarde adviezen geldt een budget. De experimenten gebruiken uitsluitend synthetische gegevens en meten geen effecten op gebruikers of bedrijfsresultaten.

## Interactieve oefening

Download of kloon de repository en open [interactive_rl.html](exercises/interactive_rl.html) in een recente browser. Je hebt geen server, netwerk of extra pakketten nodig. Kies een stabiele vraag, een vraagverschuiving of een verstoring. Vergelijk de referentiebestelling met het voorstel van het getrainde model. Bekijk de kostenramingen per model, aanvaard het advies of kies zelf een bestelling en exporteer het beslislogboek. De browser gebruikt een eigen scenariogenerator met instelbare startwaarde en afgeronde gewichten. De uitkomsten kunnen daardoor afwijken van de Python-simulaties.

### Twee adviesbudgetten vergelijken

Kies **Verstoring en piekvraag** en startwaarde 2026. Doorloop de oefening met budget 0 en herhaal ze met dezelfde startwaarde en budget 10. Volg de referentiebestelling als je geen advies aanvaardt. Exporteer beide logboeken. Veranderden de leveringsgraad, de kosten of allebei? Alleen aanvaarde adviezen tellen mee voor het budget. Je kunt altijd zelf beslissen.

## Experimenten reproduceren

Installeer in deze map de Python-afhankelijkheden en voer de volgende opdrachten uit.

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

De training draait op de CPU met vijf startwaarden en 48 gevectoriseerde omgevingen per startwaarde. Ze levert vijf vastgezette modellen, ervaringsbuffers en trainingslogboeken op. De evaluatie maakt voor de verkennende en de bevestigende fase afzonderlijke CSV-bestanden met gegevens per episode. De analyse genereert `results/summary.csv` en figuren. De bevestigende evaluatie vergelijkt negen combinaties van beleid en budget voor 1.500 combinaties van scenario en startwaarde, samen 13.500 rijen. De varianten krijgen per combinatie dezelfde externe omstandigheden. Andere numerieke bibliotheken kunnen voor kleine of grotere verschillen in de geleerde gewichten zorgen. De meegeleverde samenvatting en configuratie beschrijven de uitvoering uit het artikel.

## Resultaten en beperkingen

Het referentiebeleid is afzonderlijk afgestemd met een rooster van parameterwaarden onder de trainingsomstandigheden. Bij een budget van tien accepteerde het filter met meerdere modellen gemiddeld 4,58 ingrepen in de normale situatie, 7,03 bij een verschuiving en 7,85 onder stress. De gemiddelde kostenverschillen met de referentie waren respectievelijk −15,33, −14,80 en +19,67 kosteneenheden. Het filter met één model presteerde onder normale omstandigheden beter, maar leidde onder stress tot meer schade. Het gesimuleerde filter biedt geen gekalibreerde veiligheidsgarantie. De uitkomsten tonen geen leereffect bij deelnemers of voordeel voor een echte keten aan. Het artikel en de samenvatting vermelden ook de onzekerheidsintervallen voor de gepaarde verschillen en de aanvullende meetwaarden.

## Bestanden

- `scm.py` definieert de toestand, de goederenbalans, het genereren van stochastische gegevens en de referentie.
- `train.py` selecteert parameters via een rooster, traint het residuele Double DQN en zet de modellen vast.
- `evaluate.py` scheidt de verkennende en bevestigende experimenten en vergelijkt de filters.
- `analyze.py` voert een gepaarde hiërarchische bootstrap uit en maakt tabellen en figuren.
- `exercises/` bevat het zelfstandige practicum, de generator en het bronsjabloon.
- `tests/` controleert de goederenbalans, budgetten, reproduceerbaarheid en interactieve functies.
- `results/` bevat de configuratie en de numerieke samenvatting. De scripts genereren de episodegegevens opnieuw.

De auteur bewaart het manuscript voor de beoordeling. Deze map bevat de materialen om het onderzoek te reproduceren en laat de bestaande SCM Academy-toepassing intact.
