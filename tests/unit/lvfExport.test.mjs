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
  getFormatConfig,
  getSvsCriteria,
  normalizeLvf,
  setSectionPlacements,
} from '../../src/modules/lope-toolkit/lvf/lvfDataModel.js';
import {
  PDF_BOTTOM,
  PDF_PAGE,
  PDF_TOP,
  PdfTableLayout,
  fitImageToPixelBox,
} from '../../src/modules/lope-toolkit/lvf/lvfPdfLayout.js';
import { INVENTORY_ITEMS } from '../../src/modules/lope-toolkit/inventory.js';
import {
  normalizeCustomPlattegrond,
  validateCustomPlattegrondFile,
} from '../../src/modules/lope-toolkit/lvf/customPlattegrond.js';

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

const buildPdf = async (lesson, { renderer = async () => null, lvf = lesson.lvf } = {}) => {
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
    lvf,
    renderPlattegrond: renderer,
    pdf,
    fontLoader,
  });
  return { pdf, records };
};

const buildDocx = async (lesson, { renderer = async () => null, lvf = lesson.lvf } = {}) => {
  const doc = await buildLvfDocx({ lesson, lvf, renderPlattegrond: renderer });
  const buffer = await Packer.toBuffer(doc);
  const zip = unzipSync(buffer);
  return {
    buffer,
    media: Object.keys(zip).filter((name) => name.startsWith('word/media/')),
    xml: strFromU8(zip['word/document.xml']),
    footer: zip['word/footer1.xml'] ? strFromU8(zip['word/footer1.xml']) : '',
    warnings: doc.__lvfWarnings || [],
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

const capturePdfText = (pdf) => {
  const records = [];
  const originalText = pdf.text;
  pdf.text = function (...args) {
    records.push({
      page: this.internal.getCurrentPageInfo().pageNumber,
      x: args[1],
      y: args[2],
      text: String(args[0]),
    });
    return originalText.apply(this, args);
  };
  return records;
};

const docxTables = (xml) => [...xml.matchAll(/<w:tbl>[\s\S]*?<\/w:tbl>/g)].map((match) => match[0]);
const docxGridWidths = (table) => (
  [...table.matchAll(/<w:gridCol w:w="(\d+)"/g)].map((match) => Number(match[1]))
);
const docxOrganisationSpans = (table) => {
  const row = [...table.matchAll(/<w:tr>[\s\S]*?<\/w:tr>/g)]
    .map((match) => match[0])
    .find((candidate) => candidate.includes('Organisatie:'));
  assert.ok(row, 'organisation row missing');
  return [...row.matchAll(/<w:gridSpan w:val="(\d+)"/g)].map((match) => Number(match[1]));
};

describe('LVF eigen plattegrond', () => {
  it('valideert het bestandstype, de grootte en een leeg bestand', () => {
    assert.equal(validateCustomPlattegrondFile({ type: 'image/png', size: 123 }), '');
    assert.equal(validateCustomPlattegrondFile({ type: 'image/jpeg', size: 123 }), '');
    assert.equal(validateCustomPlattegrondFile({ type: 'image/webp', size: 123 }), '');
    assert.match(validateCustomPlattegrondFile({ type: 'image/gif', size: 123 }), /PNG/);
    assert.match(
      validateCustomPlattegrondFile({ type: 'image/png', size: 5 * 1024 * 1024 + 1 }),
      /5 MB/,
    );
    assert.match(validateCustomPlattegrondFile({ type: 'image/png', size: 0 }), /leeg/);
  });

  it('normaliseert alleen bruikbare PNG-uploads', () => {
    const normalized = normalizeCustomPlattegrond({
      dataUrl: TINY_PNG,
      fileName: 'eigen-plattegrond.png',
      width: 1200,
      height: 800,
    });
    assert.equal(normalized.dataUrl, TINY_PNG);
    assert.equal(normalized.fileName, 'eigen-plattegrond.png');
    assert.equal(normalized.width, 1200);
    assert.equal(normalized.height, 800);
    assert.equal(normalizeCustomPlattegrond({ dataUrl: 'data:image/jpeg;base64,abc', width: 1, height: 1 }), null);
    assert.equal(normalizeCustomPlattegrond({ dataUrl: TINY_PNG, width: 0, height: 1 }), null);
    assert.equal(normalizeCustomPlattegrond(null), null);
  });

  it('gebruikt eigen uploads in PDF en DOCX zonder gegenereerde renderer', async () => {
    const lesson = makeLesson('hoofdfase-2-n3');
    for (const phase of ['inleiding', 'kern', 'afsluiting']) {
      lesson.lvf[phase].organisatie.customPlattegrond = {
        dataUrl: TINY_PNG,
        fileName: `eigen-${phase}.png`,
        width: 1,
        height: 2,
      };
    }
    let rendererCalls = 0;
    const renderer = async () => {
      rendererCalls += 1;
      throw new Error('gegenereerde renderer mag niet worden gebruikt');
    };
    const [{ records }, docx] = await Promise.all([
      buildPdf(lesson, { renderer }),
      buildDocx(lesson, { renderer }),
    ]);
    assert.equal(rendererCalls, 0);
    assert.equal(records.images.length, 3);
    assert.ok(!allText(records).includes('[Plattegrond kon niet worden gegenereerd]'));
    assert.ok(!allText(records).includes('Geen materialen geplaatst voor deze fase.'));
    assert.ok(docx.media.length >= 1);
    for (const phase of ['inleiding', 'kern', 'afsluiting']) {
      assert.ok(docx.xml.includes(`Eigen upload: eigen-${phase}.png`));
    }
    assert.ok(!docx.xml.includes('[Plattegrond kon niet worden gegenereerd]'));
  });
});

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

  it('does not leave footer-only pages for trailing spacers', () => {
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: false });
    const layout = new PdfTableLayout(pdf);
    const records = capturePdfText(pdf);
    layout.addTable({
      columns: [1],
      rows: [{
        cells: [{
          span: 1,
          paragraphs: [{ type: 'text', text: longText('TRAILING', 1000), after: 100 }],
        }],
      }],
    });
    layout.addSpacer(3);
    layout.addFooter('test');
    assertNoFooterOnlyPages({ text: records, images: [] }, pdf.internal.getNumberOfPages());
    assert.ok(records.some((record) => record.text.includes('END_TRAILING')));
  });

  it('preserves prefix whitespace and aligns continuation lines', () => {
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const layout = new PdfTableLayout(pdf);
    const records = capturePdfText(pdf);
    const lines = layout.paragraphToLines({
      type: 'prefixed',
      items: [{
        prefix: 'S: ',
        value: 'one two three four five six seven eight nine ten eleven twelve',
        size: 9,
      }],
    }, 42).filter((line) => line.kind === 'text');
    assert.ok(lines.length >= 2);
    lines.slice(0, 2).forEach((line, index) => {
      layout.drawTextLine(line, PDF_PAGE.margin, 20 + index * 5, 42);
    });
    assert.equal(lines[0].runs[0].text, 'S: ');
    assert.equal(records[0].text, 'S: ');
    assert.ok(records.length >= 3);
    assert.ok(Math.abs(records[1].x - records[2].x) < 0.01,
      `continuation x ${records[2].x} differs from first value x ${records[1].x}`);
  });

  it('selects bolditalic and sanitizes fallback-font controls', () => {
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const layout = new PdfTableLayout(pdf);
    const styles = [];
    const originalSetFont = pdf.setFont;
    pdf.setFont = function (...args) {
      styles.push(args);
      return originalSetFont.apply(this, args);
    };
    layout.setFont(true, true);
    assert.deepEqual(styles[styles.length - 1], ['helvetica', 'bolditalic']);
    layout.setFont(false, false);
    assert.equal(layout.sanitizeText('A\u007F\u0085B\u0000C'), 'ABC');
  });

  it('clamps image dimensions and validates aspect ratios', () => {
    for (const aspectRatio of [0, -1, NaN, Infinity, 1e-10, 1e10]) {
      const result = fitImageToPixelBox({
        preferredWidthPx: 400,
        aspectRatio,
        maxWidthPx: 400,
        maxHeightPx: 900,
      });
      for (const key of ['width', 'height']) {
        assert.ok(Number.isFinite(result[key]) && result[key] >= 1, `${key} invalid for ${aspectRatio}`);
      }
      assert.ok(result.width <= 400 && result.height <= 900);
    }
    assert.deepEqual(fitImageToPixelBox({
      preferredWidthPx: 400,
      aspectRatio: 2,
      maxWidthPx: 400,
      maxHeightPx: 900,
    }), { width: 400, height: 800, aspectRatio: 2 });
  });

  it('uses the wide organisation image area in phase tables', async () => {
    const lesson = makeLesson('hoofdfase-2-n3', { placementCount: 1 });
    const { records } = await buildPdf(lesson, { renderer: async () => TINY_PNG });
    assert.equal(records.images.length, 3);
    for (const image of records.images) {
      assert.ok(image.x < 100, `organisation image starts too far right: ${image.x}`);
      assert.ok(image.width > 100, `organisation image is too narrow: ${image.width}`);
    }
  });
});

describe('LVF DOCX export and PDF/DOCX parity', () => {
  it('geeft de vloerkleur door aan de PDF- en DOCX-renderers', async () => {
    const lesson = {
      ...makeLesson('hoofdfase-2-n3', { placementCount: 1 }),
      floorColor: '#12ab34',
    };
    const calls = [];
    const renderer = async (options) => {
      calls.push(options);
      return TINY_PNG;
    };

    await buildPdf(lesson, { renderer });
    await buildDocx(lesson, { renderer });

    assert.ok(calls.length >= 2);
    for (const options of calls) {
      assert.equal(options.floorColor, '#12ab34');
    }
  });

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

  it('exports the selected onderwijstype in both document formats', async () => {
    const lesson = makeLesson('hoofdfase-2-n3');
    lesson.lvf.leerlijnEnBeweegdoel.onderwijsType = 'Primair / Speciaal onderwijs (PO/SO)';
    const [{ records }, docx] = await Promise.all([
      buildPdf(lesson, { renderer: async () => null }),
      buildDocx(lesson, { renderer: async () => null }),
    ]);
    const pdfText = allText(records);
    assert.ok(pdfText.includes('Onderwijstype:'));
    assert.ok(pdfText.includes('Primair / Speciaal onderwijs (PO/SO)'));
    assert.ok(docx.xml.includes('Onderwijstype:'));
    assert.ok(docx.xml.includes('Primair / Speciaal onderwijs (PO/SO)'));
  });

  it('writes real line breaks and preserves Unicode in DOCX', async () => {
    const lesson = makeLesson();
    lesson.lvf.inleiding.activiteitMethodiek.leertaak = 'Eerste regel\r\nTweede regel\rDerde regel 😀 中文';
    const { xml } = await buildDocx(lesson);
    assert.ok((xml.match(/<w:cr/g) || []).length >= 2, 'DOCX has no explicit line breaks');
    assert.ok(!xml.includes('\r'), 'DOCX contains an unnormalized carriage return');
    assert.ok(xml.includes('😀') && xml.includes('中文'));
  });

  it('falls back instead of aborting for malformed renderer PNGs', async () => {
    const lesson = makeLesson('hoofdfase-2-n3', { placementCount: 1 });
    for (const value of ['not-a-png', 'data:image/png;base64,not-base64', 'data:image/png;base64,iVBORw0KGgo=']) {
      const [{ pdf, records }, docx] = await Promise.all([
        buildPdf(lesson, { renderer: async () => value }),
        buildDocx(lesson, { renderer: async () => value }),
      ]);
      assert.ok(allText(records).includes('[Plattegrond kon niet worden gegenereerd]'));
      assert.ok(docx.xml.includes('[Plattegrond kon niet worden gegenereerd]'));
      assert.ok(pdf.__lvfWarnings.length > 0, 'PDF must report its plattegrond warning');
      assert.ok(docx.warnings.length > 0, 'DOCX must report its plattegrond warning');
      assert.equal(records.images.length, 0);
      assertNoFooterOnlyPages(records, pdf.internal.getNumberOfPages());
    }
  });

  it('keeps export warnings when the plattegrond renderer throws', async () => {
    const lesson = makeLesson('hoofdfase-2-n3', { placementCount: 1 });
    const renderer = async () => { throw new Error('renderer unavailable'); };
    const [{ pdf }, docx] = await Promise.all([
      buildPdf(lesson, { renderer }),
      buildDocx(lesson, { renderer }),
    ]);
    assert.ok(pdf.__lvfWarnings.length >= 3);
    assert.ok(docx.warnings.length >= 3);
    assert.ok(docx.xml.includes('[Plattegrond kon niet worden gegenereerd]'));
  });

  it('uses normalized LVF placements in PDF and DOCX', async () => {
    const lesson = makeLesson('hoofdfase-2-n3', { placementCount: 1 });
    const normalized = normalizeLvf(lesson.lvf);
    const rawLesson = {
      ...lesson,
      lvf: {
        ...lesson.lvf,
        inleiding: {
          ...lesson.lvf.inleiding,
          organisatie: { ...lesson.lvf.inleiding.organisatie, placements: null },
        },
      },
    };
    const pdfCalls = [];
    const docxCalls = [];
    const pdfRenderer = async ({ placements }) => { pdfCalls.push(placements); return null; };
    const docxRenderer = async ({ placements }) => { docxCalls.push(placements); return null; };
    await Promise.all([
      buildPdf(rawLesson, { lvf: normalized, renderer: pdfRenderer }),
      buildDocx(rawLesson, { lvf: normalized, renderer: docxRenderer }),
    ]);
    for (const calls of [pdfCalls, docxCalls]) {
      assert.equal(calls.length, 3);
      assert.ok(calls.every((placements) => Array.isArray(placements) && placements.length === 1));
    }
  });

  it('shares metadata aliases and selected leerlijn behavior', async () => {
    const lesson = makeLesson('hoofdfase-2-n3');
    const config = getFormatConfig(lesson.lvf.format);
    const voOption = config.onderwijsOpties.find((option) => option.id === 'VO');
    lesson.lvf.meta.kennis = '';
    lesson.lvf.meta.kenmerk = 'SHARED_KENMERK';
    lesson.lvf.meta.kenmerken = 'WRONG_FEATURES';
    lesson.lvf.leerlijnEnBeweegdoel.onderwijsType = voOption.label;
    lesson.lvf.leerlijnEnBeweegdoel.leerlijnPO = 'PO_NOT_SELECTED';
    lesson.lvf.leerlijnEnBeweegdoel.leerlijnVO = 'VO_SELECTED';
    const [{ records }, docx] = await Promise.all([buildPdf(lesson), buildDocx(lesson)]);
    const pdfText = allText(records);
    for (const text of [pdfText, docx.xml]) {
      assert.ok(text.includes('SHARED_KENMERK'));
      assert.ok(!text.includes('WRONG_FEATURES'));
      assert.ok(text.includes('VO_SELECTED'));
      assert.ok(!text.includes('PO_NOT_SELECTED'));
    }
  });

  it('uses 1/3 organisation spans and the N1 phase grid', async () => {
    const n1 = makeLesson('propedeuse-n1', { placementCount: 1 });
    const n3 = makeLesson('hoofdfase-2-n3', { placementCount: 1 });
    const [n1Doc, n3Doc] = await Promise.all([
      buildDocx(n1, { renderer: async () => TINY_PNG }),
      buildDocx(n3, { renderer: async () => TINY_PNG }),
    ]);
    const n1Tables = docxTables(n1Doc.xml);
    const n1Kern = n1Tables.find((table) => table.includes('Kern:'));
    assert.ok(n1Kern);
    const expectedPhaseGrid = [2978, 599, 3401, 3654]
      .map((value) => Math.round(value * 10466 / 10632));
    assert.deepEqual(docxGridWidths(n1Kern), expectedPhaseGrid);
    for (const table of n1Tables.filter((candidate) => candidate.includes('Organisatie:'))) {
      assert.deepEqual(docxOrganisationSpans(table), [1, 3]);
    }

    for (const table of docxTables(n3Doc.xml)) {
      if (table.includes('Inleiding:') || table.includes('Afsluiting:')) {
        assert.deepEqual(docxOrganisationSpans(table), [1, 3]);
      }
      if (table.includes('Kern:')) assert.deepEqual(docxOrganisationSpans(table), [2, 3]);
    }
  });

  it('uses the HAN labels for characteristics, reflection and sources', async () => {
    const lesson = makeLesson();
    lesson.lvf.meta.kennis = 'HAN_KENMERK_WAARDE';
    const [{ records }, docx] = await Promise.all([buildPdf(lesson), buildDocx(lesson)]);
    for (const text of [allText(records), docx.xml]) {
      assert.ok(text.includes('HAN_KENMERK_WAARDE'));
      assert.ok(text.includes('Verwerking feedback'));
      assert.ok(text.includes('Weekreflectie persoonlijk'));
      assert.ok(text.includes('Bronnenlijst'));
    }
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
