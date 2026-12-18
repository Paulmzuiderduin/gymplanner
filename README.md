# GymPlanner — Lesvoorbereiding & Plattegrond

Een lokale webapp voor docenten Lichamelijke Opvoeding (HAN) om lesvoorbereidingsformulieren (LVF) in te vullen met geïntegreerde plattegronden.

## Kenmerken

### Plattegrond (SVG-gebaseerd)
- **Pure SVG canvas** — alles in één coördinatensysteem (1 unit = 1 meter)
- **Echte sportafmetingen** — FIBA basketbal, FIVB volleybal, BWF badminton, IHF handbal, FIH hockey, FIFA voetbal, IAAF atletiek
- **6 ruimte-sjablonen**: gymzaal standaard, gymzaal klein, sporthal, hockeyveld, voetbalveld, atletiekbaan
- **Ware grootte** voor grote materialen (banken, kasten, matten) — footprint rendering
- **Symbolen** voor kleine materialen (pionnen, ballen, shuttles) — altijd zichtbaar
- **Directe manipulatie**: slepen om te verplaatsen, blauw handvat om te roteren
- **Snap-to-grid** (0.25m) en raster-overlay
- **Overzichtstekening**: plattegrond + legenda + materialenlijst als één exporteerbaar geheel

### LVF Workflow (Hoofdfase-2 N3, jaar 3)
- Gestructureerd formulier dat de HAN LVF Hoofdfase-2 N3 volgt
- Secties: Algemene gegevens, Leerlijn en beweegdoel, Inleiding, Kern (instructiekern + belevingskernen), Afsluiting, Persoonlijk doel, Feedback en reflectie
- **STROM differentiatie** (S/T/R/O/O/M) voor makkelijker/moeilijker maken
- **Organisatietekening** per fase (inleiding/kern/afsluiting) met eigen materiaalselectie
- **Voortgangsindicator** per sectie
- **PDF export** van het complete LVF inclusief overzichtstekeningen

### Beweegdoelen
- Generator voor gedifferentieerde beweegdoelen (onder/gemiddeld/boven gemiddeld)
- Automatische koppeling aan LVF beweegdoel-velden

### Privacy
- Alles draait lokaal in de browser (localStorage)
- Geen server, geen account nodig

## Installatie

```bash
npm install
npm run dev      # start dev server op http://localhost:5173
npm run build    # productie build
npm run test:unit # draai unit tests
```

## Architectuur

```
src/modules/lope-toolkit/
├── NewApp.jsx              # Hoofdcomponent met tab-navigatie
├── dataModel.js            # Les data model (inclusief LVF)
├── calculations.js         # Geometrie helpers (meters ↔ procenten)
├── goalGenerator.js        # Beweegdoelen generator
├── inventory.js            # Materiaal catalogus
├── storage.js              # localStorage persistentie
├── plattegrond/
│   ├── PlattegrondCanvas.jsx   # SVG canvas editor (drag/rotate/snap)
│   ├── PlannerTab.jsx          # Plattegrond tab UI
│   ├── Overzichtstekening.jsx  # Export view (plattegrond + legenda + materialen)
│   ├── svgGlyphs.jsx           # SVG symbolen voor materialen
│   └── venueLines.js           # Echte sportafmetingen voor 6 ruimtes
└── lvf/
    ├── lvfDataModel.js     # LVF Hoofdfase-2 N3 data model
    ├── LvfWorkflow.jsx     # LVF formulier UI
    └── lvfExport.js        # PDF export (html2canvas + jsPDF)
```

## Tests

30 unit tests die dekken:
- LVF data model (structuur, voltooiing, sectie-plaatsingen)
- Venue line builders (echte afmetingen, schaling, kleuren)
- Planner calculations (geometrie, clamping, migratie)
- Beweegdoelen generator
