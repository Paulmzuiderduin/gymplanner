import { getVenueDimensions, migrateLegacyPlacement } from './calculations';
import { inventoryLookup } from './inventory';
import { venueLookup } from './plattegrond/venueLines';
import { createLvf } from './lvf/lvfDataModel';

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

export const createGoalInput = (overrides = {}) => ({
  schoolType: 'voortgezet onderwijs',
  classLabel: '2 vwo',
  activity: 'basketbal',
  prompt: '',
  rolesText: '',
  seriesContext: '',
  ...overrides
});

export const createGoalOutput = (overrides = {}) => ({
  baseGoal: '',
  underAverage: '',
  average: '',
  aboveAverage: '',
  roleVariants: [],
  domain: '',
  ...overrides
});

export const createLesson = (overrides = {}) => ({
  id: `lesson_${generateId()}`,
  title: 'Nieuwe les',
  date: new Date().toISOString().slice(0, 10),
  schoolType: 'voortgezet onderwijs',
  classLabel: '2 vwo',
  activity: 'basketbal',
  notes: '',
  venueTemplateId: 'gymzaal-standard',
  venueDimensions: null,
  selectedInventoryIds: [],
  layoutPlacements: [],
  goalInput: createGoalInput(),
  goalOutput: createGoalOutput(),
  lvf: createLvf(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides
});

export const createEmptyData = () => ({
  version: 4,
  lessons: [],
  lastUpdated: new Date().toISOString()
});

const normalizePlacements = (lesson) => {
  const venue = venueLookup[lesson.venueTemplateId] || venueLookup['gymzaal-standard'];
  const venueDimensions = getVenueDimensions(lesson, venue);

  return (Array.isArray(lesson.layoutPlacements) ? lesson.layoutPlacements : []).map((placement) => {
    const item = inventoryLookup[placement.inventoryItemId];
    return migrateLegacyPlacement(placement, item, venueDimensions);
  });
};

export const ensureDataShape = (raw) => {
  if (!raw || typeof raw !== 'object') return createEmptyData();

  return {
    version: 4,
    lessons: Array.isArray(raw.lessons)
      ? raw.lessons.map((lesson) =>
          createLesson({
            ...lesson,
            goalInput: createGoalInput(lesson.goalInput),
            goalOutput: createGoalOutput(lesson.goalOutput),
            lvf: lesson.lvf ? { ...createLvf(), ...lesson.lvf } : createLvf(),
            selectedInventoryIds: Array.isArray(lesson.selectedInventoryIds) ? lesson.selectedInventoryIds : [],
            layoutPlacements: normalizePlacements(lesson)
          })
        )
      : [],
    lastUpdated: raw.lastUpdated || new Date().toISOString()
  };
};

export const createSampleData = () => {
  const sampleLvf = createLvf();
  sampleLvf.meta.studentName = 'Voorbeeld Student';
  sampleLvf.meta.classLabel = '2 vwo';
  sampleLvf.meta.verschijningsvorm = 'Spel';
  sampleLvf.meta.didactischeRol = 'Coach';
  sampleLvf.leerlijnEnBeweegdoel.leerlijnVO = 'Doelspellen';
  sampleLvf.leerlijnEnBeweegdoel.doelstellingDoeldomein = 'Doelspellen';
  sampleLvf.leerlijnEnBeweegdoel.beweegdoel = {
    onderGemiddelde: 'Leerlingen kunnen vanuit stilstand een setshot uitvoeren van korte afstand.',
    gemiddelde: 'Leerlingen kunnen na het aannemen van de bal een setshot uitvoeren vanaf middellange afstand.',
    bovenGemiddelde: 'Leerlingen kunnen onder tijdsdruk een setshot uitvoeren na een keuze voor positie.',
  };
  sampleLvf.inleiding.activiteitMethodiek.leertaak = 'Warming-up: dribbelen en passen in tweetallen over de achterlijn.';
  sampleLvf.inleiding.didactiek.beweegaanwijzingen[0] = 'Houd de bal laag bij het dribbelen.';
  sampleLvf.kern.instructiekern.arrangementen[0].leertaak = 'Setshot vanuit standbeen, fokus op armstrekking.';
  sampleLvf.kern.instructiekern.arrangementen[1].leertaak = 'Setshot na aannemen van de bal in beweging.';
  sampleLvf.afsluiting.activiteitMethodiek.leertaak = 'Korte spelvorm 3-tegen-3 op twee baskets.';

  return {
    version: 4,
    lessons: [
      createLesson({
        title: 'Setshot basketbal',
        classLabel: '2 vwo',
        activity: 'basketbal',
        selectedInventoryIds: ['basketbal', 'pilon', 'markeerschijf'],
        notes: 'Stationen in twee helften van de zaal. Eerst ritme, daarna schotkeuze.',
        goalInput: createGoalInput({
          classLabel: '2 vwo',
          activity: 'basketbal',
          prompt: 'Ik geef 2 vwo basketbal. Aan het einde van de les wil ik dat leerlingen de setshot kunnen uitvoeren.'
        }),
        goalOutput: createGoalOutput({
          baseGoal:
            'Leerlingen kunnen in een oefensituatie een setshot uitvoeren vanuit een stabiele basis, waarbij balbaan en armstrekking zichtbaar bijdragen aan richting naar de basket.',
          underAverage:
            'Onder gemiddeld: leerlingen kunnen vanuit stilstand een setshot uitvoeren van korte afstand.',
          average:
            'Gemiddeld: leerlingen kunnen na het aannemen van de bal een setshot uitvoeren vanaf middellange afstand.',
          aboveAverage:
            'Boven gemiddeld: leerlingen kunnen onder tijdsdruk een setshot uitvoeren na een keuze voor positie.',
          domain: 'doelspellen'
        }),
        lvf: sampleLvf,
        layoutPlacements: [
          {
            id: `placement_${generateId()}`,
            inventoryItemId: 'basketbal',
            xM: 8.4,
            yM: 5.3,
            widthM: 0.5,
            heightM: 0.5,
            rotation: 0,
            quantity: 6,
            renderMode: 'icon',
            zIndex: 1
          },
          {
            id: `placement_${generateId()}`,
            inventoryItemId: 'pilon',
            xM: 13.2,
            yM: 3.8,
            widthM: 0.5,
            heightM: 0.5,
            rotation: 0,
            quantity: 8,
            renderMode: 'icon',
            zIndex: 2
          },
          {
            id: `placement_${generateId()}`,
            inventoryItemId: 'bank',
            xM: 2,
            yM: 2,
            widthM: 3.6,
            heightM: 0.26,
            rotation: 0,
            quantity: 2,
            renderMode: 'footprint',
            zIndex: 3
          }
        ]
      })
    ],
    lastUpdated: new Date().toISOString()
  };
};
