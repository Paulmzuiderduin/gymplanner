import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createLvf,
  createDidactiek,
  normalizeLvf,
  migrateLvfFormat,
  getOnderwijsTypeOption,
  getLvfCompletion,
  getSectionPlacements,
  setSectionPlacements,
  addArrangement,
  removeArrangement,
  getKernArrangementen,
  VERSCHIJNINGSVORMEN,
  DIDACTISCHE_ROLLEN,
  DOELDOMEINEN,
  LEERLIJNEN_PO,
  LEERLIJNEN_VO,
  STROM_LETTERS,
  LVF_FORMATS,
  lvfFormatLookup,
  getFormatConfig,
  getSvsCriteria,
  SVS_PROPEDEUSE,
  SVS_HOOFDFASE_1,
  SVS_HOOFDFASE_2,
  SVS_HOOFDFASE_3,
} from '../../src/modules/lope-toolkit/lvf/lvfDataModel.js';

describe('LVF data model — multi-format', () => {
  // --- Format configs ---

  it('has 4 format configs, all available', () => {
    assert.equal(LVF_FORMATS.length, 4);
    const years = LVF_FORMATS.map((f) => f.year).sort();
    assert.deepEqual(years, [1, 2, 3, 4]);
  });

  it('format configs have correct structural flags', () => {
    const n1 = getFormatConfig('propedeuse-n1');
    assert.equal(n1.beweegdoelDifferentiated, false);
    assert.equal(n1.kernType, 'simple');
    assert.equal(n1.hasDoeldomein, false);
    assert.equal(n1.hasVerantwoording, false);

    const n2 = getFormatConfig('hoofdfase-1-n2');
    assert.equal(n2.beweegdoelDifferentiated, true);
    assert.equal(n2.kernType, 'split');
    assert.equal(n2.hasDoeldomein, false);
    assert.equal(n2.hasVerantwoording, false);

    const n3 = getFormatConfig('hoofdfase-2-n3');
    assert.equal(n3.beweegdoelDifferentiated, true);
    assert.equal(n3.kernType, 'split');
    assert.equal(n3.hasDoeldomein, true);
    assert.equal(n3.hasVerantwoording, false);

    const n4 = getFormatConfig('hoofdfase-3-n4');
    assert.equal(n4.beweegdoelDifferentiated, true);
    assert.equal(n4.kernType, 'split');
    assert.equal(n4.hasDoeldomein, true);
    assert.equal(n4.hasVerantwoording, true);
  });

  // --- Format-specific LVF creation ---

  it('N1 creates single beweegdoel (string, not object)', () => {
    const lvf = createLvf('propedeuse-n1');
    assert.equal(typeof lvf.leerlijnEnBeweegdoel.beweegdoel, 'string');
  });

  it('N2/N3/N4 create differentiated beweegdoel (object)', () => {
    for (const fmt of ['hoofdfase-1-n2', 'hoofdfase-2-n3', 'hoofdfase-3-n4']) {
      const lvf = createLvf(fmt);
      assert.equal(typeof lvf.leerlijnEnBeweegdoel.beweegdoel, 'object');
      assert.ok('onderGemiddelde' in lvf.leerlijnEnBeweegdoel.beweegdoel);
      assert.ok('gemiddelde' in lvf.leerlijnEnBeweegdoel.beweegdoel);
      assert.ok('bovenGemiddelde' in lvf.leerlijnEnBeweegdoel.beweegdoel);
    }
  });

  it('N1 creates simple kern (arrangementen directly on kern)', () => {
    const lvf = createLvf('propedeuse-n1');
    assert.ok(Array.isArray(lvf.kern.arrangementen));
    assert.equal(lvf.kern.arrangementen.length, 3);
    assert.equal(lvf.kern.instructiekern, undefined);
    assert.equal(lvf.kern.belevingskernen, undefined);
    assert.ok(lvf.kern.didactiek);
  });

  it('N2/N3/N4 create split kern (instructiekern + belevingskernen)', () => {
    for (const fmt of ['hoofdfase-1-n2', 'hoofdfase-2-n3', 'hoofdfase-3-n4']) {
      const lvf = createLvf(fmt);
      assert.ok(lvf.kern.instructiekern);
      assert.equal(lvf.kern.instructiekern.arrangementen.length, 3);
      assert.equal(lvf.kern.belevingskernen.length, 2);
      assert.equal(lvf.kern.arrangementen, undefined);
    }
  });

  it('N4 creates verantwoording section', () => {
    const lvf = createLvf('hoofdfase-3-n4');
    assert.ok(lvf.verantwoording);
    assert.equal(lvf.verantwoording.doelen, '');
    assert.equal(lvf.verantwoording.verschijningsvorm, '');
    assert.equal(lvf.verantwoording.handelen, '');
    assert.equal(lvf.verantwoording.opbouw, '');
  });

  it('N1/N2/N3 do not create verantwoording section', () => {
    for (const fmt of ['propedeuse-n1', 'hoofdfase-1-n2', 'hoofdfase-2-n3']) {
      const lvf = createLvf(fmt);
      assert.equal(lvf.verantwoording, undefined);
    }
  });

  it('N1 prefills persoonlijk doel with omgang-leerlingen', () => {
    const lvf = createLvf('propedeuse-n1');
    assert.equal(lvf.persoonlijkDoel.beroepsbekwaamheidId, 'omgang-leerlingen');
  });

  // --- SVS criteria sets ---

  it('each format has its own SVS criteria set', () => {
    assert.equal(getSvsCriteria('propedeuse-n1'), SVS_PROPEDEUSE);
    assert.equal(getSvsCriteria('hoofdfase-1-n2'), SVS_HOOFDFASE_1);
    assert.equal(getSvsCriteria('hoofdfase-2-n3'), SVS_HOOFDFASE_2);
    assert.equal(getSvsCriteria('hoofdfase-3-n4'), SVS_HOOFDFASE_3);
  });

  it('SVS Propedeuse has 5 beroepsbekwaamheden', () => {
    assert.equal(SVS_PROPEDEUSE.length, 5);
  });

  it('SVS Hoofdfase-1 has 8 beroepsbekwaamheden', () => {
    assert.equal(SVS_HOOFDFASE_1.length, 8);
  });

  it('SVS Hoofdfase-2 has 9 beroepsbekwaamheden', () => {
    assert.equal(SVS_HOOFDFASE_2.length, 9);
  });

  it('SVS Hoofdfase-3 has 9 beroepsbekwaamheden', () => {
    assert.equal(SVS_HOOFDFASE_3.length, 9);
  });

  it('all SVS competencies have id, naam, dimensie, and criteria', () => {
    for (const svs of [SVS_PROPEDEUSE, SVS_HOOFDFASE_1, SVS_HOOFDFASE_2, SVS_HOOFDFASE_3]) {
      svs.forEach((b) => {
        assert.ok(b.id);
        assert.ok(b.naam);
        assert.ok(b.dimensie);
        assert.ok(Array.isArray(b.criteria));
        assert.ok(b.criteria.length > 0);
      });
    }
  });

  // --- Shared dropdown values ---

  it('has correct HAN ALO didactische rollen', () => {
    assert.deepEqual(DIDACTISCHE_ROLLEN, [
      'Adviseur', 'Regisseur', 'Expert', 'Coach', 'Instructeur', 'Animator',
    ]);
  });

  it('has correct HAN ALO verschijningsvormen', () => {
    assert.deepEqual(VERSCHIJNINGSVORMEN, [
      'Wedstrijd', 'Show', 'Spel', 'Avontuur', 'Gezondheid', 'Recreatie',
    ]);
  });

  it('has correct STROM letters', () => {
    const labels = STROM_LETTERS.map((s) => s.label);
    assert.deepEqual(labels, ['Spelers', 'Tijd', 'Regels', 'Opdracht', 'Organisatie', 'Materialen']);
  });

  it('has correct LEERLIJNEN_PO from HAN source image', () => {
    assert.ok(LEERLIJNEN_PO.includes('Balanceren'));
    assert.ok(LEERLIJNEN_PO.includes('Klimmen'));
    assert.ok(LEERLIJNEN_PO.includes('Zwaaien'));
    assert.ok(LEERLIJNEN_PO.includes('Over de kop gaan'));
    assert.ok(LEERLIJNEN_PO.includes('Springen'));
    assert.ok(LEERLIJNEN_PO.includes('Hardlopen'));
    assert.ok(LEERLIJNEN_PO.includes('Mikken'));
    assert.ok(LEERLIJNEN_PO.includes('Jongleren'));
    assert.ok(LEERLIJNEN_PO.includes('Doelspelen'));
    assert.ok(LEERLIJNEN_PO.includes('Tikspelen'));
    assert.ok(LEERLIJNEN_PO.includes('Stoeispelen'));
    assert.ok(LEERLIJNEN_PO.includes('Bewegen op muziek'));
    assert.equal(LEERLIJNEN_PO.length, 12);
  });

  it('has correct DOELDOMEINEN from HAN source image', () => {
    assert.deepEqual(DOELDOMEINEN, [
      'Bewegen verbeteren',
      'Bewegen regelen',
      'Gezond bewegen',
      'Bewegen beleven',
      'Samen Bewegen',
    ]);
  });

  it('persoonlijkDoel uses criterium (Dutch spelling, not criterion)', () => {
    const lvf = createLvf('hoofdfase-2-n3');
    assert.ok('criterium' in lvf.persoonlijkDoel);
    assert.ok(!('criterion' in lvf.persoonlijkDoel));
  });

  // --- Arrangement management (both kern types) ---

  it('addArrangement works with simple kern (N1)', () => {
    const lvf = createLvf('propedeuse-n1');
    assert.equal(lvf.kern.arrangementen.length, 3);
    addArrangement(lvf.kern);
    assert.equal(lvf.kern.arrangementen.length, 4);
    assert.equal(lvf.kern.arrangementen[3].label, 'Arrangement 4');
  });

  it('addArrangement works with split kern (N3)', () => {
    const lvf = createLvf('hoofdfase-2-n3');
    assert.equal(lvf.kern.instructiekern.arrangementen.length, 3);
    addArrangement(lvf.kern);
    assert.equal(lvf.kern.instructiekern.arrangementen.length, 4);
  });

  it('removeArrangement works with simple kern', () => {
    const lvf = createLvf('propedeuse-n1');
    const secondId = lvf.kern.arrangementen[1].id;
    removeArrangement(lvf.kern, secondId);
    assert.equal(lvf.kern.arrangementen.length, 2);
    assert.equal(lvf.kern.arrangementen[1].label, 'Arrangement 2');
  });

  it('removeArrangement works with split kern', () => {
    const lvf = createLvf('hoofdfase-2-n3');
    const secondId = lvf.kern.instructiekern.arrangementen[1].id;
    removeArrangement(lvf.kern, secondId);
    assert.equal(lvf.kern.instructiekern.arrangementen.length, 2);
  });

  it('getKernArrangementen returns correct array for both types', () => {
    const n1 = createLvf('propedeuse-n1');
    assert.equal(getKernArrangementen(n1.kern).length, 3);

    const n3 = createLvf('hoofdfase-2-n3');
    assert.equal(getKernArrangementen(n3.kern).length, 3);
  });

  // --- Phase placements ---

  it('each phase has independent placements', () => {
    const lvf = createLvf('hoofdfase-2-n3');
    const lesson = { lvf };

    setSectionPlacements(lvf, 'inleiding', [{ id: 'p1', inventoryItemId: 'bank' }]);
    setSectionPlacements(lvf, 'kern', [{ id: 'p2', inventoryItemId: 'pilon' }]);

    assert.equal(getSectionPlacements(lesson, 'inleiding').length, 1);
    assert.equal(getSectionPlacements(lesson, 'kern').length, 1);
    assert.equal(getSectionPlacements(lesson, 'afsluiting').length, 0);
  });

  // --- Completion tracking (format-aware) ---

  it('completion tracks format-specific fields', () => {
    const n1 = createLvf('propedeuse-n1');
    const c1 = getLvfCompletion(n1);
    // N1 has no doeldomein, so fewer fields
    assert.ok(c1.total > 0);

    const n4 = createLvf('hoofdfase-3-n4');
    const c4 = getLvfCompletion(n4);
    // N4 has verantwoording section
    assert.ok(c4.sections.some((s) => s.id === 'verantwoording'));
  });

  it('completion includes activity, rules and didactics instead of only titles', () => {
    const lvf = createLvf('hoofdfase-2-n3');
    const introduction = () => getLvfCompletion(lvf).sections.find((section) => section.id === 'inleiding');
    assert.equal(introduction().total, 4);
    assert.equal(introduction().complete, false);

    Object.assign(lvf.inleiding.activiteitMethodiek, {
      leertaak: 'Bewegingstaak',
      aandachtspunten: 'Let op technique',
      spelregels: 'Vaste regels',
    });
    lvf.inleiding.didactiek.beweegaanwijzingen[0] = 'Docent geeft instructie';
    assert.equal(introduction().filled, 4);
    assert.equal(introduction().complete, true);

    const kern = getLvfCompletion(lvf).sections.find((section) => section.id === 'kern');
    assert.ok(kern.total >= 18, 'split kern must include every arrangement and belevingskern field');
    assert.equal(kern.complete, false);
  });

  it('includes the HAN kenmerken field in meta and completion', () => {
    const lvf = createLvf('hoofdfase-2-n3');
    assert.ok('kennis' in lvf.meta);
    assert.equal(getLvfCompletion(lvf).sections.find((section) => section.id === 'meta').total, 6);
    lvf.meta.kennis = 'Wedstrijd met vaste teams';
    assert.equal(normalizeLvf(lvf).meta.kennis, 'Wedstrijd met vaste teams');
  });

  it('has the complete VO leerlijn list from the HAN source image', () => {
    assert.deepEqual(LEERLIJNEN_VO, [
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
    ]);
  });

  it('uses only Leerlijn as the VO label in every format', () => {
    for (const format of LVF_FORMATS) {
      assert.equal(getFormatConfig(format.id).leerlijnVOLabel, 'Leerlijn');
    }
  });

  it('migrates onderwijsType without overwriting it and preserves kern data', () => {
    const n1 = createLvf('propedeuse-n1');
    n1.leerlijnEnBeweegdoel.onderwijsType = 'Primair onderwijs';
    n1.leerlijnEnBeweegdoel.leerlijnPO = 'Balanceren';
    n1.kern.arrangementen[0].leertaak = 'Bewegingstaak';

    const n3 = migrateLvfFormat(n1, 'hoofdfase-2-n3');
    assert.equal(n3.leerlijnEnBeweegdoel.onderwijsType, 'Primair / Speciaal onderwijs (PO/SO)');
    assert.equal(getOnderwijsTypeOption(getFormatConfig(n3.format), n3.leerlijnEnBeweegdoel.onderwijsType)?.id, 'PO');
    assert.equal(n3.kern.instructiekern.arrangementen[0].leertaak, 'Bewegingstaak');

    const back = migrateLvfFormat(n3, 'propedeuse-n1');
    assert.equal(back.leerlijnEnBeweegdoel.onderwijsType, 'Primair onderwijs');
    assert.equal(back.kern.arrangementen[0].leertaak, 'Bewegingstaak');
    assert.equal(back.kern._archivedBelevingskernen.length, 2);
  });

  it('infers a safe format for unknown ids and does not erase simple arrangements', () => {
    const legacy = createLvf('propedeuse-n1');
    legacy.format = 'onbekend-formaat';
    legacy.kern.arrangementen[0].leertaak = 'Behouden';

    const normalized = normalizeLvf(legacy);
    assert.equal(normalized.format, 'propedeuse-n1');
    assert.equal(normalized.kern.arrangementen[0].leertaak, 'Behouden');
    const migrated = migrateLvfFormat(legacy, 'propedeuse-n1');
    assert.equal(migrated.kern.arrangementen[0].leertaak, 'Behouden');
  });

  it('reconciles legacy simple kern data into the split shape', () => {
    const source = createLvf('hoofdfase-2-n3');
    const legacy = {
      ...source,
      kern: {
        organisatie: source.kern.organisatie,
        arrangementen: source.kern.instructiekern.arrangementen,
        didactiek: source.kern.instructiekern.didactiek,
      },
    };
    legacy.kern.arrangementen[0].leertaak = 'Legacy instructie';
    const normalized = normalizeLvf(legacy);
    assert.equal(normalized.kern.instructiekern.arrangementen[0].leertaak, 'Legacy instructie');
    assert.equal(normalized.kern.arrangementen, undefined);
    assert.equal(getKernArrangementen(normalized.kern)[0].leertaak, 'Legacy instructie');
  });

  it('completion uses the selected leerlijn and rejects object coercion', () => {
    const lvf = createLvf('hoofdfase-2-n3');
    lvf.leerlijnEnBeweegdoel.onderwijsType = 'Primair / Speciaal onderwijs (PO/SO)';
    lvf.leerlijnEnBeweegdoel.leerlijnPO = '';
    lvf.leerlijnEnBeweegdoel.leerlijnVO = 'Doelspelen';
    lvf.leerlijnEnBeweegdoel.beweegdoel = { onderGemiddelde: '', gemiddelde: '', bovenGemiddelde: '' };
    const section = getLvfCompletion(lvf).sections.find((item) => item.id === 'leerlijn');
    assert.equal(section.complete, false);
    assert.equal(section.filled, 1); // alleen het gekozen onderwijstype

    assert.doesNotThrow(() => getLvfCompletion({ format: 'hoofdfase-2-n3' }));
  });

  it('archives an incompatible SVS criterion instead of silently losing it', () => {
    const lvf = createLvf('hoofdfase-2-n3');
    lvf.persoonlijkDoel.beroepsbekwaamheidId = 'instructie';
    lvf.persoonlijkDoel.criterium = 'Oud criterium';
    lvf.persoonlijkDoel.beschrijving = 'Mijn doel';
    const migrated = migrateLvfFormat(lvf, 'hoofdfase-3-n4');
    assert.equal(migrated.persoonlijkDoel.beroepsbekwaamheidId, 'instructie');
    assert.equal(migrated.persoonlijkDoel.beschrijving, 'Mijn doel');
    assert.equal(migrated.persoonlijkDoel._archivedPersoonlijkDoel.criterium, 'Oud criterium');
  });
});
