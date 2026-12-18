/**
 * LVF Hoofdfase-2 N3 — data model for HAN year-3 lesson preparation form.
 *
 * Maps the structure of "LVF Hoofdfase-2 N3.docx" to a typed JavaScript object.
 * Each section of the form corresponds to a module in the workflow UI.
 *
 * Form structure (from the .docx):
 * ├── Meta: student, klas, datum, verschijnselenvorm, didactische rol, kenmerken
 * ├── Leerlijn en beweegdoel: onderwijstype, leerlijn, beweegdoelen, doeldomein
 * ├── Inleiding: organisatie (plattegrond+legenda+materialen), activiteit, didactiek
 * ├── Kern: organisatie, instructiekern (3 arrangementen), belevingskern (2x)
 * ├── Afsluiting: organisatie, activiteit, didactiek
 * ├── Persoonlijk doel
 * ├── Feedback werkplekbegeleider
 * ├── Weekreflectie
 * └── Bronnenlijst
 */

// ---------------------------------------------------------------------------
// Dropdown options (standard HAN LO values)
// ---------------------------------------------------------------------------

export const VERSCHIJNINGSVORMEN = [
  'Gezondheid',
  'Show',
  'Wedstrijd',
  'Spel',
  'Avontuur',
  'Recreatie',
];

export const DIDACTISCHE_ROLLEN = [
  'Instructeur',
  'Coach',
  'Trainer',
  'Begeleider',
  'Spelleider',
  'Organisator',
  'Beoordelaar',
  'Participannt',
];

export const KENMERKEN = [
  'Samenwerken',
  'Competitie',
  'Plezier',
  'Inspanning',
  'Creativiteit',
  'Zelfstandigheid',
  'Veiligheid',
  'Uitdaging',
  'Ontspanning',
  'Prestatie',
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
  'Slag- en loopspelen',
  'Atletiek',
  'Turnen',
  'Bewegen op muziek',
  'Zelfverdediging en stoeien',
  'Zwemmen',
  'Frisbee en werpspelen',
  'Buitensport',
];

export const DOELDOMEINEN = [
  'Doelspellen',
  'Netspelen',
  'Tikspelen',
  'Slagspelen',
  'Atletiek',
  'Turnen',
  'Dans en expressie',
  'Zelfverdediging',
  'Zwemmen',
  'Buitenactiviteiten',
];

export const REFLECTIE_MODELLEN = [
  'STARR',
  'Korthagen',
  'ABCD',
  'PDCA',
];

export const SVS_VAARDIGHEDEN = [
  'Observatievaardigeden',
  'Instructie vaardigeden',
  'Organisatie vaardigeden',
  'Communicatie vaardigeden',
  'Differentiatie vaardigeden',
  'Evaluatie vaardigeden',
  'Reflectie vaardigeden',
  'Klasmanagement',
  'Didactisch handelen',
  'Pedagogisch handelen',
];

// STROM differentiation letters (as shown in the form)
export const STROM_LETTERS = [
  { letter: 'S', label: 'Samenwerken / Sociale organisatie' },
  { letter: 'T', label: 'Tijd' },
  { letter: 'R', label: 'Ruimte' },
  { letter: 'O', label: 'Organisatie' },
  { letter: 'O', label: 'Onderwijs / Instructie' },
  { letter: 'M', label: 'Materiaal' },
];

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
  O1: '', // Organisatie
  O2: '', // Onderwijs/Instructie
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

export const createOrganisatie = () => ({
  // Placements specific to this section (subset of lesson placements)
  placementIds: [],
  // Additional notes about the organisation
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
  kenmerken: {
    Gezondheid: '',
    Show: '',
    Wedstrijd: '',
    Spel: '',
    Avontuur: '',
    Recreatie: '',
  },
});

export const createLeerlijnEnBeweegdoel = () => ({
  onderwijsType: ONDERWIJS_TYPES[1], // default VO/MBO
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
  vaardigheid: '',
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
// LVF Format Registry — architecture for supporting all 4 HAN year formats.
// Currently only Hoofdfase-2 N3 (year 3) is implemented. Years 1, 2, and 4
// can be added by creating new format definitions with their own data models
// and workflow components.
// ---------------------------------------------------------------------------

export const LVF_FORMATS = [
  {
    id: 'hoofdfase-2-n3',
    label: 'LVF Hoofdfase 2 — N3',
    year: 3,
    description: 'Lesvoorbereidingsformulier voor het derde jaar: inleiding, kern (instructie- en belevingskernen), afsluiting, persoonlijk doel en reflectie.',
    available: true,
    createFn: () => createLvf(),
  },
  {
    id: 'hoofdfase-1-n1',
    label: 'LVF Hoofdfase 1 — N1',
    year: 1,
    description: 'Lesvoorbereidingsformulier voor het eerste jaar. Nog niet beschikbaar — formaat wordt later toegevoegd.',
    available: false,
    createFn: null,
  },
  {
    id: 'hoofdfase-1-n2',
    label: 'LVF Hoofdfase 1 — N2',
    year: 2,
    description: 'Lesvoorbereidingsformulier voor het tweede jaar. Nog niet beschikbaar — formaat wordt later toegevoegd.',
    available: false,
    createFn: null,
  },
  {
    id: 'hoofdfase-2-n4',
    label: 'LVF Hoofdfase 2 — N4',
    year: 4,
    description: 'Lesvoorbereidingsformulier voor het vierde jaar. Nog niet beschikbaar — formaat wordt later toegevoegd.',
    available: false,
    createFn: null,
  },
];

export const lvfFormatLookup = Object.fromEntries(LVF_FORMATS.map((f) => [f.id, f]));

export const getAvailableFormats = () => LVF_FORMATS.filter((f) => f.available);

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
      fields: [
        lvf.afsluiting.activiteitMethodiek.leertaak,
      ],
    },
    {
      id: 'persoonlijk',
      label: 'Persoonlijk doel',
      fields: [
        lvf.persoonlijkDoel.vaardigheid,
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
// Get placements for a specific LVF section
// ---------------------------------------------------------------------------

export const getSectionPlacements = (lesson, sectionKey) => {
  if (!lesson) return [];

  const lvf = lesson.lvf;
  if (!lvf) return lesson.layoutPlacements || [];

  let placementIds = [];
  switch (sectionKey) {
    case 'inleiding':
      placementIds = lvf.inleiding.organisatie.placementIds;
      break;
    case 'kern':
      placementIds = lvf.kern.organisatie.placementIds;
      break;
    case 'afsluiting':
      placementIds = lvf.afsluiting.organisatie.placementIds;
      break;
    default:
      return lesson.layoutPlacements || [];
  }

  // If no specific placements assigned, fall back to all lesson placements
  if (!placementIds || placementIds.length === 0) {
    return lesson.layoutPlacements || [];
  }

  return (lesson.layoutPlacements || []).filter((p) => placementIds.includes(p.id));
};
