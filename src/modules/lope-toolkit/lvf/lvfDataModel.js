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
 * - Leerlijnen VO: de volledige HAN-lijst uit de bronafbeelding (LEERLIJNEN_VO)
 * - STROM: Spelers, Tijd, Regels, Opdracht, Organisatie, Materialen
 */

import {
  LVF_FORMATS,
  lvfFormatLookup,
  getFormatConfig,
  getSvsCriteria,
} from './lvfFormats.js';
import { normalizeCustomPlattegrond } from './customPlattegrond.js';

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
  'Lopen',
  'Springen (atletiek)',
  'Werpen',
  'Bewegen op Muziek',
  'Doelspelen',
  "Spelen met inblijven en uitmaken",
  'Terugslagspelen',
  'Balanceren',
  'Springen (turnen)',
  'Zwaaien (turnen)',
  'Stoeispelen',
  'Trefspelen (zelfverdediging)',
  'Zwemmen',
  'Golf',
  'Kanovaren',
  'Klimmen',
  'Mountainbiken',
  'Schaatsen',
  'Skaten/skeeleren',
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
  customPlattegrond: null,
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
  kennis: '',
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

const DEFAULT_LVF_FORMAT = 'hoofdfase-2-n3';

/** Resolve only real format IDs; never let an unknown ID silently change the data shape. */
export const resolveLvfFormatId = (value, fallback = DEFAULT_LVF_FORMAT) => {
  const id = textValue(value);
  if (lvfFormatLookup[id]) return id;
  if (!fallback) return null;
  return lvfFormatLookup[fallback] ? fallback : DEFAULT_LVF_FORMAT;
};

const inferLvfFormatId = (input) => {
  const known = resolveLvfFormatId(input.format, '');
  if (known) return known;
  const kern = asRecord(input.kern);
  const leerlijn = asRecord(input.leerlijnEnBeweegdoel);
  if (input.verantwoording && typeof input.verantwoording === 'object') return 'hoofdfase-3-n4';
  if (Array.isArray(kern.arrangementen) && !Array.isArray(kern.instructiekern?.arrangementen)) {
    return 'propedeuse-n1';
  }
  if (typeof leerlijn.beweegdoel === 'string') return 'propedeuse-n1';
  return DEFAULT_LVF_FORMAT;
};

/** Return the selected PO/VO option without relying on a label substring. */
export const getOnderwijsTypeOption = (config, value) => {
  const current = textValue(value);
  const options = config?.onderwijsOpties || [];
  const exact = options.find((option) => option.id === current || option.label === current);
  if (exact) return exact;
  if (!current) return null;
  const wantsPO = /PO|primair/i.test(current);
  return options.find((option) => option.id === (wantsPO ? 'PO' : 'VO')) || null;
};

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
    customPlattegrond: normalizeCustomPlattegrond(input.customPlattegrond),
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
  if (!current) return '';
  const match = getOnderwijsTypeOption(config, current);
  return match?.label || options[0]?.label || current;
};

/**
 * Deep-merge geladen LVF-data met de defaults van het format.
 * Zorgt dat alle geneste velden bestaan, ook bij legacy/partial data.
 */
export const normalizeLvf = (raw) => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return createLvf();
  const input = asRecord(raw);
  const formatId = inferLvfFormatId(input);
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
    format: config.id,
    formatLabel: `${config.label} (jaar ${config.year})`,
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

  const rawInstructie = asRecord(rawKern.instructiekern);
  const archivedInstructie = asRecord(rawKern._archivedInstructiekern);
  const rawSimpleArrangements = Array.isArray(rawKern.arrangementen) ? rawKern.arrangementen : null;
  const rawSplitArrangements = Array.isArray(rawInstructie.arrangementen) ? rawInstructie.arrangementen : null;
  const archivedArrangements = Array.isArray(archivedInstructie.arrangementen)
    ? archivedInstructie.arrangementen
    : null;
  const currentBelevingskernen = Array.isArray(rawKern.belevingskernen)
    ? rawKern.belevingskernen
    : null;
  const archivedBelevingskernen = Array.isArray(rawKern._archivedBelevingskernen)
    ? rawKern._archivedBelevingskernen
    : null;

  if (config.kernType === 'split') {
    // Accept both the current split shape and legacy/simple kern data. The
    // canonical split fields are the only fields used by the UI and exports.
    const useSimpleAsInstruction = !rawSplitArrangements && Boolean(rawSimpleArrangements);
    const instructionSource = useSimpleAsInstruction
      ? {
          ...rawInstructie,
          arrangementen: rawSimpleArrangements,
          didactiek: rawKern.didactiek || rawInstructie.didactiek,
        }
      : rawInstructie;
    const arrangements = rawSplitArrangements
      || rawSimpleArrangements
      || archivedArrangements
      || base.kern.instructiekern.arrangementen
      || [];
    const didactiek = useSimpleAsInstruction
      ? (rawKern.didactiek || rawInstructie.didactiek)
      : (rawInstructie.didactiek || rawKern.didactiek || archivedInstructie.didactiek);
    merged.kern.instructiekern = {
      ...base.kern.instructiekern,
      ...instructionSource,
      arrangementen: arrangements.map(normalizeArrangement),
      didactiek: normalizeDidactiek(didactiek),
    };
    merged.kern.belevingskernen = (currentBelevingskernen
      || archivedBelevingskernen
      || base.kern.belevingskernen
      || []).map(normalizeBelevingskern);
    delete merged.kern.arrangementen;
    delete merged.kern.didactiek;
  } else {
    // Keep simple data canonical, while archiving split-only data instead of
    // throwing it away during a format conversion or a legacy load.
    const arrangements = rawSimpleArrangements
      || rawSplitArrangements
      || archivedArrangements
      || base.kern.arrangementen
      || [];
    const didactiek = rawKern.didactiek
      || rawInstructie.didactiek
      || archivedInstructie.didactiek;
    merged.kern.arrangementen = arrangements.map(normalizeArrangement);
    merged.kern.didactiek = normalizeDidactiek(didactiek);
    if (rawKern.instructiekern) {
      merged.kern._archivedInstructiekern = {
        ...rawInstructie,
        arrangementen: (rawSplitArrangements || []).map(normalizeArrangement),
        didactiek: normalizeDidactiek(rawInstructie.didactiek),
      };
    }
    if (currentBelevingskernen || archivedBelevingskernen) {
      merged.kern._archivedBelevingskernen = (currentBelevingskernen
        || archivedBelevingskernen
        || []).map(normalizeBelevingskern);
    }
    delete merged.kern.instructiekern;
    delete merged.kern.belevingskernen;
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
  if (!kern || typeof kern !== 'object') return null;
  // Prefer the canonical split instruction when legacy data contains both
  // shapes; otherwise a stale top-level array could hide the instruction.
  if (Array.isArray(kern.instructiekern?.arrangementen)) {
    return kern.instructiekern.arrangementen;
  }
  if (Array.isArray(kern.arrangementen)) return kern.arrangementen;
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

  if (Array.isArray(kern.instructiekern?.arrangementen)) {
    kern.instructiekern.arrangementen = filtered;
  } else if (Array.isArray(kern.arrangementen)) {
    kern.arrangementen = filtered;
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

  // Normal, already-loaded lessons do not need a deep merge on every render.
  // Partial/legacy data still gets the safe normalization path.
  const hasBasicShape = Boolean(
    lvfFormatLookup[lvf.format]
    && lvf.meta
    && lvf.leerlijnEnBeweegdoel
    && lvf.inleiding?.activiteitMethodiek
    && lvf.inleiding?.didactiek
    && lvf.kern
    && lvf.afsluiting?.activiteitMethodiek
    && lvf.persoonlijkDoel
    && lvf.feedback
    && lvf.weekreflectie
  );
  let data = hasBasicShape ? lvf : normalizeLvf(lvf);
  let config = getFormatConfig(data.format);
  if (!lvfFormatLookup[data.format] || (config.hasVerantwoording && !data.verantwoording)) {
    data = normalizeLvf(data);
    config = getFormatConfig(data.format);
  }
  const sections = [];
  const activityFields = (activity) => [
    activity?.leertaak,
    activity?.aandachtspunten,
    activity?.spelregels,
  ];
  const didactiekField = (didactiek) => didactiek?.beweegaanwijzingen?.[0] || '';

  sections.push({
    id: 'meta',
    label: 'Algemene gegevens',
    fields: [
      data.meta.studentName,
      data.meta.classLabel,
      data.meta.lessonDate,
      data.meta.verschijningsvorm,
      data.meta.didactischeRol,
      data.meta.kennis || data.meta.kenmerk || data.meta.kenmerken || '',
    ],
  });

  const leerlijn = data.leerlijnEnBeweegdoel;
  const selectedOnderwijs = getOnderwijsTypeOption(config, leerlijn.onderwijsType);
  const activeLeerlijn = selectedOnderwijs?.id === 'PO'
    ? leerlijn.leerlijnPO
    : selectedOnderwijs?.id === 'VO'
      ? leerlijn.leerlijnVO
      : '';
  const leerlijnFields = [leerlijn.onderwijsType, activeLeerlijn];
  if (config.beweegdoelDifferentiated) {
    const bd = leerlijn.beweegdoel;
    if (bd && typeof bd === 'object' && !Array.isArray(bd)) {
      leerlijnFields.push(bd.onderGemiddelde, bd.gemiddelde, bd.bovenGemiddelde);
    } else {
      // A malformed legacy object must not count as a completed goal.
      leerlijnFields.push(typeof bd === 'string' ? bd : '');
    }
  } else {
    leerlijnFields.push(typeof leerlijn.beweegdoel === 'string' ? leerlijn.beweegdoel : '');
  }
  if (config.hasDoeldomein) {
    leerlijnFields.push(leerlijn.doelstellingDoeldomein);
  }
  sections.push({ id: 'leerlijn', label: 'Leerlijn en beweegdoel', fields: leerlijnFields });

  if (config.hasVerantwoording) {
    sections.push({
      id: 'verantwoording',
      label: 'Verantwoording keuzes',
      fields: [
        data.verantwoording.doelen,
        data.verantwoording.verschijningsvorm,
        data.verantwoording.handelen,
        data.verantwoording.opbouw,
      ],
    });
  }

  sections.push({
    id: 'inleiding',
    label: 'Inleiding',
    fields: [
      ...activityFields(data.inleiding.activiteitMethodiek),
      didactiekField(data.inleiding.didactiek),
    ],
  });

  const kernArrangementen = getKernArrangementen(data.kern);
  const kernFields = kernArrangementen.flatMap((arr) => activityFields(arr));
  if (config.kernType === 'split') {
    kernFields.push(didactiekField(data.kern.instructiekern?.didactiek));
    if (Array.isArray(data.kern.belevingskernen)) {
      data.kern.belevingskernen.forEach((bev) => {
        kernFields.push(...activityFields(bev?.activiteitMethodiek));
        kernFields.push(didactiekField(bev?.didactiek));
      });
    }
  } else {
    kernFields.push(didactiekField(data.kern.didactiek));
  }
  if (kernFields.length === 0) kernFields.push('');
  sections.push({ id: 'kern', label: 'Kern', fields: kernFields });

  sections.push({
    id: 'afsluiting',
    label: 'Afsluiting',
    fields: [
      ...activityFields(data.afsluiting.activiteitMethodiek),
      didactiekField(data.afsluiting.didactiek),
    ],
  });

  sections.push({
    id: 'persoonlijk',
    label: 'Persoonlijk doel',
    fields: [
      data.persoonlijkDoel.beroepsbekwaamheidId,
      data.persoonlijkDoel.criterium,
      data.persoonlijkDoel.beschrijving,
    ],
  });

  sections.push({
    id: 'feedback',
    label: 'Feedback en reflectie',
    fields: [
      data.feedback.feedbackText,
      data.weekreflectie.reflectiemodel,
      data.weekreflectie.reflectieText,
    ],
  });

  let total = 0;
  let completed = 0;
  const isFilled = (value) => (
    (typeof value === 'string' && value.trim().length > 0)
    || (typeof value === 'number' && Number.isFinite(value))
  );
  const sectionStatus = sections.map((section) => {
    const filled = section.fields.filter(isFilled).length;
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
  // Normalize first so an unknown/legacy format cannot make the migration use
  // the wrong kern shape. Invalid target IDs simply leave the source intact.
  const source = normalizeLvf(lvf);
  const targetId = resolveLvfFormatId(newFormatId, source.format);
  if (source.format === targetId) return source;

  const oldConfig = getFormatConfig(source.format);
  const newConfig = getFormatConfig(targetId);
  const sourceLeerlijn = source.leerlijnEnBeweegdoel;
  const migrated = {
    ...source,
    format: newConfig.id,
    formatLabel: `${newConfig.label} (jaar ${newConfig.year})`,
    leerlijnEnBeweegdoel: { ...sourceLeerlijn },
    kern: { ...source.kern, organisatie: source.kern.organisatie },
    persoonlijkDoel: { ...source.persoonlijkDoel },
    updatedAt: new Date().toISOString(),
  };

  // Beweegdoel first; the onderwijsType is assigned afterwards so no later
  // spread can accidentally restore the old format's label.
  if (oldConfig.beweegdoelDifferentiated && !newConfig.beweegdoelDifferentiated) {
    const diff = sourceLeerlijn.beweegdoel;
    const isObject = diff && typeof diff === 'object' && !Array.isArray(diff);
    migrated.leerlijnEnBeweegdoel.beweegdoel = isObject
      ? textValue(diff.gemiddelde)
      : textValue(diff);
  } else if (!oldConfig.beweegdoelDifferentiated && newConfig.beweegdoelDifferentiated) {
    const single = typeof sourceLeerlijn.beweegdoel === 'string'
      ? sourceLeerlijn.beweegdoel
      : '';
    migrated.leerlijnEnBeweegdoel.beweegdoel = {
      onderGemiddelde: single,
      gemiddelde: single,
      bovenGemiddelde: '',
    };
  } else if (newConfig.beweegdoelDifferentiated) {
    migrated.leerlijnEnBeweegdoel.beweegdoel = {
      ...(sourceLeerlijn.beweegdoel || {}),
    };
  } else {
    migrated.leerlijnEnBeweegdoel.beweegdoel = typeof sourceLeerlijn.beweegdoel === 'string'
      ? sourceLeerlijn.beweegdoel
      : '';
  }

  const oldOnderwijs = getOnderwijsTypeOption(oldConfig, sourceLeerlijn.onderwijsType);
  const oldType = textValue(sourceLeerlijn.onderwijsType);
  const isPO = oldOnderwijs?.id === 'PO'
    || (!oldOnderwijs && /PO|primair/i.test(oldType));
  const hasOnderwijsChoice = Boolean(oldType || oldOnderwijs);
  const targetOnderwijs = hasOnderwijsChoice
    ? ((newConfig.onderwijsOpties || []).find(
        (option) => option.id === (isPO ? 'PO' : 'VO'),
      ) || newConfig.onderwijsOpties?.[0])
    : null;
  migrated.leerlijnEnBeweegdoel.onderwijsType = targetOnderwijs?.label || '';

  // Kern migration with explicit archives for data that does not fit the new
  // shape. Normalization at the end applies the same canonical shape again.
  if (newConfig.kernType === 'simple') {
    if (oldConfig.kernType === 'split') {
      const instruction = source.kern.instructiekern || {};
      const instructionArrangements = instruction.arrangementen || source.kern.arrangementen || [];
      const archivedBelevingskernen = source.kern.belevingskernen
        || source.kern._archivedBelevingskernen
        || [];
      migrated.kern = {
        ...source.kern,
        arrangementen: instructionArrangements.map(normalizeArrangement),
        didactiek: normalizeDidactiek(instruction.didactiek || source.kern.didactiek),
        _archivedInstructiekern: {
          ...instruction,
          arrangementen: instructionArrangements.map(normalizeArrangement),
          didactiek: normalizeDidactiek(instruction.didactiek || source.kern.didactiek),
        },
        _archivedBelevingskernen: archivedBelevingskernen.map(normalizeBelevingskern),
      };
      delete migrated.kern.instructiekern;
      delete migrated.kern.belevingskernen;
    } else {
      migrated.kern = {
        ...source.kern,
        arrangementen: (source.kern.arrangementen || []).map(normalizeArrangement),
        didactiek: normalizeDidactiek(source.kern.didactiek),
      };
    }
  } else if (oldConfig.kernType === 'simple') {
    const archivedBelevingskernen = source.kern._archivedBelevingskernen;
    migrated.kern = {
      ...source.kern,
      instructiekern: {
        ...(source.kern._archivedInstructiekern || {}),
        arrangementen: (source.kern.arrangementen || []).map(normalizeArrangement),
        didactiek: normalizeDidactiek(
          source.kern.didactiek || source.kern._archivedInstructiekern?.didactiek,
        ),
      },
      belevingskernen: (Array.isArray(archivedBelevingskernen) && archivedBelevingskernen.length > 0
        ? archivedBelevingskernen
        : [createBelevingsKern('Belevingskern 1'), createBelevingsKern('Belevingskern 2')])
        .map(normalizeBelevingskern),
    };
    delete migrated.kern.arrangementen;
    delete migrated.kern.didactiek;
  } else {
    migrated.kern = {
      ...source.kern,
      instructiekern: {
        ...(source.kern.instructiekern || {}),
        arrangementen: (source.kern.instructiekern?.arrangementen || []).map(normalizeArrangement),
        didactiek: normalizeDidactiek(source.kern.instructiekern?.didactiek),
      },
      belevingskernen: (source.kern.belevingskernen || []).map(normalizeBelevingskern),
    };
    delete migrated.kern.arrangementen;
    delete migrated.kern.didactiek;
  }

  if (newConfig.hasVerantwoording) {
    migrated.verantwoording = {
      ...createVerantwoording(),
      ...(source.verantwoording || {}),
    };
  } else if (source.verantwoording) {
    migrated._archivedVerantwoording = source.verantwoording;
    delete migrated.verantwoording;
  }

  // Keep a compatible SVS selection. If the old criterion does not exist in
  // the new set, archive the complete old choice and ask the user to choose a
  // new criterion instead of silently erasing it.
  const oldPersonal = source.persoonlijkDoel || {};
  const oldCompetency = oldConfig.svsCriteria.find(
    (item) => item.id === oldPersonal.beroepsbekwaamheidId,
  );
  const newCompetency = newConfig.svsCriteria.find(
    (item) => item.id === oldPersonal.beroepsbekwaamheidId,
  ) || newConfig.svsCriteria.find((item) => item.naam === oldCompetency?.naam);
  const nextPersonal = {
    ...oldPersonal,
    beschrijving: textValue(oldPersonal.beschrijving),
  };
  let archivedPersonal = null;
  if (oldPersonal.beroepsbekwaamheidId) {
    if (newCompetency) {
      nextPersonal.beroepsbekwaamheidId = newCompetency.id;
      if (oldPersonal.criterium && newCompetency.criteria.includes(oldPersonal.criterium)) {
        nextPersonal.criterium = oldPersonal.criterium;
      } else {
        nextPersonal.criterium = '';
        if (oldPersonal.criterium) archivedPersonal = { ...oldPersonal };
      }
    } else {
      archivedPersonal = { ...oldPersonal };
      nextPersonal.beroepsbekwaamheidId = newConfig.persoonlijkDoelPrefilled || '';
      nextPersonal.criterium = '';
    }
  } else {
    nextPersonal.beroepsbekwaamheidId = textValue(oldPersonal.beroepsbekwaamheidId);
    nextPersonal.criterium = textValue(oldPersonal.criterium);
  }
  if (archivedPersonal) nextPersonal._archivedPersoonlijkDoel = archivedPersonal;
  migrated.persoonlijkDoel = nextPersonal;

  return normalizeLvf(migrated);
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
