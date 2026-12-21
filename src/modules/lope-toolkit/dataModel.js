import { getVenueDimensions, migrateLegacyPlacement } from './calculations.js';
import { inventoryLookup } from './inventory.js';
import { venueLookup, getDefaultActiveLineModes, courtVariantLookup, fitsInHall, normalizeFloorColor } from './plattegrond/venueLines.js';
import { createLvf, normalizeLvf, getFormatConfig } from './lvf/lvfDataModel.js';

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

export const createLesson = (overrides = {}) => {
  const formatId = overrides.lvfFormat || 'hoofdfase-2-n3';
  const lesson = {
    id: `lesson_${generateId()}`,
    title: 'Nieuwe les',
    date: new Date().toISOString().slice(0, 10),
    classLabel: '2 vwo',
    activity: 'basketbal',
    notes: '',
    venueTemplateId: 'gymzaal-standard',
    venueDimensions: null,
    activeLineModes: null, // null = use venue defaults
    floorColor: null, // null = use the venue background
    layoutPlacements: [],
    lvf: createLvf(formatId),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
    // Remove the helper field before storing
    lvfFormat: undefined,
  };
  lesson.floorColor = normalizeFloorColor(lesson.floorColor);
  // An explicit undefined id (for example when duplicating) must never replace
  // the generated id; lookups and React keys depend on a stable unique value.
  if (!lesson.id) lesson.id = `lesson_${generateId()}`;
  return lesson;
};

export const createEmptyData = () => ({
  version: 5,
  lessons: [],
  lastUpdated: new Date().toISOString()
});

const normalizePlacements = (placements, venueDimensions) => {
  return (Array.isArray(placements) ? placements : []).map((placement) => {
    const item = inventoryLookup[placement.inventoryItemId];
    return migrateLegacyPlacement(placement, item, venueDimensions);
  });
};

const normalizeLesson = (lesson) => {
  const venue = venueLookup[lesson.venueTemplateId] || venueLookup['gymzaal-standard'];
  const venueDimensions = getVenueDimensions(lesson, venue);
  // Normaliseer LVF met deep defaults zodat alle geneste velden bestaan
  const lvf = lesson.lvf ? normalizeLvf(lesson.lvf) : createLvf(lesson.lvf?.format || 'hoofdfase-2-n3');

  // Migrate old single lineMode to activeLineModes array
  let activeLineModes = lesson.activeLineModes;
  if (!activeLineModes && lesson.lineMode) {
    // Old format: single string. Convert to array of new variant ids.
    const modeMap = {
      blanco: [],
      all: getDefaultActiveLineModes(venue, venueDimensions),
      basketball: ['basketball_school'],
      volleyball: ['volleyball'],
      badminton: ['badminton'],
      handball: ['handball_small'],
    };
    activeLineModes = modeMap[lesson.lineMode] || getDefaultActiveLineModes(venue, venueDimensions);
  }
  if (!activeLineModes) {
    activeLineModes = getDefaultActiveLineModes(venue, venueDimensions);
  }

  // Filter uit actieve modi die niet (meer) passen in de zaal
  if (venue.kind !== 'outdoor') {
    const hall = { width: venueDimensions.width, height: venueDimensions.height };
    activeLineModes = activeLineModes.filter((id) => {
      const v = courtVariantLookup[id];
      return !v || fitsInHall(v, hall);
    });
  }

  // Normalize phase placements
  ['inleiding', 'kern', 'afsluiting'].forEach((phase) => {
    if (lvf[phase]?.organisatie?.placements) {
      lvf[phase].organisatie.placements = normalizePlacements(
        lvf[phase].organisatie.placements,
        venueDimensions
      );
    }
  });

  return createLesson({
    ...lesson,
    lvf,
    activeLineModes,
    lineMode: undefined, // remove old field
    layoutPlacements: normalizePlacements(lesson.layoutPlacements, venueDimensions)
  });
};

export const ensureDataShape = (raw) => {
  if (!raw || typeof raw !== 'object') return createEmptyData();

  return {
    version: 5,
    lessons: Array.isArray(raw.lessons)
      ? raw.lessons.map(normalizeLesson)
      : [],
    lastUpdated: raw.lastUpdated || new Date().toISOString()
  };
};

export const createSampleData = () => {
  const sampleLvf = createLvf();
  const voOnderwijs = getFormatConfig(sampleLvf.format).onderwijsOpties
    .find((option) => option.id === 'VO');
  if (voOnderwijs) sampleLvf.leerlijnEnBeweegdoel.onderwijsType = voOnderwijs.label;
  sampleLvf.meta.studentName = 'Voorbeeld Student';
  sampleLvf.meta.classLabel = '2 vwo';
  sampleLvf.meta.verschijningsvorm = 'Spel';
  sampleLvf.meta.didactischeRol = 'Coach';
  sampleLvf.leerlijnEnBeweegdoel.leerlijnVO = 'Doelspelen';
  sampleLvf.leerlijnEnBeweegdoel.doelstellingDoeldomein = 'Bewegen verbeteren';
  sampleLvf.leerlijnEnBeweegdoel.beweegdoel = {
    onderGemiddelde: 'Leerlingen kunnen vanuit stilstand een setshot uitvoeren van korte afstand.',
    gemiddelde: 'Leerlingen kunnen na het aannemen van de bal een setshot uitvoeren vanaf middellange afstand.',
    bovenGemiddelde: 'Leerlingen kunnen onder tijdsdruk een setshot uitvoeren na een keuze voor positie.',
  };
  sampleLvf.inleiding.activiteitMethodiek.leertaak = 'Warming-up: dribbelen en passen in tweetallen over de achterlijn.';
  sampleLvf.inleiding.didactiek.beweegaanwijzingen[0] = 'Houd de bal laag bij het dribbelen.';
  sampleLvf.kern.instructiekern.arrangementen[0].leertaak = 'Setshot vanuit standbeen, focus op armstrekking.';
  sampleLvf.kern.instructiekern.arrangementen[1].leertaak = 'Setshot na aannemen van de bal in beweging.';
  sampleLvf.afsluiting.activiteitMethodiek.leertaak = 'Korte spelvorm 3-tegen-3 op twee baskets.';
  sampleLvf.persoonlijkDoel.beroepsbekwaamheidId = 'instructie';
  sampleLvf.persoonlijkDoel.criterium = 'Stemt instructie en aanwijzingen af op het niveau van de doelgroep';
  sampleLvf.persoonlijkDoel.beschrijving = 'Ik wil deze week concreter differentiëren in mijn instructies.';

  // Sample placements for the general planner (24×14m gymzaal)
  const plannerPlacements = [
    {
      id: `placement_${generateId()}`,
      inventoryItemId: 'basketbal',
      xM: 7.0, yM: 4.5, widthM: 0.5, heightM: 0.5,
      rotation: 0, quantity: 6, renderMode: 'icon', zIndex: 1
    },
    {
      id: `placement_${generateId()}`,
      inventoryItemId: 'pilon',
      xM: 11.0, yM: 3.0, widthM: 0.5, heightM: 0.5,
      rotation: 0, quantity: 8, renderMode: 'icon', zIndex: 2
    },
    {
      id: `placement_${generateId()}`,
      inventoryItemId: 'bank',
      xM: 2, yM: 2, widthM: 3.6, heightM: 0.26,
      rotation: 0, quantity: 2, renderMode: 'footprint', zIndex: 3
    }
  ];

  // Copy planner placements to each phase as starting point
  // Standard gymzaal is now 24×14m
  sampleLvf.inleiding.organisatie.placements = plannerPlacements.map((p) => ({ ...p, id: `placement_${generateId()}` }));
  sampleLvf.kern.organisatie.placements = plannerPlacements.map((p) => ({ ...p, id: `placement_${generateId()}` }));
  sampleLvf.afsluiting.organisatie.placements = plannerPlacements.slice(0, 2).map((p) => ({ ...p, id: `placement_${generateId()}` }));

  return {
    version: 5,
    lessons: [
      createLesson({
        title: 'Setshot basketbal',
        classLabel: '2 vwo',
        activity: 'basketbal',
        notes: 'Stationen in twee helften van de zaal. Eerst ritme, daarna schotkeuze.',
        lvf: sampleLvf,
        layoutPlacements: plannerPlacements
      })
    ],
    lastUpdated: new Date().toISOString()
  };
};
