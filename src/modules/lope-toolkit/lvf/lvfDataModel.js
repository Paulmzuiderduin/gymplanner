/**
 * LVF Hoofdfase-2 N3 — data model for HAN year-3 lesson preparation form.
 *
 * Corrected based on user feedback and HAN ALO sources:
 * - Didactische rollen: Animator, Instructeur, Coach, Scheidsrechter, Organisator, Docent
 * - Verschijningsvormen: Wedstrijd, Show, Spel, Avontuur, Gezondheid, Recreatie
 * - Doeldomeinen VO: Doelspellen, Netspelen, Tikspelen, Slagspelen, Atletiek,
 *   Turnen, Bewegen op muziek, Zelfverdediging
 * - STROM: Spelers, Tijd, Regels, Opdracht, Organisatie, Materialen
 * - SVS Hoofdfase-2: 9 beroepsbekwaamheden with assessment criteria
 *
 * Each phase (inleiding/kern/afsluiting) has its own independent placements
 * array for separate plattegronden.
 */

// ---------------------------------------------------------------------------
// Dropdown options — corrected HAN ALO values
// ---------------------------------------------------------------------------

export const VERSCHIJNINGSVORMEN = [
  'Wedstrijd',
  'Show',
  'Spel',
  'Avontuur',
  'Gezondheid',
  'Recreatie',
];

export const DIDACTISCHE_ROLLEN = [
  'Animator',
  'Instructeur',
  'Coach',
  'Scheidsrechter',
  'Organisator',
  'Docent',
];

export const ONDERWIJS_TYPES = [
  'PO/SO (Primair / Speciaal onderwijs)',
  'VO/MBO (Voortgezet / Middelbaar beroepsonderwijs)',
];

export const LEERLIJNEN_PO = [
  'Spel en beweging',
  'Ziel en kwaliteit van bewegen',
  'Bewegen en gezondheid',
  'Bewegen en cultuur',
];

export const LEERLIJNEN_VO = [
  'Doelspellen',
  'Netspelen',
  'Tikspelen',
  'Slagspelen',
  'Atletiek',
  'Turnen',
  'Bewegen op muziek',
  'Zelfverdediging',
];

export const DOELDOMEINEN = [
  'Doelspellen',
  'Netspelen',
  'Tikspelen',
  'Slagspelen',
  'Atletiek',
  'Turnen',
  'Bewegen op muziek',
  'Zelfverdediging',
];

export const REFLECTIE_MODELLEN = [
  'STARR',
  'Korthagen',
  'ABCD',
  'PDCA',
];

// STROM differentiation — corrected from HAN ALO WhatsApp reference
// S=Spelers, T=Tijd, R=Regels, O=Opdracht, O=Organisatie, M=Materialen
export const STROM_LETTERS = [
  { key: 'S', letter: 'S', label: 'Spelers', description: 'Je wijzigt het spelersaantal.' },
  { key: 'T', letter: 'T', label: 'Tijd', description: 'Je geeft de leerling meer of minder tijd.' },
  { key: 'R', letter: 'R', label: 'Regels', description: 'Je past de regels aan.' },
  { key: 'O1', letter: 'O', label: 'Opdracht', description: 'Je past de opdracht aan.' },
  { key: 'O2', letter: 'O', label: 'Organisatie', description: 'Je past de organisatie aan.' },
  { key: 'M', letter: 'M', label: 'Materialen', description: 'Je past de materialen aan.' },
];

// ---------------------------------------------------------------------------
// SVS Hoofdfase-2 (N3) — Beroepsbekwaamheden with assessment criteria
// Extracted from "SVS ALO DEELTIJD" Excel, sheet "Keuzestage Hoofdfase-2"
// ---------------------------------------------------------------------------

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
      'Maakt zichtbaar aan collega\'s op welke wijze (onderbouwd actieplan) hij werkt aan eigen professionele bekwaamheid',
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
      'Bespreekt het leerproces en leerresultaat van eigen lessenreeksen met collega\'s',
    ],
  },
];

// ---------------------------------------------------------------------------
// LVF Format Registry — architecture for supporting all HAN year formats.
// ---------------------------------------------------------------------------

export const LVF_FORMATS = [
  {
    id: 'hoofdfase-2-n3',
    label: 'LVF Hoofdfase 2 — N3',
    year: 3,
    description: 'Lesvoorbereidingsformulier voor het derde jaar.',
    available: true,
  },
  {
    id: 'propedeuse-n1',
    label: 'LVF Propedeuse — N1',
    year: 1,
    description: 'Nog niet beschikbaar — formaat wordt later toegevoegd.',
    available: false,
  },
  {
    id: 'hoofdfase-1-n2',
    label: 'LVF Hoofdfase 1 — N2',
    year: 2,
    description: 'Nog niet beschikbaar — formaat wordt later toegevoegd.',
    available: false,
  },
  {
    id: 'hoofdfase-3-n4',
    label: 'LVF Hoofdfase 3 — N4',
    year: 4,
    description: 'Nog niet beschikbaar — formaat wordt later toegevoegd.',
    available: false,
  },
];

export const lvfFormatLookup = Object.fromEntries(LVF_FORMATS.map((f) => [f.id, f]));
export const getAvailableFormats = () => LVF_FORMATS.filter((f) => f.available);

// ---------------------------------------------------------------------------
// Factory functions
// ---------------------------------------------------------------------------

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15);
};

export const createStromDifferentiation = () => ({
  S: '',
  T: '',
  R: '',
  O1: '',
  O2: '',
  M: '',
});

export const createDidactiek = () => ({
  beweegaanwijzingen: ['', '', '', '', ''],
  makkelijker: createStromDifferentiation(),
  moeilijker: createStromDifferentiation(),
});

export const createActiviteitMethodiek = () => ({
  leertaak: '',
  aandachtspunten: '',
  spelregels: '',
});

export const createArrangement = (label = '') => ({
  id: `arr_${generateId()}`,
  label,
  leertaak: '',
  aandachtspunten: '',
  spelregels: '',
});

/**
 * Organisatie per fase — each phase has its OWN independent placements array.
 * This allows separate plattegronden for inleiding, kern, and afsluiting.
 */
export const createOrganisatie = () => ({
  placements: [], // Independent placements for this phase
  notities: '',
});

export const createInleiding = () => ({
  organisatie: createOrganisatie(),
  activiteitMethodiek: createActiviteitMethodiek(),
  didactiek: createDidactiek(),
});

export const createInstructieKern = () => ({
  arrangementen: [
    createArrangement('Arrangement 1'),
    createArrangement('Arrangement 2'),
    createArrangement('Arrangement 3'),
  ],
  didactiek: createDidactiek(),
});

export const createBelevingsKern = (label = 'Belevingskern') => ({
  id: `bev_${generateId()}`,
  label,
  activiteitMethodiek: createActiviteitMethodiek(),
  didactiek: createDidactiek(),
});

export const createKern = () => ({
  organisatie: createOrganisatie(),
  instructiekern: createInstructieKern(),
  belevingskernen: [
    createBelevingsKern('Belevingskern 1'),
    createBelevingsKern('Belevingskern 2'),
  ],
});

export const createAfsluiting = () => ({
  organisatie: createOrganisatie(),
  activiteitMethodiek: createActiviteitMethodiek(),
  didactiek: createDidactiek(),
});

export const createLvfMeta = () => ({
  studentName: '',
  classLabel: '',
  lessonDate: new Date().toISOString().slice(0, 10),
  verschijningsvorm: '',
  didactischeRol: '',
});

export const createLeerlijnEnBeweegdoel = () => ({
  onderwijsType: ONDERWIJS_TYPES[1],
  leerlijnPO: '',
  leerlijnVO: '',
  beweegdoel: {
    onderGemiddelde: '',
    gemiddelde: '',
    bovenGemiddelde: '',
  },
  doelstellingDoeldomein: '',
});

export const createPersoonlijkDoel = () => ({
  beroepsbekwaamheidId: '', // References SVS_HOOFDFASE_2 id
  criterion: '', // The specific criterion text chosen
  beschrijving: '',
});

export const createFeedback = () => ({
  feedbackText: '',
});

export const createWeekreflectie = () => ({
  reflectiemodel: '',
  reflectieText: '',
});

export const createBronnenlijst = () => ({
  bronnen: [''],
});

// ---------------------------------------------------------------------------
// Main LVF factory
// ---------------------------------------------------------------------------

export const createLvf = (overrides = {}) => ({
  id: `lvf_${generateId()}`,
  format: 'hoofdfase-2-n3',
  formatLabel: 'LVF Hoofdfase 2 — N3 (jaar 3)',
  meta: createLvfMeta(),
  leerlijnEnBeweegdoel: createLeerlijnEnBeweegdoel(),
  inleiding: createInleiding(),
  kern: createKern(),
  afsluiting: createAfsluiting(),
  persoonlijkDoel: createPersoonlijkDoel(),
  feedback: createFeedback(),
  weekreflectie: createWeekreflectie(),
  bronnenlijst: createBronnenlijst(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

// ---------------------------------------------------------------------------
// Arrangement management — dynamic add/remove
// ---------------------------------------------------------------------------

export const addArrangement = (kern) => {
  const count = kern.instructiekern.arrangementen.length;
  kern.instructiekern.arrangementen.push(
    createArrangement(`Arrangement ${count + 1}`)
  );
};

export const removeArrangement = (kern, arrangementId) => {
  const arr = kern.instructiekern.arrangementen;
  if (arr.length <= 1) return; // Keep at least one
  kern.instructiekern.arrangementen = arr.filter((a) => a.id !== arrangementId);
  // Re-label
  kern.instructiekern.arrangementen.forEach((a, i) => {
    a.label = `Arrangement ${i + 1}`;
  });
};

// ---------------------------------------------------------------------------
// Validation / completion helpers
// ---------------------------------------------------------------------------

export const getLvfCompletion = (lvf) => {
  if (!lvf) return { total: 0, completed: 0, percentage: 0, sections: [] };

  const sections = [
    {
      id: 'meta',
      label: 'Algemene gegevens',
      fields: [
        lvf.meta.studentName,
        lvf.meta.classLabel,
        lvf.meta.verschijningsvorm,
        lvf.meta.didactischeRol,
      ],
    },
    {
      id: 'leerlijn',
      label: 'Leerlijn en beweegdoel',
      fields: [
        lvf.leerlijnEnBeweegdoel.leerlijnVO || lvf.leerlijnEnBeweegdoel.leerlijnPO,
        lvf.leerlijnEnBeweegdoel.beweegdoel.gemiddelde,
        lvf.leerlijnEnBeweegdoel.doelstellingDoeldomein,
      ],
    },
    {
      id: 'inleiding',
      label: 'Inleiding',
      fields: [
        lvf.inleiding.activiteitMethodiek.leertaak,
        lvf.inleiding.didactiek.beweegaanwijzingen[0],
      ],
    },
    {
      id: 'kern',
      label: 'Kern',
      fields: [
        lvf.kern.instructiekern.arrangementen[0]?.leertaak,
        lvf.kern.belevingskernen[0]?.activiteitMethodiek?.leertaak,
      ],
    },
    {
      id: 'afsluiting',
      label: 'Afsluiting',
      fields: [lvf.afsluiting.activiteitMethodiek.leertaak],
    },
    {
      id: 'persoonlijk',
      label: 'Persoonlijk doel',
      fields: [
        lvf.persoonlijkDoel.beroepsbekwaamheidId,
        lvf.persoonlijkDoel.beschrijving,
      ],
    },
  ];

  let total = 0;
  let completed = 0;
  const sectionStatus = sections.map((section) => {
    const filled = section.fields.filter((f) => f && String(f).trim().length > 0).length;
    total += section.fields.length;
    completed += filled;
    return {
      id: section.id,
      label: section.label,
      filled,
      total: section.fields.length,
      complete: filled === section.fields.length,
    };
  });

  return {
    total,
    completed,
    percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    sections: sectionStatus,
  };
};

// ---------------------------------------------------------------------------
// Get placements for a specific LVF phase
// Each phase has its own independent placements array.
// ---------------------------------------------------------------------------

export const getSectionPlacements = (lesson, sectionKey) => {
  if (!lesson?.lvf) return [];

  switch (sectionKey) {
    case 'inleiding':
      return lesson.lvf.inleiding.organisatie.placements || [];
    case 'kern':
      return lesson.lvf.kern.organisatie.placements || [];
    case 'afsluiting':
      return lesson.lvf.afsluiting.organisatie.placements || [];
    default:
      return [];
  }
};

/**
 * Update placements for a specific phase.
 */
export const setSectionPlacements = (lvf, sectionKey, placements) => {
  switch (sectionKey) {
    case 'inleiding':
      lvf.inleiding.organisatie.placements = placements;
      break;
    case 'kern':
      lvf.kern.organisatie.placements = placements;
      break;
    case 'afsluiting':
      lvf.afsluiting.organisatie.placements = placements;
      break;
  }
};

/**
 * Copy placements from the general planner to a specific phase.
 * Useful as a starting point.
 */
export const copyPlannerToPhase = (lesson, sectionKey) => {
  if (!lesson?.lvf) return;
  const plannerPlacements = lesson.layoutPlacements || [];
  const copied = plannerPlacements.map((p) => ({
    ...p,
    id: `placement_${generateId()}`,
  }));
  setSectionPlacements(lesson.lvf, sectionKey, copied);
};
