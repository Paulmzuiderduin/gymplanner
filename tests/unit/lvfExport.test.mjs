import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { jsPDF } from 'jspdf';
import { Packer } from 'docx';
import { unzipSync, strFromU8 } from 'fflate';

import { buildLvfPdf } from '../../src/modules/lope-toolkit/lvf/lvfExport.js';
import { buildLvfDocx } from '../../src/modules/lope-toolkit/lvf/lvfExportDocx.js';
import {
  createLvf,
  getSvsCriteria,
  setSectionPlacements,
} from '../../src/modules/lope-toolkit/lvf/lvfDataModel.js';
import {
  PDF_BOTTOM,
  PDF_PAGE,
  PDF_TOP,
} from '../../src/modules/lope-toolkit/lvf/lvfPdfLayout.js';
import { INVENTORY_ITEMS } from '../../src/modules/lope-toolkit/inventory.js';

const FORMATS = ['propedeuse-n1', 'hoofdfase-1-n2', 'hoofdfase-2-n3', 'hoofdfase-3-n4'];
const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

const fontLoader = async ({ fileName }) => readFileSync(
  new URL(`../../public/fonts/${fileName}`, import.meta.url),
).toString('base64');

const longText = (marker, words = 180) => (
  `START_${marker} ${Array.from({ length: words }, (_, index) => `woord${index}`).join(' ')} END_${marker}`
);

const makePlacements = (count) => INVENTORY_ITEMS.slice(0, count).map((item, index) => ({
  id: `placement_${index}`,
  inventoryItemId: item.id,
  xM: 1 + (index % 4),
  yM: 1 + Math.floor(index / 4),
  widthM: item.renderMode === 'footprint' ? item.width : 0.5,
  heightM: item.renderMode === 'footprint' ? item.height : 0.5,
  rotation: 0,
  quantity: 1,
  zIndex: index + 1,
}));

const makeLesson = (format = 'hoofdfase-2-n3', { long = false, placementCount = 0 } = {}) => {
  const lvf = createLvf(format);
  const value = (marker, words) => long ? longText(marker, words) : `${marker}_WAARDE`;
  lvf.meta.studentName = value('STUDENT', 20);
  lvf.meta.classLabel = value('KLAS', 10);
  lvf.meta.lessonDate = '2026-12-19';
  lvf.meta.kennis = value('KENMERK', 30);
  lvf.leerlijnEnBeweegdoel.leerlijnPO = value('PO', 100);
  lvf.leerlijnEnBeweegdoel.leerlijnVO = value('VO', 100);
  lvf.leerlijnEnBeweegdoel.doelstellingDoeldomein = value('DOELDOMEIN', 60);
  if (format === 'propedeuse-n1') {
    lvf.leerlijnEnBeweegdoel.beweegdoel = value('BEWEEGDOEL', 500);
  } else {
    lvf.leerlijnEnBeweegdoel.beweegdoel = {
      onderGemiddelde: value('ONDER', 250),
      gemiddelde: value('MIDDEL', 250),
      bovenGemiddelde: value('BOVEN', 250),
    };
  }

  for (const phase of ['inleiding', 'afsluiting']) {
    lvf[phase].organisatie.notities = value(`${phase.toUpperCase()}_NOTITIE`, 80);
    lvf[phase].activiteitMethodiek = {
      leertaak: value(`${phase.toUpperCase()}_LEERTAAK`, 250),
      aandachtspunten: value(`${phase.toUpperCase()}_AANDACHT`, 150),
      spelregels: value(`${phase.toUpperCase()}_REGELS`, 150),
    };
    lvf[phase].didactiek = {
      beweegaanwijzingen: [value(`${phase.toUpperCase()}_WIJZING`, 100)],
      makkelijker: Object.fromEntries(['S', 'T', 'R', 'O1', 'O2', 'M'].map((key) => [key, value(`MAKKELIJK_${key}`, 100)])),
      moeilijker: Object.fromEntries(['S', 'T', 'R', 'O1', 'O2', 'M'].map((key) => [key, value(`MOEILIJK_${key}`, 100)])),
    };
  }

  lvf.kern.organisatie.notities = value('KERN_NOTITIE', 80);
  const arrangements = format === 'propedeuse-n1'
    ? lvf.kern.arrangementen
    : lvf.kern.instructiekern.arrangementen;
  arrangements.forEach((arrangement, index) => {
    arrangement.leertaak = value(`ARRANGEMENT_${index}_LEERTAAK`, 120);
    arrangement.aandachtspunten = value(`ARRANGEMENT_${index}_AANDACHT`, 100);
    arrangement.spelregels = value(`ARRANGEMENT_${index}_REGELS`, 100);
  });
  if (format !== 'propedeuse-n1') {
    lvf.kern.instructiekern.didactiek = lvf.inleiding.didactiek;
    lvf.kern.belevingskernen.forEach((belevingskern, index) => {
      belevingskern.activiteitMethodiek = {
        leertaak: value(`BEVELING_${index}_LEERTAAK`, 120),
        aandachtspunten: value(`BEVELING_${index}_AANDACHT`, 100),
        spelregels: value(`BEVELING_${index}_REGELS`, 100),
      };
      belevingskern.didactiek = lvf.inleiding.didactiek;
    });
  } else {
    lvf.kern.didactiek = lvf.inleiding.didactiek;
  }

  if (format === 'hoofdfase-3-n4') {
    lvf.verantwoording = {
      doelen: value('VERANTWOORD_DOELEN', 100),
      verschijningsvorm: value('VERANTWOORD_VV', 100),
      handelen: value('VERANTWOORD_HANDELEN', 100),
      opbouw: value('VERANTWOORD_OPBOUW', 100),
    };
  }
  lvf.persoonlijkDoel.beroepsbekwaamheidId = getSvsCriteria(format)[0]?.id || '';
  lvf.persoonlijkDoel.criterium = value('CRITERIUM', 100);
  lvf.persoonlijkDoel.beschrijving = value('BESCHRIJVING', 150);
  lvf.feedback.feedbackText = value('FEEDBACK', 250);
  lvf.weekreflectie.reflectiemodel = 'STARR';
  lvf.weekreflectie.reflectieText = value('REFLECTIE', 250);
  lvf.bronnenlijst.bronnen = [value('BRON_1', 100), value('BRON_2', 100)];

  const placements = makePlacements(placementCount);
  for (const phase of ['inleiding', 'kern', 'afsluiting']) {
    setSectionPlacements(lvf, phase, placements);
  }

  return {
    title: value('LES_TITEL', 30),
    venueTemplateId: 'gymzaal-standard',
    venueDimensions: { width: 24, height: 14 },
    activeLineModes: [],
    lvf,
  };
};

const buildPdf = async (lesson, { renderer = async () => null } = {}) => {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: false });
  const records = { text: [], images: [] };
  const originalText = pdf.text;
  const originalImage = pdf.addImage;
  pdf.text = function (...args) {
    const value = String(args[0]);
    records.text.push({
      page: this.internal.getCurrentPageInfo().pageNumber,
      x: args[1],
      y: args[2],
      text: value,
      width: value.includes('— pagina ') ? this.getTextWidth(value) : undefined,
      align: args[3]?.align,
    });
    return originalText.apply(this, args);
  };
  pdf.addImage = function (...args) {
    records.images.push({
      page: this.internal.getCurrentPageInfo().pageNumber,
      x: args[2],
      y: args[3],
      width: args[4],
      height: args[5],
    });
    return originalImage.apply(this, args);
  };
  await buildLvfPdf({
    lesson,
    lvf: lesson.lvf,
    renderPlattegrond: renderer,
    pdf,
    fontLoader,
  });
  return { pdf, records };
};

const buildDocx = async (lesson, { renderer = async () => null } = {}) => {
  const doc = await buildLvfDocx({ lesson, lvf: lesson.lvf, renderPlattegrond: renderer });
  const buffer = await Packer.toBuffer(doc);
  const zip = unzipSync(buffer);
  return {
    buffer,
    xml: strFromU8(zip['word/document.xml']),
    footer: zip['word/footer1.xml'] ? strFromU8(zip['word/footer1.xml']) : '',
  };
};

const isFooter = (record) => record.text.includes('— pagina ') && record.text.includes(' van ');
const allText = (records) => records.text.map((record) => record.text).join('\n');

const assertPdfBounds = (records) => {
  for (const record of records.text.filter((entry) => !isFooter(entry))) {
    assert.ok(record.y >= PDF_TOP - 0.01, `text above top margin: ${JSON.stringify(record)}`);
    assert.ok(record.y <= PDF_BOTTOM + 0.01, `text below bottom margin: ${JSON.stringify(record)}`);
    assert.ok(record.x >= PDF_PAGE.margin - 0.01, `text left of margin: ${JSON.stringify(record)}`);
    assert.ok(record.x <= PDF_PAGE.width - PDF_PAGE.margin + 0.01, `text right of margin: ${JSON.stringify(record)}`);
  }
  for (const image of records.images) {
    assert.ok(image.x >= PDF_PAGE.margin - 0.01, `image left of margin: ${JSON.stringify(image)}`);
    assert.ok(image.x + image.width <= PDF_PAGE.width - PDF_PAGE.margin + 0.01, `image right of margin: ${JSON.stringify(image)}`);
    assert.ok(image.y >= PDF_TOP - 0.01, `image above top margin: ${JSON.stringify(image)}`);
    assert.ok(image.y + image.height <= PDF_BOTTOM + 0.01, `image below bottom margin: ${JSON.stringify(image)}`);
  }
};

const assertNoFooterOnlyPages = (records, pageCount) => {
  for (let page = 1; page <= pageCount; page += 1) {
    const hasContent = records.text.some((record) => record.page === page && !isFooter(record))
      || records.images.some((image) => image.page === page);
    assert.ok(hasContent, `page ${page} contains only a footer`);
  }
};

describe('LVF PDF export', () => {
  it('paginates long text without losing markers or crossing margins', async () => {
    const lesson = makeLesson('hoofdfase-2-n3', { long: true });
    const { pdf, records } = await buildPdf(lesson);
    const text = allText(records);
    assert.ok(pdf.internal.getNumberOfPages() > 3);
    for (const marker of ['ONDER', 'MIDDEL', 'BOVEN', 'INLEIDING_LEERTAAK', 'MAKKELIJK_S', 'FEEDBACK', 'BRON_2']) {
      assert.ok(text.includes(`START_${marker}`), `missing start marker ${marker}`);
      assert.ok(text.includes(`END_${marker}`), `missing end marker ${marker}`);
    }
    assertPdfBounds(records);
    assertNoFooterOnlyPages(records, pdf.internal.getNumberOfPages());
  });

  it('keeps many materials and an extreme image ratio inside the page', async () => {
    const lesson = makeLesson('hoofdfase-2-n3', { placementCount: 80 });
    lesson.venueDimensions = { width: 5, height: 100 };
    const { pdf, records } = await buildPdf(lesson, { renderer: async () => TINY_PNG });
    assert.equal(records.images.length, 3);
    assertPdfBounds(records);
    assertNoFooterOnlyPages(records, pdf.internal.getNumberOfPages());
    const materialMarkers = (allText(records).match(/×/g) || []).length;
    assert.ok(materialMarkers >= 80, `expected material quantities, found ${materialMarkers}`);
  });

  it('keeps a long footer within the content margins', async () => {
    const lesson = makeLesson();
    lesson.title = `EXTREEM_LANGE_LESTITEL_${'x'.repeat(300)}`;
    lesson.lvf.meta.studentName = `EXTREEM_LANGE_STUDENT_${'y'.repeat(300)}`;
    const { records } = await buildPdf(lesson);
    const footers = records.text.filter(isFooter);
    assert.ok(footers.length > 0);
    for (const footer of footers) {
      assert.ok(footer.width <= PDF_PAGE.width - PDF_PAGE.margin * 2 + 0.01, `footer too wide: ${footer.width}`);
      assert.ok(footer.x - footer.width / 2 >= PDF_PAGE.margin - 0.01);
      assert.ok(footer.x + footer.width / 2 <= PDF_PAGE.width - PDF_PAGE.margin + 0.01);
    }
  });

  it('preserves Dutch Unicode and uses a safe fallback for unsupported glyphs', async () => {
    const lesson = makeLesson();
    lesson.title = 'Café 😀 中文';
    lesson.lvf.inleiding.activiteitMethodiek.leertaak = 'Café • — ‘quote’ 😀 中文 →';
    const { records } = await buildPdf(lesson);
    const text = allText(records);
    assert.ok(text.includes('Café'));
    assert.ok(text.includes('•'));
    assert.ok(text.includes('—'));
    assert.ok(text.includes('‘quote’'));
    assert.ok(!text.includes('\u0000'));
    assert.ok(!text.includes('😀'));
    assert.ok(!text.includes('中'));
    assert.ok(text.includes('?'));
  });

  it('aligns table columns on the same baseline', async () => {
    const lesson = makeLesson();
    const { records } = await buildPdf(lesson);
    const labels = ['Naam Student:', 'LVF voor klas:', 'Datum les:'];
    const row = labels.map((label) => records.text.find((record) => record.text === label)).filter(Boolean);
    assert.equal(row.length, 3);
    assert.ok(row[0].y === row[1].y && row[1].y === row[2].y);
    assert.ok(row[0].x < row[1].x && row[1].x < row[2].x);
  });
});

describe('LVF DOCX export and PDF/DOCX parity', () => {
  it('exports all four formats with the same sentinel content', async () => {
    for (const format of FORMATS) {
      const lesson = makeLesson(format);
      const [{ records }, docx] = await Promise.all([buildPdf(lesson), buildDocx(lesson)]);
      const pdfText = allText(records);
      for (const marker of ['LES_TITEL_WAARDE', 'STUDENT_WAARDE', 'KENMERK_WAARDE', 'KERN_NOTITIE_WAARDE', 'CRITERIUM_WAARDE', 'FEEDBACK_WAARDE', 'BRON_2_WAARDE']) {
        assert.ok(pdfText.includes(marker), `${format} PDF missing ${marker}`);
        assert.ok(docx.xml.includes(marker), `${format} DOCX missing ${marker}`);
      }
      assert.ok(docx.xml.includes('11906') && docx.xml.includes('16838'), `${format} is not A4`);
      assert.ok(docx.xml.includes('10466') || docx.xml.includes('10467'), `${format} has wrong content width`);
      assert.ok(!docx.xml.includes('rgb('), `${format} contains an invalid DOCX color`);
      assert.ok(docx.footer.includes('PAGE') && docx.footer.includes('NUMPAGES'), `${format} footer fields missing`);
    }
  });

  it('writes real line breaks and preserves Unicode in DOCX', async () => {
    const lesson = makeLesson();
    lesson.lvf.inleiding.activiteitMethodiek.leertaak = 'Eerste regel\nTweede regel 😀 中文';
    const { xml } = await buildDocx(lesson);
    assert.ok(xml.includes('<w:cr') || xml.includes('<w:br'), 'DOCX has no explicit line break');
    assert.ok(xml.includes('😀') && xml.includes('中文'));
  });

  it('exports legacy criterion, nested kern data and a legacy goal', async () => {
    const lesson = makeLesson();
    lesson.lvf.persoonlijkDoel = { criterion: 'OLD_CRITERION', beschrijving: 'OUDE_BESCHRIJVING' };
    lesson.lvf.kern.belevingskernen = [{ id: 'legacy', label: 'Legacy kern' }];
    lesson.lvf.leerlijnEnBeweegdoel.beweegdoel = 'LEGACY_SINGLE_GOAL';
    const [{ records }, docx] = await Promise.all([buildPdf(lesson), buildDocx(lesson)]);
    const pdfText = allText(records);
    for (const marker of ['OLD_CRITERION', 'OUDE_BESCHRIJVING', 'LEGACY_SINGLE_GOAL']) {
      assert.ok(pdfText.includes(marker), `PDF missing legacy ${marker}`);
      assert.ok(docx.xml.includes(marker), `DOCX missing legacy ${marker}`);
    }
  });
});
