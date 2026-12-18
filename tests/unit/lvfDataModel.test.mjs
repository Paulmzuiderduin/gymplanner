import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createLvf,
  createDidactiek,
  createStromDifferentiation,
  getLvfCompletion,
  getSectionPlacements,
  setSectionPlacements,
  addArrangement,
  removeArrangement,
  VERSCHIJNINGSVORMEN,
  DIDACTISCHE_ROLLEN,
  DOELDOMEINEN,
  STROM_LETTERS,
  SVS_HOOFDFASE_2,
  LVF_FORMATS,
  lvfFormatLookup,
  getAvailableFormats,
} from '../../src/modules/lope-toolkit/lvf/lvfDataModel.js';

describe('LVF data model', () => {
  it('creates a complete LVF structure with all sections', () => {
    const lvf = createLvf();

    assert.equal(lvf.format, 'hoofdfase-2-n3');
    assert.ok(lvf.meta);
    assert.ok(lvf.leerlijnEnBeweegdoel);
    assert.ok(lvf.inleiding);
    assert.ok(lvf.kern);
    assert.ok(lvf.afsluiting);
    assert.ok(lvf.persoonlijkDoel);
    assert.ok(lvf.feedback);
    assert.ok(lvf.weekreflectie);
    assert.ok(lvf.bronnenlijst);
  });

  it('creates meta without kenmerken (removed per user feedback)', () => {
    const lvf = createLvf();
    assert.equal(lvf.meta.studentName, '');
    assert.equal(lvf.meta.classLabel, '');
    assert.equal(lvf.meta.verschijningsvorm, '');
    assert.equal(lvf.meta.didactischeRol, '');
    assert.ok(lvf.meta.lessonDate);
    assert.equal(lvf.meta.kenmerken, undefined, 'kenmerken should not exist');
  });

  it('creates kern with 3 default arrangementen and 2 belevingskernen', () => {
    const lvf = createLvf();
    assert.equal(lvf.kern.instructiekern.arrangementen.length, 3);
    assert.equal(lvf.kern.belevingskernen.length, 2);
    assert.equal(lvf.kern.instructiekern.arrangementen[0].label, 'Arrangement 1');
  });

  it('creates didactiek with 5 beweegaanwijzingen and STROM differentiation', () => {
    const didactiek = createDidactiek();
    assert.equal(didactiek.beweegaanwijzingen.length, 5);
    assert.ok(didactiek.makkelijker);
    assert.ok(didactiek.moeilijker);
  });

  it('has correct STROM letters: Spelers, Tijd, Regels, Opdracht, Organisatie, Materialen', () => {
    assert.equal(STROM_LETTERS.length, 6);
    const labels = STROM_LETTERS.map((s) => s.label);
    assert.deepEqual(labels, ['Spelers', 'Tijd', 'Regels', 'Opdracht', 'Organisatie', 'Materialen']);
    const letters = STROM_LETTERS.map((s) => s.letter);
    assert.deepEqual(letters, ['S', 'T', 'R', 'O', 'O', 'M']);
  });

  it('has correct HAN ALO didactische rollen', () => {
    assert.deepEqual(DIDACTISCHE_ROLLEN, [
      'Animator',
      'Instructeur',
      'Coach',
      'Scheidsrechter',
      'Organisator',
      'Docent',
    ]);
  });

  it('has correct HAN ALO verschijningsvormen', () => {
    assert.deepEqual(VERSCHIJNINGSVORMEN, [
      'Wedstrijd',
      'Show',
      'Spel',
      'Avontuur',
      'Gezondheid',
      'Recreatie',
    ]);
  });

  it('has correct doeldomeinen', () => {
    assert.ok(DOELDOMEINEN.includes('Doelspellen'));
    assert.ok(DOELDOMEINEN.includes('Netspelen'));
    assert.ok(DOELDOMEINEN.includes('Tikspelen'));
    assert.ok(DOELDOMEINEN.includes('Slagspelen'));
    assert.ok(DOELDOMEINEN.includes('Atletiek'));
    assert.ok(DOELDOMEINEN.includes('Turnen'));
    assert.ok(DOELDOMEINEN.includes('Bewegen op muziek'));
    assert.ok(DOELDOMEINEN.includes('Zelfverdediging'));
  });

  it('has 9 SVS Hoofdfase-2 beroepsbekwaamheden with criteria', () => {
    assert.equal(SVS_HOOFDFASE_2.length, 9);
    SVS_HOOFDFASE_2.forEach((b) => {
      assert.ok(b.id, 'each competency has an id');
      assert.ok(b.naam, 'each competency has a naam');
      assert.ok(b.dimensie, 'each competency has a dimensie');
      assert.ok(Array.isArray(b.criteria), 'each competency has criteria array');
      assert.ok(b.criteria.length > 0, 'each competency has at least one criterion');
    });
  });

  it('SVS competencies include expected domains', () => {
    const names = SVS_HOOFDFASE_2.map((b) => b.naam);
    assert.ok(names.some((n) => n.includes('Professionele houding')));
    assert.ok(names.some((n) => n.includes('Omgang met leerlingen')));
    assert.ok(names.some((n) => n.includes('Organiseren')));
    assert.ok(names.some((n) => n.includes('Instructie')));
    assert.ok(names.some((n) => n.includes('Analyseren')));
    assert.ok(names.some((n) => n.includes('Activeren')));
    assert.ok(names.some((n) => n.includes('Aanpassingen')));
    assert.ok(names.some((n) => n.includes('Verantwoording')));
    assert.ok(names.some((n) => n.includes('Samenwerken')));
  });

  it('calculates completion percentage correctly', () => {
    const lvf = createLvf();

    const empty = getLvfCompletion(lvf);
    assert.equal(empty.percentage, 0);
    assert.equal(empty.completed, 0);

    lvf.meta.studentName = 'Jan Jansen';
    lvf.meta.classLabel = '2 vwo';
    lvf.meta.verschijningsvorm = 'Spel';
    lvf.meta.didactischeRol = 'Coach';

    const partial = getLvfCompletion(lvf);
    assert.ok(partial.completed > 0);
    assert.ok(partial.percentage > 0);
    assert.ok(partial.percentage < 100);
  });

  it('marks meta section as complete when all fields are filled', () => {
    const lvf = createLvf();
    lvf.meta.studentName = 'Jan';
    lvf.meta.classLabel = '2 vwo';
    lvf.meta.verschijningsvorm = 'Spel';
    lvf.meta.didactischeRol = 'Coach';

    const completion = getLvfCompletion(lvf);
    const metaSection = completion.sections.find((s) => s.id === 'meta');
    assert.ok(metaSection.complete);
  });

  // --- Phase-specific placements ---

  it('each phase has its own independent placements array', () => {
    const lvf = createLvf();
    assert.deepEqual(lvf.inleiding.organisatie.placements, []);
    assert.deepEqual(lvf.kern.organisatie.placements, []);
    assert.deepEqual(lvf.afsluiting.organisatie.placements, []);
  });

  it('setSectionPlacements updates the correct phase', () => {
    const lvf = createLvf();
    const placements = [
      { id: 'p1', inventoryItemId: 'bank', xM: 1, yM: 1, widthM: 3.6, heightM: 0.26 },
    ];

    setSectionPlacements(lvf, 'inleiding', placements);
    assert.equal(lvf.inleiding.organisatie.placements.length, 1);
    assert.equal(lvf.kern.organisatie.placements.length, 0);
    assert.equal(lvf.afsluiting.organisatie.placements.length, 0);
  });

  it('getSectionPlacements returns the correct phase placements', () => {
    const lvf = createLvf();
    const lesson = { lvf };

    setSectionPlacements(lvf, 'kern', [
      { id: 'p1', inventoryItemId: 'pilon', xM: 5, yM: 5, widthM: 0.5, heightM: 0.5 },
      { id: 'p2', inventoryItemId: 'basketbal', xM: 8, yM: 5, widthM: 0.5, heightM: 0.5 },
    ]);

    const kernPlacements = getSectionPlacements(lesson, 'kern');
    assert.equal(kernPlacements.length, 2);
    assert.equal(getSectionPlacements(lesson, 'inleiding').length, 0);
    assert.equal(getSectionPlacements(lesson, 'afsluiting').length, 0);
  });

  // --- Dynamic arrangementen ---

  it('addArrangement adds a new arrangement with correct label', () => {
    const lvf = createLvf();
    const kern = lvf.kern;
    assert.equal(kern.instructiekern.arrangementen.length, 3);

    addArrangement(kern);
    assert.equal(kern.instructiekern.arrangementen.length, 4);
    assert.equal(kern.instructiekern.arrangementen[3].label, 'Arrangement 4');
  });

  it('removeArrangement removes and re-labels', () => {
    const lvf = createLvf();
    const kern = lvf.kern;
    const secondId = kern.instructiekern.arrangementen[1].id;

    removeArrangement(kern, secondId);
    assert.equal(kern.instructiekern.arrangementen.length, 2);
    assert.equal(kern.instructiekern.arrangementen[0].label, 'Arrangement 1');
    assert.equal(kern.instructiekern.arrangementen[1].label, 'Arrangement 2');
  });

  it('removeArrangement keeps at least one arrangement', () => {
    const lvf = createLvf();
    const kern = lvf.kern;
    // Remove down to 1
    while (kern.instructiekern.arrangementen.length > 1) {
      removeArrangement(kern, kern.instructiekern.arrangementen[0].id);
    }
    assert.equal(kern.instructiekern.arrangementen.length, 1);
    // Try to remove the last one — should be a no-op
    removeArrangement(kern, kern.instructiekern.arrangementen[0].id);
    assert.equal(kern.instructiekern.arrangementen.length, 1);
  });

  // --- Format registry ---

  it('has 4 LVF formats registered (one per study year)', () => {
    assert.equal(LVF_FORMATS.length, 4);
    const years = LVF_FORMATS.map((f) => f.year).sort();
    assert.deepEqual(years, [1, 2, 3, 4]);
  });

  it('only Hoofdfase-2 N3 (year 3) is available', () => {
    const available = getAvailableFormats();
    assert.equal(available.length, 1);
    assert.equal(available[0].id, 'hoofdfase-2-n3');
    assert.equal(available[0].year, 3);
  });

  it('format lookup contains all formats', () => {
    LVF_FORMATS.forEach((format) => {
      assert.ok(lvfFormatLookup[format.id], `lookup should have ${format.id}`);
    });
  });

  // --- Persoonlijk doel (SVS-based) ---

  it('persoonlijkDoel uses SVS beroepsbekwaamheidId and criterion', () => {
    const lvf = createLvf();
    assert.equal(lvf.persoonlijkDoel.beroepsbekwaamheidId, '');
    assert.equal(lvf.persoonlijkDoel.criterion, '');
    assert.equal(lvf.persoonlijkDoel.beschrijving, '');
    // Old field should not exist
    assert.equal(lvf.persoonlijkDoel.vaardigheid, undefined);
  });
});
