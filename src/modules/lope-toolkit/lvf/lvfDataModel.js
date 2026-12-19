/**
 * LVF data model — supports all 4 HAN ALO study year formats.
 *
 * Format configs are defined in lvfFormats.js. This module provides
 * factory functions that create the correct data structure based on
 * the selected format.
 *
 * Shared dropdown values (HAN ALO):
 * - Didactische rollen: Animator, Instructeur, Coach, Scheidsrechter, Organisator, Docent
 * - Verschijningsvormen: Wedstrijd, Show, Spel, Avontuur, Gezondheid, Recreatie
 * - Doeldomeinen VO: Doelspellen, Netspelen, Tikspelen, Slagspelen, Atletiek,
 *   Turnen, Bewegen op muziek, Zelfverdediging
 * - STROM: Spelers, Tijd, Regels, Opdracht, Organisatie, Materialen
 */

import {
  LVF_FORMATS,
  lvfFormatLookup,
  getFormatConfig,
  getSvsCriteria,
} from './lvfFormats.js';

export {
  LVF_FORMATS,
  lvfFormatLookup,
  getFormatConfig,
  getSvsCriteria,
};

// Re-export SVS sets for convenience
export {
  SVS_PROPEDEUSE,
  SVS_HOOFDFASE_1,
  SVS_HOOFDFASE_2,
  SVS_HOOFDFASE_3,
} from './lvfFormats.js';

// ---------------------------------------------------------------------------
// Shared dropdown options (HAN ALO values)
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
  'Adviseur',
  'Regisseur',
  'Expert',
  'Coach',
  'Instructeur',
  'Animator',
];

export const ONDERWIJS_TYPES = [
  'PO/SO (Primair / Speciaal onderwijs)',
  'VO/MBO (Voortgezet / Middelbaar beroepsonderwijs)',
];

export const LEERLIJNEN_PO = [
  'Balanceren',
  'Klimmen',
  'Zwaaien',
  'Over de kop gaan',
  'Springen',
  'Hardlopen',
  'Mikken',
  'Jongleren',
  'Doelspelen',
  'Tikspelen',
  'Stoeispelen',
  'Bewegen op muziek',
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
  'Bewegen verbeteren',
  'Bewegen regelen',
  'Gezond bewegen',
  'Bewegen beleven',
  'Samen Bewegen',
];

export const REFLECTIE_MODELLEN = [
  'STARR',
  'Korthagen',
  'ABCD',
  'PDCA',
];

export const STROM_LETTERS = [
  { key: 'S', letter: 'S', label: 'Spelers', description: 'Je wijzigt het spelersaantal.' },
  { key: 'T', letter: 'T', label: 'Tijd', description: 'Je geeft de leerling meer of minder tijd.' },
  { key: 'R', letter: 'R', label: 'Regels', description: 'Je past de regels aan.' },
  { key: 'O1', letter: 'O', label: 'Opdracht', description: 'Je past de opdracht aan.' },
  { key: 'O2', letter: 'O', label: 'Organisatie', description: 'Je past de organisatie aan.' },
  { key: 'M', letter: 'M', label: 'Materialen', description: 'Je past de materialen aan.' },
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
  S: '', T: '', R: '', O1: '', O2: '', M: '',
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
  placements: [],
  notities: '',
});

export const createInleiding = () => ({
  organisatie: createOrganisatie(),
  activiteitMethodiek: createActiviteitMethodiek(),
  didactiek: createDidactiek(),
});

export const createBelevingsKern = (label = 'Belevingskern') => ({
  id: `bev_${generateId()}`,
  label,
  activiteitMethodiek: createActiviteitMethodiek(),
  didactiek: createDidactiek(),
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

/**
 * Create leerlijnEnBeweegdoel based on format config.
 * N1 has a single beweegdoel; N2/N3/N4 have differentiated goals.
 */
export const createLeerlijnEnBeweegdoel = (config) => {
  // Gebruik de eerste optie uit het format als default (consistent met UI)
  const defaultOnderwijs = config.onderwijsOpties?.[0]?.label || '';
  const base = {
    onderwijsType: defaultOnderwijs,
    leerlijnPO: '',
    leerlijnVO: '',
    doelstellingDoeldomein: '',
  };

  if (config.beweegdoelDifferentiated) {
    return {
      ...base,
      beweegdoel: {
        onderGemiddelde: '',
        gemiddelde: '',
        bovenGemiddelde: '',
      },
    };
  }

  // N1: single beweegdoel
  return {
    ...base,
    beweegdoel: '',
  };
};

export const createPersoonlijkDoel = (config) => ({
  beroepsbekwaamheidId: config.persoonlijkDoelPrefilled || '',
  criterium: '',
  beschrijving: '',
});

export const createVerantwoording = () => ({
  doelen: '',
  verschijningsvorm: '',
  handelen: '',
  opbouw: '',
});

export const createFeedback = () => ({ feedbackText: '' });
export const createWeekreflectie = () => ({ reflectiemodel: '', reflectieText: '' });
export const createBronnenlijst = () => ({ bronnen: [''] });

/**
 * Create kern based on format config.
 * N1: simple — just 3 arrangementen with didactiek
 * N2/N3/N4: split — instructiekern (arrangementen) + belevingskernen
 */
export const createKern = (config) => {
  const base = {
    organisatie: createOrganisatie(),
  };

  if (config.kernType === 'simple') {
    // N1: simple kern with just arrangementen
    return {
      ...base,
      arrangementen: [
        createArrangement('Arrangement 1'),
        createArrangement('Arrangement 2'),
        createArrangement('Arrangement 3'),
      ],
      didactiek: createDidactiek(),
    };
  }

  // N2/N3/N4: split kern
  return {
    ...base,
    instructiekern: {
      arrangementen: [
        createArrangement('Arrangement 1'),
        createArrangement('Arrangement 2'),
        createArrangement('Arrangement 3'),
      ],
      didactiek: createDidactiek(),
    },
    belevingskernen: [
      createBelevingsKern('Belevingskern 1'),
      createBelevingsKern('Belevingskern 2'),
    ],
  };
};

// ---------------------------------------------------------------------------
// Main LVF factory — format-aware
// ---------------------------------------------------------------------------

export const createLvf = (formatId = 'hoofdfase-2-n3', overrides = {}) => {
  const config = getFormatConfig(formatId);

  const lvf = {
    id: `lvf_${generateId()}`,
    format: config.id,
    formatLabel: `${config.label} (jaar ${config.year})`,
    meta: createLvfMeta(),
    leerlijnEnBeweegdoel: createLeerlijnEnBeweegdoel(config),
    inleiding: createInleiding(),
    kern: createKern(config),
    afsluiting: createAfsluiting(),
    persoonlijkDoel: createPersoonlijkDoel(config),
    feedback: createFeedback(),
    weekreflectie: createWeekreflectie(),
    bronnenlijst: createBronnenlijst(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // N4 only: verantwoording section
  if (config.hasVerantwoording) {
    lvf.verantwoording = createVerantwoording();
  }

  return { ...lvf, ...overrides };
};

const asRecord = (value) => (
  value && typeof value === 'object' && !Array.isArray(value) ? value : {}
);
const asArray = (value) => (Array.isArray(value) ? value : []);
const textValue = (value) => (value === null || value === undefined ? '' : String(value));

const normalizeStrom = (raw) => {
  const input = asRecord(raw);
  const base = createStromDifferentiation();
  return Object.fromEntries(Object.keys(base).map((key) => [key, textValue(input[key])]));
};

const normalizeDidactiek = (raw) => {
  const input = asRecord(raw);
  return {
    ...createDidactiek(),
    ...input,
    beweegaanwijzingen: Array.isArray(input.beweegaanwijzingen)
      ? input.beweegaanwijzingen.map(textValue)
      : createDidactiek().beweegaanwijzingen,
    makkelijker: normalizeStrom(input.makkelijker),
    moeilijker: normalizeStrom(input.moeilijker),
  };
};

const normalizeActiviteit = (raw) => {
  const input = asRecord(raw);
  return {
    leertaak: textValue(input.leertaak),
    aandachtspunten: textValue(input.aandachtspunten),
    spelregels: textValue(input.spelregels),
  };
};

const normalizeOrganisatie = (raw) => {
  const input = asRecord(raw);
  return {
    ...createOrganisatie(),
    ...input,
    notities: textValue(input.notities),
    placements: asArray(input.placements).filter((placement) => placement && typeof placement === 'object'),
  };
};

const normalizeArrangement = (raw) => {
  const input = asRecord(raw);
  return {
    ...createArrangement(textValue(input.label)),
    ...input,
    label: textValue(input.label),
    leertaak: textValue(input.leertaak),
    aandachtspunten: textValue(input.aandachtspunten),
    spelregels: textValue(input.spelregels),
  };
};

const normalizeBelevingskern = (raw) => {
  const input = asRecord(raw);
  return {
    ...createBelevingsKern(textValue(input.label)),
    ...input,
    label: textValue(input.label),
    activiteitMethodiek: normalizeActiviteit(input.activiteitMethodiek),
    didactiek: normalizeDidactiek(input.didactiek),
  };
};

const normalizeOnderwijsType = (value, config) => {
  const current = textValue(value);
  const options = config.onderwijsOpties || [];
  if (!current) return options[0]?.label || '';
  const exact = options.find((option) => option.id === current || option.label === current);
  if (exact) return exact.label;
  const wantsPO = /PO|primair/i.test(current);
  const match = options.find((option) => option.id === (wantsPO ? 'PO' : 'VO'));
  return match?.label || options[0]?.label || current;
};

/**
 * Deep-merge geladen LVF-data met de defaults van het format.
 * Zorgt dat alle geneste velden bestaan, ook bij legacy/partial data.
 */
export const normalizeLvf = (raw) => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return createLvf();
  const input = asRecord(raw);
  const formatId = input.format || 'hoofdfase-2-n3';
  const config = getFormatConfig(formatId);
  const base = createLvf(formatId);
  const rawLeerlijn = asRecord(input.leerlijnEnBeweegdoel);
  const rawBeweegdoel = rawLeerlijn.beweegdoel;
  const differentiatedGoal = asRecord(rawBeweegdoel);
  const singleGoal = typeof rawBeweegdoel === 'string'
    ? rawBeweegdoel
    : textValue(differentiatedGoal.gemiddelde);
  const beweegdoel = config.beweegdoelDifferentiated
    ? {
        onderGemiddelde: textValue(differentiatedGoal.onderGemiddelde),
        gemiddelde: singleGoal,
        bovenGemiddelde: textValue(differentiatedGoal.bovenGemiddelde),
      }
    : singleGoal;

  const rawPersonal = asRecord(input.persoonlijkDoel);
  const personalCriterium = rawPersonal.criterium !== undefined
    ? rawPersonal.criterium
    : rawPersonal.criterion;
  const rawKern = asRecord(input.kern);

  const merged = {
    ...base,
    ...input,
    meta: { ...base.meta, ...asRecord(input.meta) },
    leerlijnEnBeweegdoel: {
      ...base.leerlijnEnBeweegdoel,
      ...rawLeerlijn,
      onderwijsType: normalizeOnderwijsType(rawLeerlijn.onderwijsType, config),
      leerlijnPO: textValue(rawLeerlijn.leerlijnPO),
      leerlijnVO: textValue(rawLeerlijn.leerlijnVO),
      doelstellingDoeldomein: textValue(rawLeerlijn.doelstellingDoeldomein),
      beweegdoel,
    },
    inleiding: {
      ...base.inleiding,
      ...asRecord(input.inleiding),
      organisatie: normalizeOrganisatie(asRecord(input.inleiding).organisatie),
      activiteitMethodiek: normalizeActiviteit(asRecord(input.inleiding).activiteitMethodiek),
      didactiek: normalizeDidactiek(asRecord(input.inleiding).didactiek),
    },
    kern: {
      ...base.kern,
      ...rawKern,
      organisatie: normalizeOrganisatie(rawKern.organisatie),
    },
    afsluiting: {
      ...base.afsluiting,
      ...asRecord(input.afsluiting),
      organisatie: normalizeOrganisatie(asRecord(input.afsluiting).organisatie),
      activiteitMethodiek: normalizeActiviteit(asRecord(input.afsluiting).activiteitMethodiek),
      didactiek: normalizeDidactiek(asRecord(input.afsluiting).didactiek),
    },
    persoonlijkDoel: {
      ...base.persoonlijkDoel,
      ...rawPersonal,
      beroepsbekwaamheidId: rawPersonal.beroepsbekwaamheidId !== undefined
        ? textValue(rawPersonal.beroepsbekwaamheidId)
        : base.persoonlijkDoel.beroepsbekwaamheidId,
      criterium: textValue(personalCriterium),
      beschrijving: textValue(rawPersonal.beschrijving),
    },
    feedback: {
      ...base.feedback,
      ...asRecord(input.feedback),
      feedbackText: textValue(asRecord(input.feedback).feedbackText),
    },
    weekreflectie: {
      ...base.weekreflectie,
      ...asRecord(input.weekreflectie),
      reflectiemodel: textValue(asRecord(input.weekreflectie).reflectiemodel),
      reflectieText: textValue(asRecord(input.weekreflectie).reflectieText),
    },
    bronnenlijst: {
      ...base.bronnenlijst,
      ...asRecord(input.bronnenlijst),
      bronnen: Array.isArray(asRecord(input.bronnenlijst).bronnen)
        ? asRecord(input.bronnenlijst).bronnen.map(textValue)
        : base.bronnenlijst.bronnen,
    },
  };

  if (config.kernType === 'split') {
    const rawInstructie = asRecord(rawKern.instructiekern);
    merged.kern.instructiekern = {
      ...base.kern.instructiekern,
      ...rawInstructie,
      arrangementen: Array.isArray(rawInstructie.arrangementen)
        ? rawInstructie.arrangementen.map(normalizeArrangement)
        : (base.kern.instructiekern.arrangementen || []).map(normalizeArrangement),
      didactiek: normalizeDidactiek(rawInstructie.didactiek),
    };
    merged.kern.belevingskernen = Array.isArray(rawKern.belevingskernen)
      ? rawKern.belevingskernen.map(normalizeBelevingskern)
      : (base.kern.belevingskernen || []).map(normalizeBelevingskern);
  } else {
    merged.kern.arrangementen = Array.isArray(rawKern.arrangementen)
      ? rawKern.arrangementen.map(normalizeArrangement)
      : (base.kern.arrangementen || []).map(normalizeArrangement);
    merged.kern.didactiek = normalizeDidactiek(rawKern.didactiek);
  }

  if (config.hasVerantwoording) {
    const rawVerantwoording = asRecord(input.verantwoording);
    merged.verantwoording = {
      ...(base.verantwoording || {}),
      ...rawVerantwoording,
      doelen: textValue(rawVerantwoording.doelen),
      verschijningsvorm: textValue(rawVerantwoording.verschijningsvorm),
      handelen: textValue(rawVerantwoording.handelen),
      opbouw: textValue(rawVerantwoording.opbouw),
    };
  }

  return merged;
};

// ---------------------------------------------------------------------------
// Arrangement management — works with both simple and split kern types
// ---------------------------------------------------------------------------

const getArrangementenArray = (kern) => {
  if (kern.arrangementen) return kern.arrangementen; // Simple (N1)
  if (kern.instructiekern?.arrangementen) return kern.instructiekern.arrangementen; // Split
  return null;
};

export const addArrangement = (kern) => {
  const arr = getArrangementenArray(kern);
  if (!arr) return;
  arr.push(createArrangement(`Arrangement ${arr.length + 1}`));
};

export const removeArrangement = (kern, arrangementId) => {
  const arr = getArrangementenArray(kern);
  if (!arr || arr.length <= 1) return;

  const filtered = arr.filter((a) => a.id !== arrangementId);
  filtered.forEach((a, i) => { a.label = `Arrangement ${i + 1}`; });

  if (kern.arrangementen) {
    kern.arrangementen = filtered;
  } else if (kern.instructiekern) {
    kern.instructiekern.arrangementen = filtered;
  }
};

export const getKernArrangementen = (kern) => {
  return getArrangementenArray(kern) || [];
};

// ---------------------------------------------------------------------------
// Validation / completion helpers — format-aware
// ---------------------------------------------------------------------------

export const getLvfCompletion = (lvf) => {
  if (!lvf) return { total: 0, completed: 0, percentage: 0, sections: [] };

  const config = getFormatConfig(lvf.format);
  const sections = [];

  // Meta section (all formats) — inclusief lessonDate
  sections.push({
    id: 'meta',
    label: 'Algemene gegevens',
    fields: [
      lvf.meta.studentName,
      lvf.meta.classLabel,
      lvf.meta.lessonDate,
      lvf.meta.verschijningsvorm,
      lvf.meta.didactischeRol,
    ],
  });

  // Leerlijn section — alle niveau's bij gedifferentieerd beweegdoel
  const leerlijnFields = [
    lvf.leerlijnEnBeweegdoel.leerlijnVO || lvf.leerlijnEnBeweegdoel.leerlijnPO,
  ];
  if (config.beweegdoelDifferentiated) {
    const bd = lvf.leerlijnEnBeweegdoel.beweegdoel;
    if (bd && typeof bd === 'object') {
      leerlijnFields.push(bd.onderGemiddelde, bd.gemiddelde, bd.bovenGemiddelde);
    } else {
      leerlijnFields.push(bd);
    }
  } else {
    leerlijnFields.push(lvf.leerlijnEnBeweegdoel.beweegdoel);
  }
  if (config.hasDoeldomein) {
    leerlijnFields.push(lvf.leerlijnEnBeweegdoel.doelstellingDoeldomein);
  }
  sections.push({ id: 'leerlijn', label: 'Leerlijn en beweegdoel', fields: leerlijnFields });

  // Verantwoording section (N4 only) — alle 4 velden
  if (config.hasVerantwoording && lvf.verantwoording) {
    sections.push({
      id: 'verantwoording',
      label: 'Verantwoording keuzes',
      fields: [
        lvf.verantwoording.doelen,
        lvf.verantwoording.verschijningsvorm,
        lvf.verantwoording.handelen,
        lvf.verantwoording.opbouw,
      ],
    });
  }

  // Inleiding
  sections.push({
    id: 'inleiding',
    label: 'Inleiding',
    fields: [
      lvf.inleiding.activiteitMethodiek.leertaak,
      lvf.inleiding.didactiek.beweegaanwijzingen?.[0],
    ],
  });

  // Kern — ALLE arrangementen en belevingskernen tellen mee
  const kernArrangementen = getKernArrangementen(lvf.kern);
  const kernFields = kernArrangementen.map((arr) => arr?.leertaak);
  if (config.kernType === 'split' && Array.isArray(lvf.kern.belevingskernen)) {
    lvf.kern.belevingskernen.forEach((bev) => {
      kernFields.push(bev?.activiteitMethodiek?.leertaak);
    });
  }
  if (kernFields.length === 0) kernFields.push('');
  sections.push({ id: 'kern', label: 'Kern', fields: kernFields });

  // Afsluiting
  sections.push({
    id: 'afsluiting',
    label: 'Afsluiting',
    fields: [lvf.afsluiting.activiteitMethodiek.leertaak],
  });

  // Persoonlijk doel — inclusief criterium
  sections.push({
    id: 'persoonlijk',
    label: 'Persoonlijk doel',
    fields: [
      lvf.persoonlijkDoel.beroepsbekwaamheidId,
      lvf.persoonlijkDoel.criterium,
      lvf.persoonlijkDoel.beschrijving,
    ],
  });

  // Feedback & weekreflectie
  sections.push({
    id: 'feedback',
    label: 'Feedback en reflectie',
    fields: [
      lvf.feedback?.feedbackText,
      lvf.weekreflectie?.reflectiemodel,
      lvf.weekreflectie?.reflectieText,
    ],
  });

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
// Format migration — restructure LVF data when switching formats
// ---------------------------------------------------------------------------

/**
 * Migrates an existing LVF to a new format, preserving as much data as possible.
 * Handles structural differences between formats (kern type, beweegdoel, etc.)
 */
export const migrateLvfFormat = (lvf, newFormatId) => {
  const newConfig = getFormatConfig(newFormatId);
  const oldConfig = getFormatConfig(lvf.format);

  if (lvf.format === newFormatId) return lvf;

  const migrated = {
    ...lvf,
    format: newFormatId,
    formatLabel: `${newConfig.label} (jaar ${newConfig.year})`,
    updatedAt: new Date().toISOString(),
  };

  // --- OnderwijsType migration (labels verschillen per format) ---
  if (lvf.leerlijnEnBeweegdoel?.onderwijsType && newConfig.onderwijsOpties) {
    const currentType = lvf.leerlijnEnBeweegdoel.onderwijsType;
    const isPO = currentType.includes('PO') || currentType.includes('Primair');
    const newOptions = newConfig.onderwijsOpties;
    const newLabel = isPO
      ? (newOptions.find((o) => o.id === 'PO')?.label || newOptions[0]?.label)
      : (newOptions.find((o) => o.id === 'VO')?.label || newOptions[1]?.label);
    if (newLabel && newLabel !== currentType) {
      migrated.leerlijnEnBeweegdoel = {
        ...migrated.leerlijnEnBeweegdoel,
        onderwijsType: newLabel,
      };
    }
  }

  // --- Beweegdoel migration ---
  if (oldConfig.beweegdoelDifferentiated && !newConfig.beweegdoelDifferentiated) {
    // Differentiated -> single: use the "gemiddelde" goal as the single goal
    const diff = lvf.leerlijnEnBeweegdoel.beweegdoel;
    const isObj = diff !== null && typeof diff === 'object' && !Array.isArray(diff);
    migrated.leerlijnEnBeweegdoel = {
      ...lvf.leerlijnEnBeweegdoel,
      beweegdoel: isObj ? (diff.gemiddelde || '') : (diff || ''),
    };
  } else if (!oldConfig.beweegdoelDifferentiated && newConfig.beweegdoelDifferentiated) {
    // Single -> differentiated: copy single goal to all three levels
    const single = lvf.leerlijnEnBeweegdoel.beweegdoel;
    const singleStr = typeof single === 'string' ? single : '';
    migrated.leerlijnEnBeweegdoel = {
      ...lvf.leerlijnEnBeweegdoel,
      beweegdoel: {
        onderGemiddelde: singleStr,
        gemiddelde: singleStr,
        bovenGemiddelde: '',
      },
    };
  }

  // --- Kern migration ---
  if (oldConfig.kernType === 'split' && newConfig.kernType === 'simple') {
    // Split -> simple: merge instructiekern arrangementen into direct arrangementen
    // Bewaar belevingskernen als backup-veld zodat data niet verloren gaat
    const instrArr = lvf.kern.instructiekern?.arrangementen || [];
    migrated.kern = {
      organisatie: lvf.kern.organisatie,
      arrangementen: instrArr,
      didactiek: lvf.kern.instructiekern?.didactiek || createDidactiek(),
      _archivedBelevingskernen: lvf.kern.belevingskernen || [],
    };
  } else if (oldConfig.kernType === 'simple' && newConfig.kernType === 'split') {
    // Simple -> split: wrap arrangementen in instructiekern
    // Herstel gearchiveerde belevingskernen indien aanwezig
    const archived = lvf.kern._archivedBelevingskernen;
    migrated.kern = {
      organisatie: lvf.kern.organisatie,
      instructiekern: {
        arrangementen: lvf.kern.arrangementen || [createArrangement('Arrangement 1')],
        didactiek: lvf.kern.didactiek || createDidactiek(),
      },
      belevingskernen:
        Array.isArray(archived) && archived.length > 0
          ? archived
          : [createBelevingsKern('Belevingskern 1'), createBelevingsKern('Belevingskern 2')],
    };
    delete migrated.kern._archivedBelevingskernen;
  }

  // --- Verantwoording migration ---
  if (newConfig.hasVerantwoording && !lvf.verantwoording) {
    migrated.verantwoording = createVerantwoording();
  }

  // --- Persoonlijk doel: reset SVS selection if switching SVS sets ---
  if (oldConfig.svsCriteria !== newConfig.svsCriteria) {
    migrated.persoonlijkDoel = {
      beroepsbekwaamheidId: newConfig.persoonlijkDoelPrefilled || '',
      criterium: '',
      beschrijving: lvf.persoonlijkDoel.beschrijving || '',
    };
  }

  return migrated;
};

// ---------------------------------------------------------------------------
// Phase placements helpers
// ---------------------------------------------------------------------------

export const getSectionPlacements = (lesson, sectionKey) => {
  if (!lesson?.lvf) return [];

  switch (sectionKey) {
    case 'inleiding':
      return lesson.lvf.inleiding?.organisatie?.placements || [];
    case 'kern':
      return lesson.lvf.kern?.organisatie?.placements || [];
    case 'afsluiting':
      return lesson.lvf.afsluiting?.organisatie?.placements || [];
    default:
      return [];
  }
};

export const setSectionPlacements = (lvf, sectionKey, placements) => {
  if (!lvf) return;
  switch (sectionKey) {
    case 'inleiding':
      if (lvf.inleiding?.organisatie) lvf.inleiding.organisatie.placements = placements;
      break;
    case 'kern':
      if (lvf.kern?.organisatie) lvf.kern.organisatie.placements = placements;
      break;
    case 'afsluiting':
      if (lvf.afsluiting?.organisatie) lvf.afsluiting.organisatie.placements = placements;
      break;
  }
};
