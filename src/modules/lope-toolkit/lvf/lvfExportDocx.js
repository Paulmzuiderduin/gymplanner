/**
 * LVF DOCX export — genereert een .docx in het exacte HAN ALO format.
 *
 * Nabootst de originele LVF-documenten (bronnen han/*.docx) qua tabelstructuur:
 * - Header: Naam/Klas/Datum naast elkaar in 1 rij, VV/Rol in volgende rij
 * - Beweegdoelen: alle 3 niveaus als paragrafen in ÉÉN cel (niet aparte rijen)
 * - Didactiek: 3 kolommen naast elkaar (Didactiek | Maak makkelijker | Maak moeilijker)
 * - STROM: verticaal binnen elke kolom (S:/T:/R:/O:/O:/M: als paragrafen)
 * - Organisatie: label-kolom + plattegrond-afbeelding naast elkaar
 * - Legenda en Materialen: naast elkaar in 2 kolommen
 *
 * Accentkleuren (uit originele docx celachtergronden):
 * - N1: 6EF62A (groen), N2: FFFF00 (geel), N3: E50056 (pink), N4: 00B0F0 (cyaan)
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  CarriageReturn,
  Footer,
  PageNumber,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  ImageRun,
  ShadingType,
  VerticalAlign,
} from 'docx';
import { getPlattegrondViewBox, renderPlattegrondToPng } from '../plattegrond/svgExport.js';
import {
  getSectionPlacements,
  getFormatConfig,
  getSvsCriteria,
  getKernArrangementen,
  getOnderwijsTypeOption,
  normalizeLvf,
  STROM_LETTERS,
} from './lvfDataModel.js';
import { venueLookup, VENUE_TEMPLATES } from '../plattegrond/venueLines.js';
import { inventoryLookup } from '../inventory.js';
import {
  fitImageToPixelBox,
  isPngDataUrl,
  normalizeImageAspectRatio,
} from './lvfPdfLayout.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const cleanText = (v) => (v === null || v === undefined
  ? ''
  : String(v)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '')
    .trim());
const hex = (h) => (h || '').replace('#', '').toUpperCase();

const metaValueText = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object' && !Array.isArray(value)) {
    return Object.entries(value)
      .map(([key, entry]) => `${key}: ${cleanText(entry)}`)
      .filter((entry) => !entry.endsWith(': '))
      .join('\n');
  }
  return cleanText(value);
};

// Keep this alias order in sync with lvfExport.js.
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

/** Create a TextRun with real Word line breaks instead of literal newlines. */
const textRun = (value, options = {}) => {
  const clean = cleanText(value);
  if (!clean.includes('\n')) return new TextRun({ ...options, text: clean });
  const { text: ignoredText, ...runOptions } = options;
  return new TextRun({
    ...runOptions,
    children: clean.split('\n').flatMap((part, index) => (
      index === 0 ? [part] : [new CarriageReturn(), part]
    )),
  });
};

/** Converteer RGB-array [r,g,b] naar 6-cijfer hex zonder # (voor docx TextRun.color) */
const rgbToHex = (rgb) => {
  if (!Array.isArray(rgb) || rgb.length < 3) return '000000';
  return rgb
    .slice(0, 3)
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
};

const dataUrlToBase64 = (dataUrl) => {
  if (!isPngDataUrl(dataUrl)) return null;
  const match = dataUrl.match(/^data:image\/png;base64,(.+)$/);
  return match ? match[1] : null;
};

const base64ToUint8Array = (base64) => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

// ---------------------------------------------------------------------------
// Style constants — gebaseerd op originele HAN docx (totale breedte 10632 dxa)
// ---------------------------------------------------------------------------

const PAGE_MARGIN = 720;
const PAGE_WIDTH_DXA = 11906;
const PAGE_HEIGHT_DXA = 16838;
const ORIGINAL_CONTENT_WIDTH = 10632;
const CONTENT_WIDTH = PAGE_WIDTH_DXA - PAGE_MARGIN * 2;
const fitColumns = (columns) => columns.map((value) =>
  Math.round(value * CONTENT_WIDTH / ORIGINAL_CONTENT_WIDTH));

// Kolombreedtes per tabeltype (uit originele docx tblGrid)
const COLS_HEADER = [4140, 1138, 1272, 4082];       // Tabel 1: Algemene gegevens
const COLS_PHASE = [2978, 599, 3401, 3654];          // Tabel 2/5: Inleiding/Afsluiting
const COLS_KERN = [738, 2240, 566, 3544, 3544];      // Tabel 3: Kern
const COLS_FULL = [10632];                            // Tabel 6: Persoonlijk doel/Feedback

const BORDER_NONE = {
  top: { style: BorderStyle.NONE },
  bottom: { style: BorderStyle.NONE },
  left: { style: BorderStyle.NONE },
  right: { style: BorderStyle.NONE },
};

const CELL_MARGINS = { top: 40, bottom: 40, left: 120, right: 120 };

// ---------------------------------------------------------------------------
// Cel-builders
// ---------------------------------------------------------------------------

/** Sectiekop met accentachtergrond over volle breedte */
const sectionHeaderCell = (text, config, columnSpan) => {
  const accentText = config.accentTextRgb ? rgbToHex(config.accentTextRgb) : 'FFFFFF';
  return new TableCell({
    shading: { type: ShadingType.CLEAR, fill: hex(config.accentColor), color: 'auto' },
    borders: BORDER_NONE,
    columnSpan,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [
      new Paragraph({
        children: [
          textRun(text, { bold: true, size: 22, color: hex(config.accentColor) === 'FFFF00' ? '000000' : accentText }),
        ],
      }),
    ],
  });
};

/** Subkop-cel (grijze achtergrond) */
const subHeaderCell = (text, columnSpan) =>
  new TableCell({
    borders: BORDER_NONE,
    columnSpan,
    shading: { type: ShadingType.CLEAR, fill: 'F2F2F2', color: 'auto' },
    margins: CELL_MARGINS,
    children: [
      new Paragraph({
        children: [textRun(text, { bold: true, size: 20, color: '333333' })],
      }),
    ],
  });

/** Label-cel (vetgedrukt label) */
const labelCell = (text, columnSpan = 1) =>
  new TableCell({
    borders: BORDER_NONE,
    columnSpan,
    verticalAlign: VerticalAlign.TOP,
    margins: CELL_MARGINS,
    children: [
      new Paragraph({
        children: [textRun(text, { bold: true, size: 20, color: '444444' })],
      }),
    ],
  });

/** Waarde-cel (normale tekst) */
const valueCell = (text, columnSpan = 1) =>
  new TableCell({
    borders: BORDER_NONE,
    columnSpan,
    verticalAlign: VerticalAlign.TOP,
    margins: CELL_MARGINS,
    children: [
      new Paragraph({
        children: [
          textRun(cleanText(text) || '—', { size: 20, color: '222222' }),
        ],
      }),
    ],
  });

/** Cel met meerdere paragrafen (voor beweegdoelen, STROM, etc.) */
const multiParagraphCell = (paragraphs, columnSpan = 1, options = {}) =>
  new TableCell({
    borders: BORDER_NONE,
    columnSpan,
    verticalAlign: VerticalAlign.TOP,
    margins: CELL_MARGINS,
    shading: options.shading,
    children: paragraphs,
  });

/** Bouw een label+waarde paragrafenpaar binnen één cel */
const labelValueParagraph = (label, value) => [
  new Paragraph({
    children: [textRun(label, { bold: true, size: 20, color: '444444' })],
    spacing: { after: 40 },
  }),
  new Paragraph({
    children: [textRun(cleanText(value) || '—', { size: 20, color: '222222' })],
    spacing: { after: 120 },
  }),
];

/** Bouw STROM-paragrafen voor één kolom (makkelijker of moeilijker) */
const buildStromParagraphs = (strom, title) => {
  const paras = [
    new Paragraph({
      children: [textRun(title, { bold: true, size: 20, color: '333333' })],
      spacing: { after: 80 },
    }),
  ];
  for (const { key, letter } of STROM_LETTERS) {
    const value = cleanText(strom?.[key]);
    paras.push(
      new Paragraph({
        children: [
          new TextRun({ text: `${letter}: `, bold: true, size: 18, color: '444444' }),
          textRun(value || '—', { size: 18, color: value ? '222222' : '999999' }),
        ],
        spacing: { after: 40 },
      })
    );
  }
  paras.push(
    new Paragraph({
      children: [
        new TextRun({ text: 'Omschrijf alleen de gebruikte letter', size: 14, color: '999999', italics: true }),
      ],
      spacing: { before: 80 },
    })
  );
  return paras;
};

/** Bouw beweegaanwijzingen-paragrafen */
const buildBeweegaanwijzingenParagraphs = (didactiek) => {
  const aanwijzingen = (didactiek.beweegaanwijzingen || []).filter((a) => cleanText(a));
  const paras = [
    new Paragraph({
      children: [new TextRun({ text: 'Didactiek; Wat doet de docent?', bold: true, size: 20, color: '333333' })],
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Beweegaanwijzingen', bold: true, size: 18, color: '444444' })],
      spacing: { after: 40 },
    }),
  ];
  if (aanwijzingen.length > 0) {
    aanwijzingen.forEach((a) => {
      paras.push(
        new Paragraph({
          children: [textRun(`• ${a}`, { size: 18, color: '222222' })],
          spacing: { after: 40 },
        })
      );
    });
  } else {
    for (let i = 0; i < 5; i++) {
      paras.push(
        new Paragraph({
          children: [new TextRun({ text: '—', size: 18, color: 'CCCCCC' })],
          spacing: { after: 40 },
        })
      );
    }
  }
  return paras;
};

// ---------------------------------------------------------------------------
// Tabel-builders — volg de originele HAN-structuur
// ---------------------------------------------------------------------------

/**
 * TABEL 1 — Header / Algemene gegevens
 * Structuur: Naam/Klas/Datum naast elkaar, VV/Rol naast elkaar,
 * Kenmerken header, Leerlijn header, Leerlijnen naast elkaar,
 * Beweegdoelen in ÉÉN cel als paragrafen
 */
const buildHeaderTable = (lvf, config) => {
  const l = lvf.leerlijnEnBeweegdoel;
  const rows = [];

  // Rij 1: Naam Student | LVF voor klas (span 2) | Datum les
  rows.push(
    new TableRow({
      children: [
        multiParagraphCell(labelValueParagraph('Naam Student:', lvf.meta.studentName), 1),
        multiParagraphCell(labelValueParagraph('LVF voor klas:', lvf.meta.classLabel), 2),
        multiParagraphCell(labelValueParagraph('Datum les:', lvf.meta.lessonDate), 1),
      ],
    })
  );

  // Rij 2: Verschijningsvorm (span 2) | Didactische rol (span 2)
  rows.push(
    new TableRow({
      children: [
        multiParagraphCell(labelValueParagraph('Verschijningsvorm:', lvf.meta.verschijningsvorm), 2),
        multiParagraphCell(labelValueParagraph('Didactische rol:', lvf.meta.didactischeRol), 2),
      ],
    })
  );

  // Rij 3: Kenmerken Verschijningsvormen (header, span 4)
  rows.push(
    new TableRow({
      children: [sectionHeaderCell('Kenmerken Verschijningsvormen', config, 4)],
    })
  );

  const kenmerken = getMetaKenmerken(lvf.meta);
  if (cleanText(kenmerken)) {
    rows.push(
      new TableRow({
        children: [valueCell(kenmerken, 4)],
      })
    );
  }

  // Rij 4: Leerlijn en beweegdoel (header, span 4)
  rows.push(
    new TableRow({
      children: [sectionHeaderCell('Leerlijn en beweegdoel', config, 4)],
    })
  );

  // Rij 5: gekozen onderwijstype en alleen de leerlijn van dat type.
  const leerlijnSelection = getLeerlijnSelection(lvf, config);
  rows.push(
    new TableRow({
      children: [
        multiParagraphCell(labelValueParagraph('Onderwijstype:', leerlijnSelection.label), 4),
      ],
    })
  );
  rows.push(
    new TableRow({
      children: [
        multiParagraphCell(
          labelValueParagraph(config.leerlijnPOLabel || 'Leerlijn Primair/Speciaal onderwijs', leerlijnSelection.poValue),
          2
        ),
        multiParagraphCell(
          labelValueParagraph(`${config.leerlijnVOLabel || 'Leerlijn'}:`, leerlijnSelection.voValue),
          2
        ),
      ],
    })
  );

  // Rij 6: Beweegdoel — ALLE niveaus in ÉÉN cel als paragrafen (span 4)
  const beweegdoelParas = [
    new Paragraph({
      children: [new TextRun({ text: 'Beweegdoel:', bold: true, size: 20, color: '444444' })],
      spacing: { after: 80 },
    }),
  ];

  if (config.beweegdoelDifferentiated) {
    beweegdoelParas.push(
      ...labelValueParagraph('Onder gemiddelde beweger:', l.beweegdoel?.onderGemiddelde),
      ...labelValueParagraph('Gemiddelde beweger:', l.beweegdoel?.gemiddelde),
      ...labelValueParagraph('Boven gemiddelde beweger:', l.beweegdoel?.bovenGemiddelde)
    );
  } else {
    beweegdoelParas.push(
      ...labelValueParagraph('', typeof l.beweegdoel === 'string' ? l.beweegdoel : l.beweegdoel?.gemiddelde)
    );
  }

  rows.push(
    new TableRow({
      children: [multiParagraphCell(beweegdoelParas, 4)],
    })
  );

  // Rij 7: Doelstelling doeldomein (span 4) — alleen als config.hasDoeldomein
  if (config.hasDoeldomein) {
    rows.push(
      new TableRow({
        children: [
          multiParagraphCell(labelValueParagraph('Doelstelling doeldomein:', l.doelstellingDoeldomein), 4),
        ],
      })
    );
  }

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: fitColumns(COLS_HEADER),
    rows,
  });
};

/**
 * Bouw organisatie-rijen: plattegrond afbeelding + legenda + materialen
 * Structuur: Organisatie label (span) | afbeelding, dan Legenda | Materialen naast elkaar
 */
const buildOrganisatieRows = async (lesson, sectionKey, venue, venueDimensions, labelSpan, imageSpan, totalCols, renderPlattegrond = renderPlattegrondToPng, columns = null) => {
  const rows = [];
  const placements = getSectionPlacements(lesson, sectionKey);
  const customPlattegrond = lesson?.lvf?.[sectionKey]?.organisatie?.customPlattegrond;
  const hasCustomPlattegrond = isPngDataUrl(customPlattegrond?.dataUrl)
    && Number(customPlattegrond?.width) > 0
    && Number(customPlattegrond?.height) > 0;

  if (placements.length === 0 && !hasCustomPlattegrond) {
    rows.push(
      new TableRow({
        children: [
          new TableCell({
            columnSpan: totalCols,
            borders: BORDER_NONE,
            margins: CELL_MARGINS,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Geen materialen geplaatst voor deze fase.', size: 18, color: '999999', italics: true }),
                ],
              }),
            ],
          }),
        ],
      })
    );
    return rows;
  }

  // Een eigen upload heeft voorrang op de gegenereerde plattegrond.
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
      console.error('Failed to render plattegrond for docx:', error);
    }
  }

  let imageCell;
  const base64 = dataUrlToBase64(pngDataUrl);
  if (base64) {
    const imageBytes = base64ToUint8Array(base64);
    const scaledColumns = columns
      ? fitColumns(columns)
      : Array.from({ length: totalCols }, () => CONTENT_WIDTH / totalCols);
    const imageCellDxA = scaledColumns
      .slice(labelSpan, labelSpan + imageSpan)
      .reduce((total, value) => total + value, 0);
    const availableImageWidth = Number.isFinite(imageCellDxA)
      ? Math.max(1, imageCellDxA - 240)
      : 1;
    const maxImageWidthPx = Math.max(1, Math.floor(availableImageWidth / 1440 * 96));
    const { width: imgWidth, height: imgHeight } = fitImageToPixelBox({
      preferredWidthPx: 400,
      aspectRatio,
      maxWidthPx: maxImageWidthPx,
      maxHeightPx: 900,
    });

    imageCell = new TableCell({
      columnSpan: imageSpan,
      borders: BORDER_NONE,
      margins: CELL_MARGINS,
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new ImageRun({
              data: imageBytes,
              transformation: { width: imgWidth, height: imgHeight },
            }),
          ],
        }),
      ],
    });
  }

  if (!imageCell) {
    imageCell = new TableCell({
      columnSpan: imageSpan,
      borders: BORDER_NONE,
      margins: CELL_MARGINS,
      children: [
        new Paragraph({
          children: [new TextRun({ text: '[Plattegrond kon niet worden gegenereerd]', size: 18, color: 'CC0000' })],
        }),
      ],
    });
  }

  // Rij: Organisatie label | plattegrond afbeelding
  rows.push(
    new TableRow({
      children: [
        new TableCell({
          columnSpan: labelSpan,
          borders: BORDER_NONE,
          margins: CELL_MARGINS,
          verticalAlign: VerticalAlign.TOP,
          children: [
            new Paragraph({
              children: [new TextRun({ text: 'Organisatie:', bold: true, size: 20, color: '444444' })],
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Plaats hiernaast de organisatietekening en hieronder de legenda en materialen.`,
                  size: 16,
                  color: '666666',
                  italics: true,
                }),
              ],
              spacing: { before: 40 },
            }),
            new Paragraph({
              children: [
                textRun(hasCustomPlattegrond
                  ? `Eigen upload: ${customPlattegrond.fileName || 'eigen-plattegrond.png'}`
                  : `Schaal: ${venueDimensions.width} × ${venueDimensions.height} meter`, {
                  size: 14,
                  color: '999999',
                  italics: true,
                }),
              ],
              spacing: { before: 80 },
            }),
          ],
        }),
        imageCell,
      ],
    })
  );

  if (placements.length === 0) return rows;

  // Legenda + Materialen data verzamelen
  const usedItems = new Map();
  const aggregated = new Map();
  placements.forEach((p) => {
    const item = inventoryLookup[p.inventoryItemId];
    if (!item) return;
    if (!usedItems.has(item.id)) usedItems.set(item.id, item);
    const existing = aggregated.get(item.id);
    if (existing) {
      existing.quantity += p.quantity || 1;
    } else {
      aggregated.set(item.id, { item, quantity: p.quantity || 1 });
    }
  });

  // Legenda paragrafen
  const legendaParas = [
    new Paragraph({
      children: [new TextRun({ text: 'Legenda:', bold: true, size: 18, color: '444444' })],
      spacing: { after: 40 },
    }),
    ...[...usedItems.values()].map(
      (item) =>
        new Paragraph({
          children: [textRun(`• ${item.nameNl}`, { size: 16, color: '222222' })],
          spacing: { after: 20 },
        })
    ),
  ];

  // Materialen paragrafen
  const materialenParas = [
    new Paragraph({
      children: [new TextRun({ text: 'Materialen:', bold: true, size: 18, color: '444444' })],
      spacing: { after: 40 },
    }),
    ...[...aggregated.values()]
      .sort((a, b) => a.item.nameNl.localeCompare(b.item.nameNl, 'nl'))
      .map(
        ({ item, quantity }) =>
          new Paragraph({
            children: [textRun(`${item.nameNl} — ${quantity}×`, { size: 16, color: '222222' })],
            spacing: { after: 20 },
          })
      ),
  ];

  // Rij: Legenda | Materialen (naast elkaar)
  const halfSpan = Math.floor(totalCols / 2);
  const otherHalf = totalCols - halfSpan;
  rows.push(
    new TableRow({
      children: [
        multiParagraphCell(legendaParas, halfSpan),
        multiParagraphCell(materialenParas, otherHalf),
      ],
    })
  );

  return rows;
};

/**
 * Bouw didactiek-rij: 3 kolommen naast elkaar
 * [Didactiek + Beweegaanwijzingen] [Maak makkelijker S/T/R/O/O/M] [Maak moeilijker S/T/R/O/O/M]
 */
const buildDidactiekRow = (didactiek, didactiekSpan, stromSpan) => {
  return new TableRow({
    children: [
      multiParagraphCell(buildBeweegaanwijzingenParagraphs(didactiek), didactiekSpan),
      multiParagraphCell(buildStromParagraphs(didactiek.makkelijker, 'Maak de activiteit makkelijker'), stromSpan),
      multiParagraphCell(buildStromParagraphs(didactiek.moeilijker, 'Maak de activiteit moeilijker'), stromSpan),
    ],
  });
};

/**
 * Bouw activiteit & methodiek rijen (Leertaak, Aandachtspunten, Spelregels)
 */
const buildActiviteitRows = (activiteit, totalCols) => {
  return [
    new TableRow({
      children: [subHeaderCell('Activiteit en methodiek; Wat doet de leerling?', totalCols)],
    }),
    new TableRow({
      children: [multiParagraphCell(labelValueParagraph('Leertaak:', activiteit.leertaak), totalCols)],
    }),
    new TableRow({
      children: [multiParagraphCell(labelValueParagraph('Aandachtspunten:', activiteit.aandachtspunten), totalCols)],
    }),
    new TableRow({
      children: [multiParagraphCell(labelValueParagraph('(Spel)regels:', activiteit.spelregels), totalCols)],
    }),
  ];
};

/**
 * TABEL — Fase (Inleiding of Afsluiting)
 * 4 kolommen: [2978, 599, 3401, 3654]
 */
const buildPhaseTable = async (lvf, lesson, phaseKey, phaseLabel, venue, venueDimensions, config, renderPlattegrond) => {
  const phase = lvf[phaseKey];
  const totalCols = 4;
  const rows = [];

  // Sectiekop
  rows.push(
    new TableRow({
      children: [sectionHeaderCell(`${phaseLabel}:`, config, totalCols)],
    })
  );

  // Organisatie: label (span 1) | afbeelding (span 3)
  rows.push(...await buildOrganisatieRows(lesson, phaseKey, venue, venueDimensions, 1, 3, totalCols, renderPlattegrond, COLS_PHASE));

  // Notities
  if (phase.organisatie?.notities) {
    rows.push(
      new TableRow({
        children: [multiParagraphCell(labelValueParagraph('Notities:', phase.organisatie.notities), totalCols)],
      })
    );
  }

  // Activiteit en methodiek
  rows.push(...buildActiviteitRows(phase.activiteitMethodiek || {}, totalCols));

  // Didactiek: 3 kolommen [span 2, span 1, span 1]
  rows.push(buildDidactiekRow(phase.didactiek || {}, 2, 1));

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: fitColumns(COLS_PHASE),
    rows,
  });
};

/**
 * TABEL — Kern
 * 5 kolommen: [738, 2240, 566, 3544, 3544]
 */
const buildKernTable = async (lvf, lesson, venue, venueDimensions, config, renderPlattegrond) => {
  const kern = lvf.kern;
  const simple = config.kernType === 'simple';
  // N1 uses the four-column phase grid; split kern uses five columns.
  const totalCols = simple ? 4 : 5;
  const columns = simple ? COLS_PHASE : COLS_KERN;
  const didactiekSpan = simple ? 2 : 3;
  const rows = [];

  // Sectiekop
  rows.push(
    new TableRow({
      children: [sectionHeaderCell('Kern:', config, totalCols)],
    })
  );

  // Organisatie: label (span 1 voor N1, span 2 voor split) | afbeelding (span 3)
  rows.push(...await buildOrganisatieRows(lesson, 'kern', venue, venueDimensions, simple ? 1 : 2, 3, totalCols, renderPlattegrond, columns));

  if (cleanText(kern.organisatie?.notities)) {
    rows.push(
      new TableRow({
        children: [multiParagraphCell(labelValueParagraph('Notities:', kern.organisatie.notities), totalCols)],
      })
    );
  }

  const arrangementen = getKernArrangementen(kern);

  if (config.kernType === 'simple') {
    // N1: eenvoudige kern
    rows.push(
      new TableRow({
        children: [subHeaderCell('Activiteit en methodiek; Wat doet de leerling?', totalCols)],
      })
    );
    for (const arr of arrangementen) {
      rows.push(
        new TableRow({
          children: [
            new TableCell({
              columnSpan: totalCols,
              borders: BORDER_NONE,
              shading: { type: ShadingType.CLEAR, fill: 'FAFAFA', color: 'auto' },
              margins: CELL_MARGINS,
              children: [
                new Paragraph({
                  children: [textRun(arr.label, { bold: true, size: 20, color: '333333' })],
                }),
              ],
            }),
          ],
        })
      );
      rows.push(
        new TableRow({
          children: [multiParagraphCell(labelValueParagraph('Leertaak:', arr.leertaak), totalCols)],
        })
      );
      rows.push(
        new TableRow({
          children: [multiParagraphCell(labelValueParagraph('Aandachtspunten:', arr.aandachtspunten), totalCols)],
        })
      );
      rows.push(
        new TableRow({
          children: [multiParagraphCell(labelValueParagraph('(Spel)regels:', arr.spelregels), totalCols)],
        })
      );
    }
    // Didactiek: [span 3, span 1, span 1]
    rows.push(buildDidactiekRow(kern.didactiek || {}, didactiekSpan, 1));
  } else {
    // N2/N3/N4: split kern (instructiekern + belevingskernen)
    rows.push(
      new TableRow({
        children: [subHeaderCell('Instructiekern — Activiteit en methodiek', totalCols)],
      })
    );
    for (const arr of arrangementen) {
      rows.push(
        new TableRow({
          children: [
            new TableCell({
              columnSpan: totalCols,
              borders: BORDER_NONE,
              shading: { type: ShadingType.CLEAR, fill: 'FAFAFA', color: 'auto' },
              margins: CELL_MARGINS,
              children: [
                new Paragraph({
                  children: [textRun(arr.label, { bold: true, size: 20, color: '333333' })],
                }),
              ],
            }),
          ],
        })
      );
      rows.push(
        new TableRow({
          children: [multiParagraphCell(labelValueParagraph('Leertaak:', arr.leertaak), totalCols)],
        })
      );
      rows.push(
        new TableRow({
          children: [multiParagraphCell(labelValueParagraph('Aandachtspunten:', arr.aandachtspunten), totalCols)],
        })
      );
      rows.push(
        new TableRow({
          children: [multiParagraphCell(labelValueParagraph('(Spel)regels:', arr.spelregels), totalCols)],
        })
      );
    }
    // Didactiek instructiekern: [span 3, span 1, span 1]
    rows.push(buildDidactiekRow(kern.instructiekern?.didactiek || {}, didactiekSpan, 1));

    // Belevingskernen
    for (const bev of (kern.belevingskernen || [])) {
      rows.push(
        new TableRow({
          children: [subHeaderCell(`${bev.label} — Activiteit en methodiek`, totalCols)],
        })
      );
      rows.push(
        new TableRow({
          children: [multiParagraphCell(labelValueParagraph('Leertaak:', bev.activiteitMethodiek?.leertaak), totalCols)],
        })
      );
      rows.push(
        new TableRow({
          children: [multiParagraphCell(labelValueParagraph('Aandachtspunten:', bev.activiteitMethodiek?.aandachtspunten), totalCols)],
        })
      );
      rows.push(
        new TableRow({
          children: [multiParagraphCell(labelValueParagraph('(Spel)regels:', bev.activiteitMethodiek?.spelregels), totalCols)],
        })
      );
      rows.push(buildDidactiekRow(bev.didactiek || {}, didactiekSpan, 1));
    }
  }

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: fitColumns(columns),
    rows,
  });
};

/**
 * TABEL — Persoonlijk doel + Feedback (1 kolom, volle breedte)
 */
const buildPersoonlijkFeedbackTable = (lvf, config) => {
  const svsCriteria = getSvsCriteria(lvf.format);
  const rows = [];

  // Persoonlijk doel header
  rows.push(
    new TableRow({
      children: [sectionHeaderCell('Persoonlijk doel', config, 1)],
    })
  );

  const beroepsbekwaamheid = svsCriteria.find(
    (b) => b.id === lvf.persoonlijkDoel.beroepsbekwaamheidId
  );
  const pkParas = [];
  if (beroepsbekwaamheid) {
    pkParas.push(...labelValueParagraph('Beroepsbekwaamheid:', beroepsbekwaamheid.naam));
    pkParas.push(...labelValueParagraph('Dimensie:', beroepsbekwaamheid.dimensie));
  }
  pkParas.push(...labelValueParagraph('Criterium:', lvf.persoonlijkDoel.criterium));
  pkParas.push(...labelValueParagraph('Beschrijving:', lvf.persoonlijkDoel.beschrijving));
  rows.push(
    new TableRow({
      children: [multiParagraphCell(pkParas, 1)],
    })
  );

  // Feedback en reflectie header
  rows.push(
    new TableRow({
      children: [sectionHeaderCell('Feedback en reflectie', config, 1)],
    })
  );

  const fbParas = [
    ...labelValueParagraph('Verwerking feedback werkplekbegeleider en/of stagebezoek HAN-docent:', lvf.feedback.feedbackText),
    ...labelValueParagraph('Reflectiemodel:', lvf.weekreflectie.reflectiemodel),
    ...labelValueParagraph('Weekreflectie persoonlijk doel:', lvf.weekreflectie.reflectieText),
  ];

  const bronnen = (lvf.bronnenlijst.bronnen || []).filter((b) => cleanText(b));
  fbParas.push(
    new Paragraph({
      children: [new TextRun({ text: 'Bronnenlijst:', bold: true, size: 20, color: '444444' })],
      spacing: { before: 80, after: 40 },
    })
  );
  if (bronnen.length === 0) {
    fbParas.push(
      new Paragraph({
        children: [textRun('—', { size: 18, color: '999999' })],
      })
    );
  } else {
    bronnen.forEach((b) => {
      fbParas.push(
        new Paragraph({
          children: [textRun(`• ${b}`, { size: 18, color: '222222' })],
          spacing: { after: 20 },
        })
      );
    });
  }

  rows.push(
    new TableRow({
      children: [multiParagraphCell(fbParas, 1)],
    })
  );

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: fitColumns(COLS_FULL),
    rows,
  });
};

/**
 * TABEL — Verantwoording (alleen N4)
 */
const buildVerantwoordingTable = (lvf, config) => {
  if (!lvf.verantwoording) return null;
  const rows = [];

  rows.push(
    new TableRow({
      children: [sectionHeaderCell('Verantwoording keuzes', config, 1)],
    })
  );

  const paras = [
    ...labelValueParagraph('Verantwoording doelen:', lvf.verantwoording.doelen),
    ...labelValueParagraph('Verantwoording verschijningsvorm:', lvf.verantwoording.verschijningsvorm),
    ...labelValueParagraph('Verantwoording handelen tijdens de les, pedagogisch/vakdidactisch/vakinhoudelijk:', lvf.verantwoording.handelen),
    ...labelValueParagraph('Verantwoording keuzes t.a.v. opbouw/samenhang lesonderdelen:', lvf.verantwoording.opbouw),
  ];

  rows.push(
    new TableRow({
      children: [multiParagraphCell(paras, 1)],
    })
  );

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: fitColumns(COLS_FULL),
    rows,
  });
};

// ---------------------------------------------------------------------------
// Spacer tussen tabellen
// ---------------------------------------------------------------------------

const spacer = () =>
  new Paragraph({
    children: [new TextRun({ text: '', size: 8 })],
    spacing: { after: 120 },
  });

// ---------------------------------------------------------------------------
// Main export function
// ---------------------------------------------------------------------------

export const buildLvfDocx = async ({ lesson, lvf: rawLvf, renderPlattegrond = renderPlattegrondToPng }) => {
  const lvf = normalizeLvf(rawLvf);
  const normalizedLesson = { ...lesson, lvf };
  const config = getFormatConfig(lvf.format);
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

  const children = [
    new Paragraph({
      children: [new TextRun({ text: 'Lesvoorbereidingsformulier', bold: true, size: 32, color: '1E293B' })],
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [textRun(cleanText(lvf.formatLabel || config.label), { size: 20, color: '64748B' })],
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [textRun(cleanText(lesson.title), { bold: true, size: 20, color: '1E293B' })],
      spacing: { after: 160 },
    }),
  ];

  // Header + Algemene gegevens + Leerlijn + Beweegdoel (1 tabel)
  children.push(buildHeaderTable(lvf, config));
  children.push(spacer());

  // Verantwoording (alleen N4)
  if (config.hasVerantwoording) {
    const verantwoordingTable = buildVerantwoordingTable(lvf, config);
    if (verantwoordingTable) {
      children.push(verantwoordingTable);
      children.push(spacer());
    }
  }

  // Inleiding
  children.push(await buildPhaseTable(lvf, normalizedLesson, 'inleiding', 'Inleiding', venue, venueDimensions, config, renderWithWarnings));
  children.push(spacer());

  // Kern
  children.push(await buildKernTable(lvf, normalizedLesson, venue, venueDimensions, config, renderWithWarnings));
  children.push(spacer());

  // Afsluiting
  children.push(await buildPhaseTable(lvf, normalizedLesson, 'afsluiting', 'Afsluiting', venue, venueDimensions, config, renderWithWarnings));
  children.push(spacer());

  // Persoonlijk doel + Feedback (1 tabel)
  children.push(buildPersoonlijkFeedbackTable(lvf, config));

  // Bouw document
  const doc = new Document({
    creator: cleanText(lvf.meta.studentName) || 'LVF Planner',
    title: `LVF — ${cleanText(lesson.title)}`,
    description: config.label,
    styles: {
      default: {
        document: {
          run: {
            font: 'Calibri',
            size: 20,
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: PAGE_WIDTH_DXA,
              height: PAGE_HEIGHT_DXA,
            },
            margin: {
              top: PAGE_MARGIN,
              right: PAGE_MARGIN,
              bottom: PAGE_MARGIN,
              left: PAGE_MARGIN,
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: `${cleanText(lvf.meta.studentName) || 'LVF'} — ${cleanText(lesson.title)} — pagina `,
                    size: 15,
                    color: '94A3B8',
                  }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 15, color: '94A3B8' }),
                  new TextRun({ text: ' van ', size: 15, color: '94A3B8' }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 15, color: '94A3B8' }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  doc.__lvfWarnings = warnings;
  return doc;
};

export const exportLvfAsDocx = async (options) => {
  const lvf = normalizeLvf(options.lvf);
  const doc = await buildLvfDocx({ ...options, lvf });
  const blob = await Packer.toBlob(doc);
  const safeName = cleanText(options.lesson.title)
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'les';
  const rawDate = String(lvf.meta.lessonDate || '');
  const date = /^\d{4}-\d{2}-\d{2}/.test(rawDate) ? rawDate.slice(0, 10) : 'concept';

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `LVF-${safeName}-${date}.docx`;
  try {
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
  return { warnings: doc.__lvfWarnings || [] };
};
