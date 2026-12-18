import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createLvf,
  createDidactiek,
  createStromDifferentiation,
  getLvfCompletion,
  getSectionPlacements,
  VERSCHIJNINGSVORMEN,
  DIDACTISCHE_ROLLEN,
  STROM_LETTERS,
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

  it('creates meta with empty defaults', () => {
    const lvf = createLvf();
    assert.equal(lvf.meta.studentName, '');
    assert.equal(lvf.meta.classLabel, '');
    assert.equal(lvf.meta.verschijningsvorm, '');
    assert.ok(lvf.meta.lessonDate); // defaults to today
  });

  it('creates kern with 3 arrangementen and 2 belevingskernen', () => {
    const lvf = createLvf();
    assert.equal(lvf.kern.instructiekern.arrangementen.length, 3);
    assert.equal(lvf.kern.belevingskernen.length, 2);
    assert.equal(lvf.kern.instructiekern.arrangementen[0].label, 'Arrangement 1');
    assert.equal(lvf.kern.belevingskernen[0].label, 'Belevingskern 1');
  });

  it('creates didactiek with 5 beweegaanwijzingen and STROM differentiation', () => {
    const didactiek = createDidactiek();
    assert.equal(didactiek.beweegaanwijzingen.length, 5);
    assert.ok(didactiek.makkelijker);
    assert.ok(didactiek.moeilijker);
    assert.equal(didactiek.makkelijker.S, '');
    assert.equal(didactiek.makkelijker.T, '');
    assert.equal(didactiek.makkelijker.R, '');
    assert.equal(didactiek.makkelijker.O1, '');
    assert.equal(didactiek.makkelijker.O2, '');
    assert.equal(didactiek.makkelijker.M, '');
  });

  it('has 6 STROM letters with two O variants', () => {
    assert.equal(STROM_LETTERS.length, 6);
    const letters = STROM_LETTERS.map((s) => s.letter);
    assert.deepEqual(letters, ['S', 'T', 'R', 'O', 'O', 'M']);
  });

  it('calculates completion percentage correctly', () => {
    const lvf = createLvf();

    // Empty LVF should have 0% completion
    const empty = getLvfCompletion(lvf);
    assert.equal(empty.percentage, 0);
    assert.equal(empty.completed, 0);

    // Fill some fields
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

  it('returns all lesson placements when no section-specific placements are set', () => {
    const lesson = {
      layoutPlacements: [
        { id: 'p1', inventoryItemId: 'bank' },
        { id: 'p2', inventoryItemId: 'pilon' },
      ],
      lvf: createLvf(),
    };

    const placements = getSectionPlacements(lesson, 'inleiding');
    assert.equal(placements.length, 2);
  });

  it('filters placements by section placementIds', () => {
    const lvf = createLvf();
    lvf.inleiding.organisatie.placementIds = ['p1'];

    const lesson = {
      layoutPlacements: [
        { id: 'p1', inventoryItemId: 'bank' },
        { id: 'p2', inventoryItemId: 'pilon' },
      ],
      lvf,
    };

    const placements = getSectionPlacements(lesson, 'inleiding');
    assert.equal(placements.length, 1);
    assert.equal(placements[0].id, 'p1');
  });

  it('has valid dropdown options', () => {
    assert.ok(VERSCHIJNINGSVORMEN.length >= 6);
    assert.ok(VERSCHIJNINGSVORMEN.includes('Spel'));
    assert.ok(VERSCHIJNINGSVORMEN.includes('Gezondheid'));
    assert.ok(DIDACTISCHE_ROLLEN.length >= 5);
    assert.ok(DIDACTISCHE_ROLLEN.includes('Coach'));
  });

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

  it('unavailable formats have no createFn', () => {
    const unavailable = LVF_FORMATS.filter((f) => !f.available);
    assert.equal(unavailable.length, 3);
    unavailable.forEach((f) => {
      assert.equal(f.createFn, null);
    });
  });

  it('available format has a working createFn', () => {
    const format = lvfFormatLookup['hoofdfase-2-n3'];
    assert.ok(format.createFn);
    const lvf = format.createFn();
    assert.equal(lvf.format, 'hoofdfase-2-n3');
    assert.ok(lvf.meta);
  });
});
