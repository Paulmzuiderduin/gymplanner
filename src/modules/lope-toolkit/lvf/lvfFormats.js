/**
 * LVF Format configurations for all 4 HAN ALO study years.
 *
 * Each format defines:
 * - Which sections/fields are present
 * - Which SVS criteria set to use for "Persoonlijk doel"
 * - Structural differences (kern type, beweegdoel differentiation, etc.)
 *
 * Format comparison:
 * | Feature                    | N1 (Prop) | N2 (HF-1) | N3 (HF-2) | N4 (HF-3) |
 * |----------------------------|-----------|-----------|-----------|-----------|
 * | Beweegdoel differentiated  | No        | Yes       | Yes       | Yes       |
 * | Kern type                  | Simple    | Split     | Split     | Split     |
 * | Doeldomein field           | No        | No        | Yes       | Yes       |
 * | Verantwoording section     | No        | No        | No        | Yes       |
 * | SVS criteria set           | Propedeuse| HF-1      | HF-2      | HF-3      |
 */

// ---------------------------------------------------------------------------
// SVS Criteria sets per study year
// Extracted from "SVS ALO DEELTIJD" Excel
// ---------------------------------------------------------------------------

export const SVS_PROPEDEUSE = [
  {
    id: 'prof-houding',
    naam: 'Professionele houding ontwikkelen',
    dimensie: 'Brede professionele basis',
    criteria: [
      'Is nieuwsgierig, leergierig, toont initiatief en vraagt hulp bij onduidelijkheden',
      'Maakt afspraken met de werkplekbegeleider en komt deze na',
      'Gaat zorgvuldig om met de zaal en het materiaal',
      'Komt op basis van input werkplekbegeleider zichtbaar voorbereid (stagemap) naar de les',
      'Staat open voor feedback en neemt deze mee in de voorbereiding van de volgende les',
      'Kan benoemen wat hij/zij wel of niet goed deed tijdens de les',
      'Bespreekt regelmatig de voortgang van persoonlijke doelen met de werkplekbegeleider (Actieplanpiramide)',
      'Toont interesse om deel te nemen aan schoolactiviteiten buiten de lessen om',
    ],
  },
  {
    id: 'omgang-leerlingen',
    naam: 'Omgang met leerlingen: realiseren positief leerklimaat',
    dimensie: 'Pedagogisch en vakdidactisch competent',
    criteria: [
      'Is enthousiast en benadert leerlingen positief',
      'Maakt gemakkelijk contact met leerlingen verspreid over de les',
      'Vraagt of gebruikt de naam van leerlingen bij het contact maken',
      'Heeft aandacht voor verschillen tussen leerlingen',
      'Handelt consequent, doet wat hij zegt en zegt wat hij doet',
      'Geeft grenzen aan in wat wel of niet kan tijdens de les',
      'Vraagt aan leerlingen naar hun ervaringen over de les',
    ],
  },
  {
    id: 'organiseren',
    naam: 'Organiseren van lesactiviteiten: efficiënte lesorganisatie',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Kan zelfstandig veilige arrangementen uitzetten',
      'Verleent in samenwerking met de werkplekbegeleider veilig hulp',
      'Positioneert zich dusdanig dat hij de activiteit kan overzien',
      'Zorgt ervoor dat de activiteit veilig verloopt',
      'Gebruikt arrangementen waardoor leerlingen veel bewegen',
      'Heeft aandacht voor breed motorisch opleiden d.m.v. verschijningsvormen en coördinatieve vermogens',
    ],
  },
  {
    id: 'instructie',
    naam: 'Instructie en aanwijzingen: verduidelijken doelen',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Geeft tijdens de les regelmatig het doel van de activiteit aan (feed up)',
      'De uitleg is kort, bondig en bevat een passend eigen voorbeeld (plaatje, praatje, daadje)',
      "Leerlingen kunnen door de instructie snel aan de slag (5 W's)",
      'Legt uit op een manier die aansluit bij de beleving van de leerlingen',
      'Krijgt de aandacht van kinderen door af te wisselen in volume en intonatie',
      'Geeft complimenten en tips waardoor leerlingen blijven bewegen',
    ],
  },
  {
    id: 'aanpassingen',
    naam: 'Aanpassingen tijdens de les: realisatie lesdoelen',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Doet aanpassingen bij verschillen in beweeggedrag (motorisch)',
      'Vraagt hulp aan de praktijkbegeleider bij een geconstateerd probleem',
      'Doet aanpassingen om gewenst gedrag te stimuleren (sociaal-emotioneel)',
    ],
  },
];

export const SVS_HOOFDFASE_1 = [
  {
    id: 'prof-houding',
    naam: 'Professionele houding ontwikkelen',
    dimensie: 'Brede professionele basis',
    criteria: [
      'Is nieuwsgierig, leergierig, toont initiatief en vraagt hulp bij onduidelijkheden',
      'Maakt afspraken met de werkplekbegeleider en komt deze na',
      'Gaat zorgvuldig om met de zaal en het materiaal',
      'Komt op basis van input werkplekbegeleider zichtbaar voorbereid (stagemap) naar de les',
      'Staat open voor feedback en neemt deze mee in de voorbereiding van de volgende les',
      'Kan benoemen wat hij/zij wel of niet goed deed tijdens de les',
      'Bespreekt regelmatig de voortgang van persoonlijke doelen met de werkplekbegeleider (Actieplanpiramide)',
      'Neemt initiatief om deel te nemen aan schoolactiviteiten buiten de lessen om',
    ],
  },
  {
    id: 'omgang-leerlingen',
    naam: 'Omgang met leerlingen: realiseren positief leerklimaat',
    dimensie: 'Pedagogisch en vakdidactisch competent',
    criteria: [
      'Maakt verbaal en non-verbaal contact, passend bij de leerling',
      'Geeft gerichte complimenten om het zelfvertrouwen van de leerling te bevorderen',
      'Luistert naar wat de leerling te zeggen heeft',
      'Stimuleert een sociaal emotioneel veilige sfeer',
      'Kan aangeven welke leerlingen leidend of volgend zijn (ruimtenemers/ruimtegevers)',
      'Zorgt ervoor dat leerlingen rekening houden met elkaars verschillen',
      'Accepteert dat leerlingen fouten mogen maken',
    ],
  },
  {
    id: 'organiseren',
    naam: 'Organiseren van lessen: efficiënte lesorganisatie',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Kan zelfstandig veilige arrangementen uitzetten',
      'Kan zelfstandig meerdere arrangementen uitzetten, passend bij de niveauverschillen van de leerlingen',
      'Er wordt op meerdere niveaus intensief bewogen',
      'Verleent hulp, passend bij het (beweeg)gedrag van de leerling',
      'Verdeelt zijn aandacht over minimaal twee naast elkaar gelegen activiteiten',
      'Zorgt voor voldoende afwisseling in activiteiten en differentiaties (lessenreeksen)',
      'Richt activiteiten zo in dat elke leerling betrokken is (begeleider, puntenteller, scheidsrechter, hulpverlener)',
      'Heeft aandacht voor breed motorisch opleiden d.m.v. verschijningsvormen en coördinatieve vermogens',
    ],
  },
  {
    id: 'instructie',
    naam: 'Instructie en aanwijzingen: verduidelijken doelen',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Geeft het doel van de activiteit aan en wat leerlingen daarbij kunnen leren (feed up)',
      'Sluit aan op de belevingswereld van de leerlingen',
      'Richt uitleg (praatje) en voorbeeld (plaatje) op meerdere niveaus van bewegen',
      'Houdt de aandacht van leerlingen vast door regelmatig (controle)vragen te stellen',
      'Activeert met de instructie de voorkennis van leerlingen',
    ],
  },
  {
    id: 'analyseren',
    naam: 'Analyseren: (terug)kijken op realisatie lesdoelen',
    dimensie: 'Brede prof. basis, vakdidactisch en vakinhoudelijk competent',
    criteria: [
      'Geeft zichzelf tijdens de les de tijd en ruimte om de voortgang van het leerproces te analyseren',
      'Kan aangeven in welke mate de leerlingen op eigen niveau bewegen',
      'Kan aangeven in welke mate de leerlingen voldoende intensief bewegen',
      'Gebruikt de analyse om verbeterpunten voor de volgende les te formuleren',
    ],
  },
  {
    id: 'activeren',
    naam: 'Activeren: betrekken leerlingen',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Vraagt regelmatig naar wat de leerling kan leren bij de activiteit',
      'Stimuleert de leerling om het te blijven proberen',
      'Geeft de leerling het gevoel dat ze het kunnen',
      'Moedigt leerlingen aan om elkaar te helpen, uit te leggen en vragen te stellen',
    ],
  },
  {
    id: 'aanpassingen',
    naam: 'Aanpassingen tijdens de les: realisatie lesdoelen',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Checkt of het loopt en lukt en doet doelgerichte aanpassingen',
      'Handelt consequent en passend bij ordeverstoringen',
      'Maakt activiteiten makkelijker en moeilijker zodat leerlingen succes ervaren',
      'Verricht aanpassingen waardoor de leerling op eigen niveau uitgedaagd wordt (leerlijnen)',
    ],
  },
  {
    id: 'verantwoording',
    naam: 'Verantwoording keuzes: onderbouwen van het handelen',
    dimensie: 'Brede prof. basis, vakdidactisch, pedagogisch competent',
    criteria: [
      'Onderbouwt keuzes ten aanzien van de gekozen didactische werkvormen (organisatie en instructie)',
      'Onderbouwt keuzes ten aanzien van de gekozen methodische leerlijn (aanpassingen)',
      'Onderbouwt hoe hij de leerling motiveert tot lukken van (beweeg)gedrag (omgang)',
    ],
  },
];

export const SVS_HOOFDFASE_2 = [
  {
    id: 'prof-houding',
    naam: 'Professionele houding ontwikkelen',
    dimensie: 'Brede professionele basis',
    criteria: [
      "Maakt afspraken met collega's en komt deze na",
      'Handelt naar de normen en waarden van de organisatie op het vakgebied sport & bewegen',
      "Stemt zijn voorbereiding op lessenreeksen af met collega's",
      "Haalt regelmatig feedback op over zijn functioneren bij collega's",
      "Maakt zichtbaar aan collega's op welke wijze (onderbouwd actieplan) hij werkt aan eigen professionele bekwaamheid",
      'Neemt initiatief in de uitvoering van teamtaken op het gebied van sport & bewegen',
    ],
  },
  {
    id: 'omgang-leerlingen',
    naam: 'Omgang met leerlingen: realiseren positief leerklimaat',
    dimensie: 'Pedagogisch en vakdidactisch competent',
    criteria: [
      'Benadert leerlingen passend bij het gewenste pedagogisch klimaat van de organisatie',
      'Stemt de begeleidingsstijl af op de doelgroep waardoor leerlingen met plezier bewegen',
      'Uit positieve verwachtingen en geeft op positieve wijze feedback',
      'Moedigt leerlingen aan om zelf over oplossingen na te denken',
      'Kan aangeven welke leerlingen leidend of volgend zijn (ruimtenemers/ruimtegevers)',
      'Bevordert dat leerlingen de les als een plezierige groepsgebeurtenis ervaren',
    ],
  },
  {
    id: 'organiseren',
    naam: 'Organiseren van lessenreeksen: efficiënte lesorganisatie',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Geeft lessenreeksen waarmee leerlingen de doelen van het vak kan halen (van lukken naar leren)',
      'Controleert of leerlingen begrepen hebben wat ze moeten doen door het stellen van vragen',
      'Richt activiteiten zo in dat de leerling zelfstandig kan werken aan persoonlijke doelen',
      'Kan twee of meer activiteiten zo arrangeren dat de fysieke veiligheid gewaarborgd is',
      'Houdt overzicht en treedt tijdig en passend op bij ordeverstoringen',
      'Bevordert het beweeggedrag door breed motorisch op te leiden m.b.v. verschijningsvormen en coördinatieve vermogens',
    ],
  },
  {
    id: 'instructie',
    naam: 'Instructie en aanwijzingen: verduidelijken doelen',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Benoemt regelmatig het doel van de lessenreeks en doet voor hoe de leerling dit kan behalen (feed up)',
      'Speelt tijdens de lessenreeks in op de beweegmotieven van de leerlingen',
      'Stemt instructie en aanwijzingen af op het niveau van de doelgroep',
      'Geeft feedback en feedforward op het leerproces, o.a. door gerichte aanwijzingen en door zelf mee te doen',
      'Verleent zodanig hulp dat het beweegniveau van de leerling verbetert',
    ],
  },
  {
    id: 'analyseren',
    naam: 'Analyseren: (terug)kijken op realisatie lesdoelen',
    dimensie: 'Brede prof. basis, vakdidactisch en vakinhoudelijk competent',
    criteria: [
      'Geeft zichzelf tijdens de les de tijd en ruimte om de voortgang van het leerproces te analyseren',
      'Kan aangeven welke vervolgstappen nodig zijn om het leerproces en leerresultaat te stimuleren',
      'Gebruikt efficiënte middelen om het effect van de lessen(reeksen) te evalueren',
      'Kan aangeven in welke mate de leerlingen zichzelf hebben verbeterd op basis van objectieve meetgegevens',
      'Onderbouwt kritisch de invloed van eigen handelen op het leerresultaat en leerproces',
    ],
  },
  {
    id: 'activeren',
    naam: 'Activeren: betrekken leerlingen',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Is actief aanwezig en zorgt ervoor dat de leerling zichzelf blijft uitdagen',
      'Geeft de leerling de ruimte om aanpassingen te bedenken om het doel van de les te behalen',
      'Moedigt leerlingen aan om samen met elkaar tot oplossingen te komen',
      'Nodigt leerlingen uit om keuzes te maken in wat zij willen leren binnen de lessenreeks',
    ],
  },
  {
    id: 'aanpassingen',
    naam: 'Aanpassingen tijdens de les: realisatie lesdoelen',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Doet aanpassingen in het arrangement om het leerproces van leerlingen te stimuleren',
      'Checkt regelmatig het individuele leerproces van leerlingen',
      'Doet aanpassingen die passen bij het doel van de lessenreeks',
      'Onderneemt actie wanneer het leerproces van de leerlingen verstoord dreigt te raken',
    ],
  },
  {
    id: 'verantwoording',
    naam: 'Verantwoording keuzes: onderbouwen van het handelen',
    dimensie: 'Brede prof. basis, pedagogisch, vakdidactisch, vakinhoudelijk competent',
    criteria: [
      'Legt uit hoe zijn pedagogische aanpak het leerproces tijdens de lessenreeks stimuleert',
      'Verklaart hoe zijn didactische aanpak leidt tot het behalen van het doel van de lessenreeks (organisatie en instructie)',
      'Verklaart hoe zijn methodische aanpak leidt tot het behalen van het doel van de lessenreeks (aanpassingen)',
      'Monitort en reflecteert zijn handelen in relatie met zijn eigen professionele ontwikkeling',
    ],
  },
  {
    id: 'samenwerken',
    naam: 'Samenwerken en managen: professioneel samenwerken in een team',
    dimensie: 'Brede professionele basis',
    criteria: [
      "Laat in de samenwerking zien rekening te kunnen houden met wederzijdse belangen van collega's",
      'Uit zijn mening over de visie van de organisatie op het vakgebied sport en bewegen',
      "Geeft zijn mening over het samenwerkingsproces met collega's en zijn eigen rol daarin",
      "Bespreekt het leerproces en leerresultaat van eigen lessenreeksen met collega's",
    ],
  },
];

export const SVS_HOOFDFASE_3 = [
  {
    id: 'prof-houding',
    naam: 'Professionele houding ontwikkelen',
    dimensie: 'Brede professionele basis',
    criteria: [
      "Maakt afspraken met collega's en komt deze na",
      'Handelt naar de normen en waarden van de organisatie op het vakgebied sport & bewegen',
      "Stemt zijn lesprogramma's en benodigde materialen tijdig af met collega's",
      "Haalt regelmatig feedback op over zijn functioneren bij collega's",
      "Maakt zichtbaar aan collega's op welke wijze hij werkt aan de ontwikkeling van eigen professionele identiteit",
      'Neemt actief deel aan de voorbereiding, uitvoering en evaluatie van teamtaken op het gebied van sport',
    ],
  },
  {
    id: 'omgang-leerlingen',
    naam: 'Omgang met leerlingen: realiseren positief leerklimaat',
    dimensie: 'Pedagogisch en vakdidactisch competent',
    criteria: [
      'Benadert leerlingen op eigen wijze en passend bij het gewenste pedagogisch leerklimaat van de organisatie',
      'Stemt de begeleidingsstijl af op de groep en het individu waardoor er met plezier wordt bewogen',
      'Uit positieve verwachtingen en geeft op positieve wijze feedback met oog voor de individuele verschillen',
      'Moedigt leerlingen aan om zelf over oplossingen na te denken en geeft ruimte om deze uit te voeren',
      'Speelt in op leerlingen die leidend of volgend zijn (ruimtenemers/ruimtegevers) om een veilig leerklimaat te waarborgen',
      'Bevordert dat leerlingen de les als een plezierige groepsgebeurtenis ervaren en checkt dit regelmatig',
    ],
  },
  {
    id: 'organiseren',
    naam: 'Organiseren van lessenreeksen: efficiënte lesorganisatie',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      "Ontwerpt lesprogramma's die recht doen aan de beginsituatie van de leerlingen en de leerdoelen van het vak",
      'Controleert of leerlingen begrepen hebben wat ze moeten doen door het stellen van vragen en corrigeert waar nodig',
      'Richt activiteiten zo in dat leerlingen zelfstandig kunnen werken aan het verbeteren van eigen niveau',
      'Kan twee of meer activiteiten zo arrangeren dat de fysieke veiligheid gewaarborgd is met oog voor verschillen',
      'Houdt overzicht en treedt tijdig en passend op bij ordeverstoringen met oog voor verschillen tussen leerlingen',
      'Bevordert beweeggedrag door breed motorisch op te leiden m.b.v. verschijningsvormen en coördinatieve vermogens',
    ],
  },
  {
    id: 'instructie',
    naam: 'Instructie en aanwijzingen: verduidelijken doelen',
    dimensie: 'Vakdidactisch, pedagogisch competent',
    criteria: [
      'Geeft doelen op meerdere niveaus aan en doet voor hoe de leerling deze kan behalen (feed up)',
      'Houdt rekening met de beweegmotieven van de individuele leerlingen',
      'Stemt instructie en aanwijzingen af op het individuele niveau van de leerling',
      'Geeft individuele feedback en feed forward op het leerproces, o.a. door gerichte aanwijzingen en door zelf mee te doen',
      'Biedt passende (leer)hulp en ondersteuning of extra uitdaging op maat zodat het beweegniveau van de leerling verbetert',
    ],
  },
  {
    id: 'analyseren',
    naam: 'Analyseren: (terug)kijken op realisatie lesdoelen',
    dimensie: 'Brede prof. basis, vakdidactisch en vakinhoudelijk competent',
    criteria: [
      'Geeft zichzelf tijdens de les de tijd en ruimte om de voortgang van het leerproces te analyseren',
      'Kan aangeven welke vervolgstappen nodig zijn om het leerproces en leerresultaat te stimuleren met oog voor individuele verschillen',
      'Gebruikt efficiënte middelen om het effect van de lessen(reeksen) en het vakwerkplan van de organisatie te evalueren',
      'Kan onderbouwen in welke mate de leerlingen zichzelf hebben verbeterd op basis van objectieve meetgegevens',
      'Onderbouwt kritisch de invloed van eigen handelen op het leerresultaat en leerproces',
    ],
  },
  {
    id: 'activeren',
    naam: 'Activeren: betrekken leerlingen',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Is actief aanwezig en zorgt ervoor dat elke leerling zichzelf op individueel niveau blijft uitdagen',
      'Geeft de leerling de ruimte om zelf aanpassingen te doen om het doel van de les te behalen',
      'Moedigt leerlingen aan om met elkaar tot oplossingen te komen en checkt in welke mate dit ook gebeurt',
      'Zorgt ervoor dat leerlingen individuele keuzes kunnen maken in wat zij willen leren binnen de lessen',
    ],
  },
  {
    id: 'aanpassingen',
    naam: 'Aanpassingen tijdens de les: realisatie lesdoelen',
    dimensie: 'Vakdidactisch, pedagogisch en vakinhoudelijk competent',
    criteria: [
      'Checkt regelmatig het individuele leerproces van leerlingen en doet waar nodig aanpassingen om het leerproces te stimuleren',
      'Doet aanpassingen die aansluiten bij het lesprogramma en heeft daarbij oog voor verschillen tussen leerlingen',
      'Onderneemt actie wanneer het leerproces van de leerlingen verstoord dreigt te raken',
    ],
  },
  {
    id: 'verantwoording',
    naam: 'Verantwoording keuzes: onderbouwen van het handelen',
    dimensie: 'Brede prof. basis, pedagogisch, vakdidactisch competent',
    criteria: [
      'Verklaart met behulp van actuele kennis en ontwikkelingen binnen het vakgebied hoe zijn pedagogische aanpak het leerproces stimuleert',
      'Verklaart met behulp van actuele kennis en ontwikkelingen binnen het vakgebied hoe zijn vakdidactische aanpak leidt tot het behalen van de leerdoelen',
      'Verklaart met behulp van actuele kennis en ontwikkelingen binnen het vakgebied hoe zijn methodische aanpak leidt tot het behalen van de leerdoelen',
      'Monitort en reflecteert zijn handelen in relatie met zijn eigen professionele ontwikkeling en betrekt hierbij feedback van anderen',
    ],
  },
  {
    id: 'samenwerken',
    naam: 'Samenwerken en managen: professioneel samenwerken in een team',
    dimensie: 'Brede professionele basis',
    criteria: [
      'Neemt als teamlid een actieve rol in de organisatie en uitvoering van activiteiten binnen en buiten de lessen',
      'Laat zien in de samenwerking rekening te kunnen houden met wederzijdse belangen van voor het vakgebied relevante betrokkenen',
      'Werkt actief samen met voor het vakgebied relevante interne en externe betrokkenen/partijen aan de organisatie van sport & bewegen',
      'Geeft zijn mening over het samenwerkingsproces met voor het vakgebied relevante interne en externe betrokkenen',
      "Bespreekt informeel en formeel het leerproces en de leerresultaten van de leerlingen met collega's en anderen",
    ],
  },
];

// ---------------------------------------------------------------------------
// Format configurations
// ---------------------------------------------------------------------------

// Onderwijs type opties per format (labels verschillen per studiejaar volgens de LVF-documenten)
const ONDERWIJS_OPTIES_SIMPEL = [
  { id: 'PO', label: 'Primair onderwijs' },
  { id: 'VO', label: 'Voortgezet onderwijs' },
];

const ONDERWIJS_OPTIES_UITGEBREID = [
  { id: 'PO', label: 'Primair / Speciaal onderwijs (PO/SO)' },
  { id: 'VO', label: 'Voortgezet / MBO (VO/MBO)' },
];

export const LVF_FORMAT_CONFIGS = {
  'propedeuse-n1': {
    id: 'propedeuse-n1',
    label: 'LVF Propedeuse — N1',
    year: 1,
    description: 'Lesvoorbereidingsformulier voor het eerste jaar (propedeuse).',
    // Structural flags
    beweegdoelDifferentiated: false,
    kernType: 'simple',
    hasDoeldomein: false,
    hasVerantwoording: false,
    // SVS
    svsCriteria: SVS_PROPEDEUSE,
    svsLabel: 'SVS Propedeuse (N1)',
    persoonlijkDoelPrefilled: 'omgang-leerlingen',
    onderwijsOpties: ONDERWIJS_OPTIES_SIMPEL,
    leerlijnPOLabel: 'Leerlijn Primair onderwijs',
    leerlijnVOLabel: 'Leerlijn Voortgezet onderwijs',
    // Huisstijlkleur (uit origineel docx: celachtergrond sectiekoppen)
    accentColor: '#6EF62A',       // felgroen
    accentColorRgb: [110, 246, 42],
    accentTextRgb: [0, 0, 0],     // zwarte tekst op groen
  },
  'hoofdfase-1-n2': {
    id: 'hoofdfase-1-n2',
    label: 'LVF Hoofdfase 1 — N2',
    year: 2,
    description: 'Lesvoorbereidingsformulier voor het tweede jaar.',
    beweegdoelDifferentiated: true,
    kernType: 'split',
    hasDoeldomein: false,
    hasVerantwoording: false,
    svsCriteria: SVS_HOOFDFASE_1,
    svsLabel: 'SVS Hoofdfase-1 (N2)',
    persoonlijkDoelPrefilled: null,
    onderwijsOpties: ONDERWIJS_OPTIES_SIMPEL,
    leerlijnPOLabel: 'Leerlijn Primair onderwijs',
    leerlijnVOLabel: 'Leerlijn Voortgezet onderwijs',
    accentColor: '#FFFF00',       // geel
    accentColorRgb: [255, 255, 0],
    accentTextRgb: [0, 0, 0],     // zwarte tekst op geel
  },
  'hoofdfase-2-n3': {
    id: 'hoofdfase-2-n3',
    label: 'LVF Hoofdfase 2 — N3',
    year: 3,
    description: 'Lesvoorbereidingsformulier voor het derde jaar.',
    beweegdoelDifferentiated: true,
    kernType: 'split',
    hasDoeldomein: true,
    hasVerantwoording: false,
    svsCriteria: SVS_HOOFDFASE_2,
    svsLabel: 'SVS Hoofdfase-2 (N3)',
    persoonlijkDoelPrefilled: null,
    onderwijsOpties: ONDERWIJS_OPTIES_UITGEBREID,
    leerlijnPOLabel: 'Leerlijn Primair / Speciaal onderwijs',
    leerlijnVOLabel: 'Leerlijn / activiteitgebied VO / MBO',
    accentColor: '#E50056',       // pink/magenta
    accentColorRgb: [229, 0, 86],
    accentTextRgb: [255, 255, 255], // witte tekst op pink
  },
  'hoofdfase-3-n4': {
    id: 'hoofdfase-3-n4',
    label: 'LVF Hoofdfase 3 — N4',
    year: 4,
    description: 'Lesvoorbereidingsformulier voor het vierde jaar (afstudeerfase).',
    beweegdoelDifferentiated: true,
    kernType: 'split',
    hasDoeldomein: true,
    hasVerantwoording: true,
    svsCriteria: SVS_HOOFDFASE_3,
    svsLabel: 'SVS Hoofdfase-3 (N4)',
    persoonlijkDoelPrefilled: null,
    onderwijsOpties: ONDERWIJS_OPTIES_UITGEBREID,
    leerlijnPOLabel: 'Leerlijn Primair / Speciaal onderwijs',
    leerlijnVOLabel: 'Leerlijn / aktivitetgebied VO / MBO',
    accentColor: '#00B0F0',       // cyaan
    accentColorRgb: [0, 176, 240],
    accentTextRgb: [0, 0, 0],     // zwarte tekst op cyaan
  },
};

export const LVF_FORMATS = Object.values(LVF_FORMAT_CONFIGS);

export const lvfFormatLookup = LVF_FORMAT_CONFIGS;

export const getFormatConfig = (formatId) => {
  return LVF_FORMAT_CONFIGS[formatId] || LVF_FORMAT_CONFIGS['hoofdfase-2-n3'];
};

export const getSvsCriteria = (formatId) => {
  const config = getFormatConfig(formatId);
  return config.svsCriteria;
};
