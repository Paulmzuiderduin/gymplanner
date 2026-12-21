import { jsPDF } from 'jspdf';
import { getPlattegrondViewBox, renderPlattegrondToPng } from '../plattegrond/svgExport.js';
import {
  getSectionPlacements,
  getFormatConfig,
  getSvsCriteria,
  getKernArrangementen,
  getOnderwijsTypeOption,
  normalizeLvf,
} from './lvfDataModel.js';
import { venueLookup, VENUE_TEMPLATES } from '../plattegrond/venueLines.js';
import { inventoryLookup } from '../inventory.js';
import {
  PdfTableLayout,
  cleanPdfText,
  isPngDataUrl,
  normalizeImageAspectRatio,
  STROM_LETTERS,
} from './lvfPdfLayout.js';
import { registerPdfFonts } from './lvfPdfFonts.js';

/**
 * LVF PDF export.
 *
 * The document is built as tables, just like the DOCX export. PdfTableLayout
 * takes care of wrapping, row heights and page breaks so long LVF text does
 * not disappear below the page boundary.
 */

const COLS_HEADER = [4140, 1138, 1272, 4082];
const COLS_PHASE = [2978, 599, 3401, 3654];
const COLS_KERN = [738, 2240, 566, 3544, 3544];
const COLS_FULL = [1];

const text = (value, options = {}) => ({ type: 'text', text: value, ...options });
const labelValue = (label, value, options = {}) => ({ type: 'labelValue', label, value, ...options });
const space = (height = 1) => ({ type: 'space', height });
const cell = (paragraphs, span = 1, options = {}) => ({ span, paragraphs, ...options });
const row = (...cells) => ({ cells });

const sectionTextColor = (config) => {
  if (String(config?.accentColor || '').toUpperCase() === '#FFFF00') return '#000000';
  return config?.accentTextRgb || '#FFFFFF';
};

const metaValueText = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object' && !Array.isArray(value)) {
    return Object.entries(value)
      .map(([key, entry]) => `${key}: ${cleanPdfText(entry)}`)
      .filter((entry) => !entry.endsWith(': '))
      .join('\n');
  }
  return cleanPdfText(value);
};

// Keep this alias order in sync with lvfExportDocx.js.
const getMetaKenmerken = (meta) => {
  for (const key of ['kennis', 'kenmerk', 'kenmerken']) {
    const value = metaValueText(meta?.[key]);
    if (value) return value;
  }
  return '';
};

const getLeerlijnSelection = (lvf, config) => {
  const leerlijn = lvf.leerlijnEnBeweegdoel || {};
  const selected = getOnderwijsTypeOption(config, leerlijn.onderwijsType);
  return {
    label: selected?.label || leerlijn.onderwijsType || '',
    isPO: selected?.id === 'PO',
    poValue: selected?.id === 'PO' ? leerlijn.leerlijnPO : '',
    voValue: selected?.id === 'VO' ? leerlijn.leerlijnVO : '',
  };
};

const sectionRow = (label, config, span) => row(
  cell(
    [text(label, { size: 11, bold: true, color: sectionTextColor(config) })],
    span,
    { shading: config?.accentColor || '#1E293B', paddingY: 1.5 },
  ),
);

const subHeaderRow = (label, span) => row(
  cell(
    [text(label, { size: 10, bold: true, color: '#333333' })],
    span,
    { shading: '#F2F2F2', paddingY: 1.2 },
  ),
);

const stromParagraph = (strom, title) => ({
  type: 'prefixed',
  title,
  size: 10,
  items: STROM_LETTERS.map(({ key, letter }) => ({
    prefix: `${letter}: `,
    value: strom?.[key],
    size: 9,
  })),
  footnote: 'Omschrijf alleen de gebruikte letter',
  footnoteSize: 7,
});

const beweegaanwijzingenParagraphs = (didactiek) => {
  const aanwijzingen = (didactiek?.beweegaanwijzingen || [])
    .map((value) => cleanPdfText(value))
    .filter(Boolean);
  const paragraphs = [
    text('Didactiek; Wat doet de docent?', { size: 10, bold: true, color: '#333333', after: 1.2 }),
    text('Beweegaanwijzingen', { size: 9, bold: true, color: '#444444', after: 0.7 }),
  ];
  if (aanwijzingen.length > 0) {
    aanwijzingen.forEach((value) => {
      paragraphs.push(text(value, { size: 9, prefix: '• ', prefixBold: false, after: 0.5 }));
    });
  } else {
    for (let index = 0; index < 5; index += 1) {
      paragraphs.push(text('—', { size: 9, color: '#CCCCCC', after: 0.5 }));
    }
  }
  return paragraphs;
};

const didactiekRow = (didactiek, didactiekSpan, stromSpan) => row(
  cell(beweegaanwijzingenParagraphs(didactiek), didactiekSpan),
  cell([stromParagraph(didactiek?.makkelijker, 'Maak de activiteit makkelijker')], stromSpan),
  cell([stromParagraph(didactiek?.moeilijker, 'Maak de activiteit moeilijker')], stromSpan),
);

const activityRows = (activiteit, totalCols) => [
  subHeaderRow('Activiteit en methodiek; Wat doet de leerling?', totalCols),
  row(cell([labelValue('Leertaak:', activiteit?.leertaak)], totalCols)),
  row(cell([labelValue('Aandachtspunten:', activiteit?.aandachtspunten)], totalCols)),
  row(cell([labelValue('(Spel)regels:', activiteit?.spelregels)], totalCols)),
];

const arrangementRows = (arrangement, totalCols) => [
  row(cell([text(arrangement.label, { size: 10, bold: true, color: '#333333' })], totalCols, {
    shading: '#FAFAFA',
  })),
  row(cell([labelValue('Leertaak:', arrangement.leertaak)], totalCols)),
  row(cell([labelValue('Aandachtspunten:', arrangement.aandachtspunten)], totalCols)),
  row(cell([labelValue('(Spel)regels:', arrangement.spelregels)], totalCols)),
];

const buildHeaderTable = (lvf, config) => {
  const l = lvf.leerlijnEnBeweegdoel || {};
  const rows = [
    row(
      cell([labelValue('Naam Student:', lvf.meta?.studentName)], 1),
      cell([labelValue('LVF voor klas:', lvf.meta?.classLabel)], 2),
      cell([labelValue('Datum les:', lvf.meta?.lessonDate)], 1),
    ),
    row(
      cell([labelValue('Verschijningsvorm:', lvf.meta?.verschijningsvorm)], 2),
      cell([labelValue('Didactische rol:', lvf.meta?.didactischeRol)], 2),
    ),
    sectionRow('Kenmerken Verschijningsvormen', config, 4),
  ];

  const kenmerken = getMetaKenmerken(lvf.meta);
  if (cleanPdfText(kenmerken)) {
    rows.push(row(cell([text(kenmerken, { size: 9 })], 4)));
  }

  const leerlijnSelection = getLeerlijnSelection(lvf, config);
  rows.push(
    sectionRow('Leerlijn en beweegdoel', config, 4),
    row(cell([labelValue('Onderwijstype:', leerlijnSelection.label)], 4)),
    row(
      cell([labelValue(config.leerlijnPOLabel || 'Leerlijn Primair/Speciaal onderwijs', leerlijnSelection.poValue)], 2),
      cell([labelValue(`${config.leerlijnVOLabel || 'Leerlijn'}:`, leerlijnSelection.voValue)], 2),
    ),
  );

  const beweegdoelParagraphs = [text('Beweegdoel:', { size: 10, bold: true, color: '#444444', after: 1.2 })];
  if (config.beweegdoelDifferentiated) {
    beweegdoelParagraphs.push(
      labelValue('Onder gemiddelde beweger:', l.beweegdoel?.onderGemiddelde),
      labelValue('Gemiddelde beweger:', l.beweegdoel?.gemiddelde),
      labelValue('Boven gemiddelde beweger:', l.beweegdoel?.bovenGemiddelde),
    );
  } else {
    beweegdoelParagraphs.push(labelValue('', typeof l.beweegdoel === 'string' ? l.beweegdoel : l.beweegdoel?.gemiddelde));
  }
  rows.push(row(cell(beweegdoelParagraphs, 4)));

  if (config.hasDoeldomein) {
    rows.push(row(cell([labelValue('Doelstelling doeldomein:', l.doelstellingDoeldomein)], 4)));
  }

  return { columns: COLS_HEADER, rows };
};

const buildVerantwoordingTable = (lvf, config) => {
  if (!lvf.verantwoording) return null;
  return {
    columns: COLS_FULL,
    rows: [
      sectionRow('Verantwoording keuzes', config, 1),
      row(cell([
        labelValue('Verantwoording doelen:', lvf.verantwoording.doelen),
        labelValue('Verantwoording verschijningsvorm:', lvf.verantwoording.verschijningsvorm),
        labelValue('Verantwoording handelen tijdens de les, pedagogisch/vakdidactisch/vakinhoudelijk:', lvf.verantwoording.handelen),
        labelValue('Verantwoording keuzes t.a.v. opbouw/samenhang lesonderdelen:', lvf.verantwoording.opbouw),
      ], 1)),
    ],
  };
};

const collectMaterials = (placements) => {
  const usedItems = new Map();
  const aggregated = new Map();
  placements.forEach((placement) => {
    const item = inventoryLookup[placement.inventoryItemId];
    if (!item) return;
    if (!usedItems.has(item.id)) usedItems.set(item.id, item);
    const existing = aggregated.get(item.id);
    if (existing) existing.quantity += placement.quantity || 1;
    else aggregated.set(item.id, { item, quantity: placement.quantity || 1 });
  });
  return { usedItems, aggregated };
};

const buildOrganisatieRows = async (
  lesson,
  sectionKey,
  venue,
  venueDimensions,
  labelSpan,
  imageSpan,
  totalCols,
  renderPlattegrond,
) => {
  const placements = getSectionPlacements(lesson, sectionKey) || [];
  const customPlattegrond = lesson?.lvf?.[sectionKey]?.organisatie?.customPlattegrond;
  const hasCustomPlattegrond = isPngDataUrl(customPlattegrond?.dataUrl)
    && Number(customPlattegrond?.width) > 0
    && Number(customPlattegrond?.height) > 0;
  if (placements.length === 0 && !hasCustomPlattegrond) {
    return [row(cell([
      text('Geen materialen geplaatst voor deze fase.', { size: 9, italic: true, color: '#999999' }),
    ], totalCols))];
  }

  let pngDataUrl = null;
  let aspectRatio = 1;
  if (hasCustomPlattegrond) {
    pngDataUrl = customPlattegrond.dataUrl;
    aspectRatio = normalizeImageAspectRatio(
      Number(customPlattegrond.height) / Number(customPlattegrond.width),
    );
  } else {
    try {
      const viewBox = getPlattegrondViewBox({
        venue,
        venueDimensions,
        activeLineModes: lesson.activeLineModes,
      });
      pngDataUrl = await renderPlattegrond({
        venue,
        venueDimensions,
        placements,
        inventoryLookup,
        width: 1000,
        activeLineModes: lesson.activeLineModes,
        floorColor: lesson.floorColor,
      });
      aspectRatio = normalizeImageAspectRatio(viewBox.height / viewBox.width);
    } catch (error) {
      console.error('Failed to render plattegrond for PDF:', error);
    }
  }

  let imageParagraph;
  if (isPngDataUrl(pngDataUrl)) {
    imageParagraph = {
      type: 'image',
      dataUrl: pngDataUrl,
      aspectRatio,
      widthMm: 400 / 96 * 25.4,
      maxHeightMm: 900 / 96 * 25.4,
      align: 'center',
    };
  } else {
    imageParagraph = text('[Plattegrond kon niet worden gegenereerd]', {
      size: 9,
      color: '#CC0000',
    });
  }

  const rows = [row(
    cell([
      text('Organisatie:', { size: 10, bold: true, color: '#444444' }),
      text('Plaats hiernaast de organisatietekening en hieronder de legenda en materialen.', {
        size: 8,
        italic: true,
        color: '#666666',
        after: 1.2,
      }),
      text(hasCustomPlattegrond
        ? `Eigen upload: ${customPlattegrond.fileName || 'eigen-plattegrond.png'}`
        : `Schaal: ${venueDimensions.width} × ${venueDimensions.height} meter`, {
        size: 7,
        italic: true,
        color: '#999999',
      }),
    ], labelSpan),
    cell([imageParagraph], imageSpan),
  )];

  if (placements.length > 0) {
    const { usedItems, aggregated } = collectMaterials(placements);
    const legendaParagraphs = [
      text('Legenda:', { size: 9, bold: true, color: '#444444', after: 0.7 }),
      ...[...usedItems.values()].map((item) => text(item.nameNl, {
        size: 8,
        prefix: '• ',
        prefixBold: false,
        after: 0.4,
      })),
    ];
    const materialenParagraphs = [
      text('Materialen:', { size: 9, bold: true, color: '#444444', after: 0.7 }),
      ...[...aggregated.values()]
        .sort((a, b) => a.item.nameNl.localeCompare(b.item.nameNl, 'nl'))
        .map(({ item, quantity }) => text(`${item.nameNl} — ${quantity}×`, { size: 8, after: 0.4 })),
    ];
    const halfSpan = Math.floor(totalCols / 2);
    rows.push(row(
      cell(legendaParagraphs, halfSpan),
      cell(materialenParagraphs, totalCols - halfSpan),
    ));
  }
  return rows;
};

const buildPhaseTable = async (
  lvf,
  lesson,
  phaseKey,
  phaseLabel,
  venue,
  venueDimensions,
  config,
  renderPlattegrond,
) => {
  const phase = lvf[phaseKey] || {};
  const totalCols = 4;
  const rows = [sectionRow(`${phaseLabel}:`, config, totalCols)];
  rows.push(...await buildOrganisatieRows(
    lesson,
    phaseKey,
    venue,
    venueDimensions,
    1,
    3,
    totalCols,
    renderPlattegrond,
  ));
  if (cleanPdfText(phase.organisatie?.notities)) {
    rows.push(row(cell([labelValue('Notities:', phase.organisatie.notities)], totalCols)));
  }
  rows.push(...activityRows(phase.activiteitMethodiek || {}, totalCols));
  rows.push(didactiekRow(phase.didactiek || {}, 2, 1));
  return { columns: COLS_PHASE, rows };
};

const buildKernTable = async (
  lvf,
  lesson,
  venue,
  venueDimensions,
  config,
  renderPlattegrond,
) => {
  const kern = lvf.kern || {};
  const simple = config.kernType === 'simple';
  // N1 uses the same four-column phase grid as Inleiding/Afsluiting in the
  // HAN source document. Split kern remains the five-column layout.
  const totalCols = simple ? 4 : 5;
  const columns = simple ? COLS_PHASE : COLS_KERN;
  const rows = [sectionRow('Kern:', config, totalCols)];
  rows.push(...await buildOrganisatieRows(
    lesson,
    'kern',
    venue,
    venueDimensions,
    simple ? 1 : 2,
    3,
    totalCols,
    renderPlattegrond,
  ));

  if (cleanPdfText(kern.organisatie?.notities)) {
    rows.push(row(cell([labelValue('Notities:', kern.organisatie.notities)], totalCols)));
  }

  const arrangementen = getKernArrangementen(kern);
  const didactiekSpan = simple ? 2 : 3;
  if (simple) {
    rows.push(subHeaderRow('Activiteit en methodiek; Wat doet de leerling?', totalCols));
    arrangementen.forEach((arrangement) => rows.push(...arrangementRows(arrangement, totalCols)));
    rows.push(didactiekRow(kern.didactiek || {}, didactiekSpan, 1));
  } else {
    rows.push(subHeaderRow('Instructiekern — Activiteit en methodiek', totalCols));
    arrangementen.forEach((arrangement) => rows.push(...arrangementRows(arrangement, totalCols)));
    rows.push(didactiekRow(kern.instructiekern?.didactiek || {}, didactiekSpan, 1));

    (kern.belevingskernen || []).forEach((belevingskern) => {
      rows.push(subHeaderRow(`${belevingskern.label} — Activiteit en methodiek`, totalCols));
      rows.push(row(cell([labelValue('Leertaak:', belevingskern.activiteitMethodiek?.leertaak)], totalCols)));
      rows.push(row(cell([labelValue('Aandachtspunten:', belevingskern.activiteitMethodiek?.aandachtspunten)], totalCols)));
      rows.push(row(cell([labelValue('(Spel)regels:', belevingskern.activiteitMethodiek?.spelregels)], totalCols)));
      rows.push(didactiekRow(belevingskern.didactiek || {}, didactiekSpan, 1));
    });
  }
  return { columns, rows };
};

const buildPersoonlijkFeedbackTable = (lvf, config) => {
  const svsCriteria = getSvsCriteria(lvf.format);
  const beroepsbekwaamheid = svsCriteria.find(
    (criterion) => criterion.id === lvf.persoonlijkDoel?.beroepsbekwaamheidId,
  );
  const personalParagraphs = [];
  if (beroepsbekwaamheid) {
    personalParagraphs.push(
      labelValue('Beroepsbekwaamheid:', beroepsbekwaamheid.naam),
      labelValue('Dimensie:', beroepsbekwaamheid.dimensie),
    );
  }
  personalParagraphs.push(
    labelValue('Criterium:', lvf.persoonlijkDoel?.criterium),
    labelValue('Beschrijving:', lvf.persoonlijkDoel?.beschrijving),
  );

  const feedbackParagraphs = [
    labelValue('Verwerking feedback werkplekbegeleider en/of stagebezoek HAN-docent:', lvf.feedback?.feedbackText),
    labelValue('Reflectiemodel:', lvf.weekreflectie?.reflectiemodel),
    labelValue('Weekreflectie persoonlijk doel:', lvf.weekreflectie?.reflectieText),
  ];
  const bronnen = (lvf.bronnenlijst?.bronnen || []).map(cleanPdfText).filter(Boolean);
  feedbackParagraphs.push(text('Bronnenlijst:', { size: 10, bold: true, color: '#444444', after: 0.7 }));
  if (bronnen.length === 0) {
    feedbackParagraphs.push(text('—', { size: 9, color: '#999999' }));
  } else {
    bronnen.forEach((bron) => feedbackParagraphs.push(text(bron, {
      size: 9,
      prefix: '• ',
      prefixBold: false,
      after: 0.4,
    })));
  }

  return {
    columns: COLS_FULL,
    rows: [
      sectionRow('Persoonlijk doel', config, 1),
      row(cell(personalParagraphs, 1)),
      sectionRow('Feedback en reflectie', config, 1),
      row(cell(feedbackParagraphs, 1)),
    ],
  };
};

const filenameFor = (lesson, lvf) => {
  const safeName = cleanPdfText(lesson.title)
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'les';
  const rawDate = String(lvf.meta?.lessonDate || '');
  const date = /^\d{4}-\d{2}-\d{2}/.test(rawDate) ? rawDate.slice(0, 10) : 'concept';
  return `LVF-${safeName}-${date}.pdf`;
};

/**
 * Build a jsPDF document without saving it. This is intentionally exported so
 * tests can inspect pages and coordinates without a browser download.
 */
export const buildLvfPdf = async ({
  lesson,
  lvf: rawLvf,
  renderPlattegrond = renderPlattegrondToPng,
  pdf: providedPdf = null,
  fontLoader,
}) => {
  const lvf = normalizeLvf(rawLvf);
  // Placement helpers read from lesson.lvf; use the normalized copy so legacy
  // or partial input cannot bypass normalization during export.
  const normalizedLesson = { ...lesson, lvf };
  const pdf = providedPdf || new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: false });
  let fontFamily = 'helvetica';
  try {
    fontFamily = await registerPdfFonts(pdf, fontLoader);
  } catch (error) {
    console.warn('PDF Unicode fonts could not be loaded; using Helvetica fallback.', error);
  }
  const config = getFormatConfig(lvf.format);
  const layout = new PdfTableLayout(pdf, { config, fontFamily });
  const venue = venueLookup[lesson.venueTemplateId] || VENUE_TEMPLATES[0];
  const venueDimensions = lesson.venueDimensions || venue.defaultDimensions;
  const warnings = [];
  const renderWithWarnings = async (...args) => {
    try {
      const result = await renderPlattegrond(...args);
      if (!isPngDataUrl(result)) {
        warnings.push('Een plattegrond was ongeldig en is als plaatsaanduiding opgenomen.');
      }
      return result;
    } catch (error) {
      warnings.push('Een plattegrond kon niet worden gegenereerd en is als plaatsaanduiding opgenomen.');
      throw error;
    }
  };

  layout.addTitle('Lesvoorbereidingsformulier');
  layout.addSubtitle(lvf.formatLabel || config.label);
  layout.addText(lesson.title, { size: 10, bold: true, color: '#1E293B', after: 3 });

  const tables = [buildHeaderTable(lvf, config)];
  if (config.hasVerantwoording) {
    const verantwoording = buildVerantwoordingTable(lvf, config);
    if (verantwoording) tables.push(verantwoording);
  }
  tables.push(await buildPhaseTable(
    lvf, normalizedLesson, 'inleiding', 'Inleiding', venue, venueDimensions, config, renderWithWarnings,
  ));
  tables.push(await buildKernTable(
    lvf, normalizedLesson, venue, venueDimensions, config, renderWithWarnings,
  ));
  tables.push(await buildPhaseTable(
    lvf, normalizedLesson, 'afsluiting', 'Afsluiting', venue, venueDimensions, config, renderWithWarnings,
  ));
  tables.push(buildPersoonlijkFeedbackTable(lvf, config));

  tables.forEach((table, index) => {
    layout.addTable(table);
    if (index < tables.length - 1) layout.addSpacer(3);
  });

  layout.addFooter(`${cleanPdfText(lvf.meta?.studentName) || 'LVF'} — ${cleanPdfText(lesson.title)}`);
  pdf.__lvfWarnings = warnings;
  return pdf;
};

export const exportLvfAsPdf = async (options) => {
  const lvf = normalizeLvf(options.lvf);
  const pdf = await buildLvfPdf({ ...options, lvf });
  pdf.save(filenameFor(options.lesson, lvf));
  return { warnings: pdf.__lvfWarnings || [] };
};

export const exportOverzichtstekeningAsPng = async ({
  lesson,
  sectionKey = 'kern',
  filename = 'overzichtstekening',
}) => {
  const venue = venueLookup[lesson.venueTemplateId] || VENUE_TEMPLATES[0];
  const venueDimensions = lesson.venueDimensions || venue.defaultDimensions;
  const lvf = normalizeLvf(lesson.lvf);
  const placements = getSectionPlacements({ ...lesson, lvf }, sectionKey);
  const dataUrl = await renderPlattegrondToPng({
    venue,
    venueDimensions,
    placements,
    inventoryLookup,
    width: 1200,
    activeLineModes: lesson.activeLineModes,
    floorColor: lesson.floorColor,
  });
  const link = document.createElement('a');
  link.download = `${filename}.png`;
  link.href = dataUrl;
  link.click();
};
