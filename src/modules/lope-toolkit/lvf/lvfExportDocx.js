/**
 * LVF DOCX export — genereert een .docx in het exacte HAN ALO format.
 *
 * Nabootst de originele LVF-documenten (bronnen han/*.docx):
 * - Tabellen met accentgekleurde sectiekoppen per leerjaar
 * - Zelfde sectiestructuur: Algemene gegevens, Leerlijn, Inleiding, Kern,
 *   Afsluiting, Persoonlijk doel, Feedback en reflectie
 * - Ingebedde plattegronden met legenda en materialenlijst
 * - STROM-differentiatie (S/T/R/O/O/M)
 *
 * Accentkleuren (uit originele docx celachtergronden):
 * - N1: 6EF62A (groen), N2: FFFF00 (geel), N3: E50056 (pink), N4: 00B0F0 (cyaan)
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  ImageRun,
  ShadingType,
  VerticalAlign,
} from 'docx';
import { renderPlattegrondToPng } from '../plattegrond/svgExport';
import {
  getSectionPlacements,
  getFormatConfig,
  getSvsCriteria,
  getKernArrangementen,
  STROM_LETTERS,
} from './lvfDataModel';
import { venueLookup, VENUE_TEMPLATES } from '../plattegrond/venueLines';
import { inventoryLookup } from '../inventory';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const cleanText = (v) => (v === null || v === undefined ? '' : String(v).trim());

/** Convert hex color to docx format (no #) */
const hex = (h) => (h || '').replace('#', '').toUpperCase();

/** Extract base64 data from a data URL */
const dataUrlToBase64 = (dataUrl) => {
  const match = dataUrl.match(/^data:image\/png;base64,(.+)$/);
  return match ? match[1] : null;
};

/** Base64 to Uint8Array for docx ImageRun */
const base64ToUint8Array = (base64) => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

// ---------------------------------------------------------------------------
// Style constants (matching HAN docx format)
// ---------------------------------------------------------------------------

const PAGE_MARGIN = 720; // 0.5 inch in dxa
const CONTENT_WIDTH = 10080 - PAGE_MARGIN * 2; // A4 width minus margins in dxa

const BORDER_NONE = {
  top: { style: BorderStyle.NONE },
  bottom: { style: BorderStyle.NONE },
  left: { style: BorderStyle.NONE },
  right: { style: BorderStyle.NONE },
};

const BORDER_THIN = {
  top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
  bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
  left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
  right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
};

// ---------------------------------------------------------------------------
// Cell builders
// ---------------------------------------------------------------------------

/**
 * Sectiekop-cel met accentachtergrond (zoals in origineel HAN docx)
 */
const sectionHeaderCell = (text, accentColor, accentTextColor = 'FFFFFF') =>
  new TableCell({
    shading: { type: ShadingType.CLEAR, fill: hex(accentColor), color: 'auto' },
    borders: BORDER_NONE,
    columnSpan: 4,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [
      new Paragraph({
        children: [
          new TextRun({ text, bold: true, size: 22, color: hex(accentTextColor) }),
        ],
      }),
    ],
  });

/**
 * Subkop-cel (lichtere stijl voor subsecties)
 */
const subHeaderCell = (text, columnSpan = 4) =>
  new TableCell({
    borders: BORDER_NONE,
    columnSpan,
    shading: { type: ShadingType.CLEAR, fill: 'F2F2F2', color: 'auto' },
    margins: { top: 60, bottom: 60, left: 120, right: 120 },
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold: true, size: 20, color: '333333' })],
      }),
    ],
  });

/**
 * Label-cel (vetgedrukt label in linkerkolom)
 */
const labelCell = (text, width = 2400) =>
  new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders: BORDER_NONE,
    verticalAlign: VerticalAlign.TOP,
    margins: { top: 40, bottom: 40, left: 120, right: 80 },
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold: true, size: 20, color: '444444' })],
      }),
    ],
  });

/**
 * Waarde-cel (normale tekst in rechterkolom)
 */
const valueCell = (text, columnSpan = 3) =>
  new TableCell({
    borders: BORDER_NONE,
    columnSpan,
    verticalAlign: VerticalAlign.TOP,
    margins: { top: 40, bottom: 40, left: 80, right: 120 },
    children: [
      new Paragraph({
        children: [
          new TextRun({ text: cleanText(text) || '—', size: 20, color: '222222' }),
        ],
      }),
    ],
  });

/**
 * Lege cel (voor layout)
 */
const emptyCell = (columnSpan = 1) =>
  new TableCell({
    borders: BORDER_NONE,
    columnSpan,
    children: [new Paragraph({ children: [] })],
  });

/**
 * Key-value rij
 */
const keyValueRow = (key, value) =>
  new TableRow({
    children: [labelCell(`${key}:`), valueCell(value)],
  });

// ---------------------------------------------------------------------------
// Section builders
// ---------------------------------------------------------------------------

/**
 * Bouw de header-tabel (Naam student, klas, datum)
 */
const buildHeaderTable = (lvf, config) => {
  const accent = config.accentColor;
  const accentText = config.accentTextRgb?.[0] === 255 ? 'FFFFFF' : '000000';

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [3000, 2340, 2340, 2400],
    rows: [
      new TableRow({
        children: [
          new TableCell({
            columnSpan: 4,
            shading: { type: ShadingType.CLEAR, fill: hex(accent), color: 'auto' },
            borders: BORDER_NONE,
            margins: { top: 120, bottom: 120, left: 120, right: 120 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'Lesvoorbereidingsformulier',
                    bold: true,
                    size: 32,
                    color: hex(accentText),
                  }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: config.label,
                    size: 20,
                    color: hex(accentText),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          labelCell('Naam student:'),
          valueCell(lvf.meta.studentName, 1),
          labelCell('LVF voor klas:'),
          valueCell(lvf.meta.classLabel, 1),
        ],
      }),
      new TableRow({
        children: [
          labelCell('Datum les:'),
          valueCell(lvf.meta.lessonDate, 1),
          labelCell('Verschijningsvorm:'),
          valueCell(lvf.meta.verschijningsvorm, 1),
        ],
      }),
      new TableRow({
        children: [
          labelCell('Didactische rol:'),
          valueCell(lvf.meta.didactischeRol, 3),
        ],
      }),
    ],
  });
};

/**
 * Bouw de leerlijn & beweegdoel sectie
 */
const buildLeerlijnTable = (lvf, config) => {
  const l = lvf.leerlijnEnBeweegdoel;
  const rows = [];

  rows.push(new TableRow({
    children: [sectionHeaderCell('Leerlijn en beweegdoel', config.accentColor, config.accentTextRgb?.[0] === 255 ? 'FFFFFF' : '000000')],
  }));

  rows.push(keyValueRow('Onderwijstype', l.onderwijsType));
  rows.push(keyValueRow(
    config.leerlijnPOLabel || 'Leerlijn',
    l.leerlijnPO || l.leerlijnVO
  ));

  if (config.hasDoeldomein) {
    rows.push(keyValueRow('Doelstelling doeldomein', l.doelstellingDoeldomein));
  }

  if (config.beweegdoelDifferentiated) {
    rows.push(new TableRow({
      children: [subHeaderCell('Beweegdoel (gedifferentieerd)')],
    }));
    rows.push(keyValueRow('Onder gemiddelde beweger', l.beweegdoel?.onderGemiddelde));
    rows.push(keyValueRow('Gemiddelde beweger', l.beweegdoel?.gemiddelde));
    rows.push(keyValueRow('Boven gemiddelde beweger', l.beweegdoel?.bovenGemiddelde));
  } else {
    rows.push(keyValueRow('Beweegdoel', typeof l.beweegdoel === 'string' ? l.beweegdoel : l.beweegdoel?.gemiddelde));
  }

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [3000, 2360, 2360, 2360],
    rows,
  });
};

/**
 * Bouw STROM-differentiatie tabel
 */
const buildStromRows = (strom, label) => {
  const rows = [];
  rows.push(new TableRow({
    children: [subHeaderCell(label)],
  }));
  for (const { key, letter, label: stromLabel } of STROM_LETTERS) {
    const value = cleanText(strom?.[key]);
    if (value) {
      rows.push(new TableRow({
        children: [
          new TableCell({
            width: { size: 600, type: WidthType.DXA },
            borders: BORDER_NONE,
            margins: { top: 40, bottom: 40, left: 120, right: 80 },
            children: [
              new Paragraph({
                children: [new TextRun({ text: `${letter}:`, bold: true, size: 20, color: '444444' })],
              }),
            ],
          }),
          new TableCell({
            columnSpan: 3,
            borders: BORDER_NONE,
            margins: { top: 40, bottom: 40, left: 80, right: 120 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: `${stromLabel} — ${value}`, size: 20, color: '222222' }),
                ],
              }),
            ],
          }),
        ],
      }));
    }
  }
  return rows;
};

/**
 * Bouw didactiek-sectie (beweegaanwijzingen + STROM)
 */
const buildDidactiekRows = (didactiek) => {
  const rows = [];
  const aanwijzingen = (didactiek.beweegaanwijzingen || []).filter((a) => cleanText(a));

  rows.push(new TableRow({
    children: [subHeaderCell('Didactiek; Wat doet de docent?')],
  }));

  rows.push(new TableRow({
    children: [
      labelCell('Beweegaanwijzingen:'),
      new TableCell({
        columnSpan: 3,
        borders: BORDER_NONE,
        margins: { top: 40, bottom: 40, left: 80, right: 120 },
        children: aanwijzingen.length > 0
          ? aanwijzingen.map((a) => new Paragraph({
              children: [new TextRun({ text: `• ${a}`, size: 20, color: '222222' })],
            }))
          : [new Paragraph({ children: [new TextRun({ text: '—', size: 20, color: '999999' })] })],
      }),
    ],
  }));

  const makkelijkerRows = buildStromRows(didactiek.makkelijker, 'Maak de activiteit makkelijker');
  const moeilijkerRows = buildStromRows(didactiek.moeilijker, 'Maak de activiteit moeilijker');
  rows.push(...makkelijkerRows);
  rows.push(...moeilijkerRows);

  return rows;
};

/**
 * Bouw activiteit & methodiek rijen
 */
const buildActiviteitRows = (activiteit, title = 'Activiteit en methodiek; Wat doet de leerling?') => {
  return [
    new TableRow({
      children: [subHeaderCell(title)],
    }),
    keyValueRow('Leertaak', activiteit.leertaak),
    keyValueRow('Aandachtspunten', activiteit.aandachtspunten),
    keyValueRow('(Spel)regels', activiteit.spelregels),
  ];
};

/**
 * Bouw organisatie-sectie met plattegrond afbeelding
 */
const buildOrganisatieRows = async (lesson, sectionKey, venue, venueDimensions, config, phaseLabel) => {
  const rows = [];
  const placements = getSectionPlacements(lesson, sectionKey);

  rows.push(new TableRow({
    children: [subHeaderCell(`Organisatie — ${phaseLabel}`)],
  }));

  if (placements.length === 0) {
    rows.push(new TableRow({
      children: [
        new TableCell({
          columnSpan: 4,
          borders: BORDER_NONE,
          margins: { top: 40, bottom: 40, left: 120, right: 120 },
          children: [
            new Paragraph({
              children: [new TextRun({ text: 'Geen materialen geplaatst voor deze fase.', size: 20, color: '999999', italics: true })],
            }),
          ],
        }),
      ],
    }));
    return rows;
  }

  // Render plattegrond als PNG
  try {
    const pngDataUrl = await renderPlattegrondToPng({
      venue,
      venueDimensions,
      placements,
      inventoryLookup,
      width: 1000,
      activeLineModes: lesson.activeLineModes,
    });

    const base64 = dataUrlToBase64(pngDataUrl);
    if (base64) {
      const imageBytes = base64ToUint8Array(base64);
      const aspectRatio = venueDimensions.height / venueDimensions.width;
      const imgWidth = 500; // pixels in docx
      const imgHeight = Math.round(imgWidth * aspectRatio);

      rows.push(new TableRow({
        children: [
          new TableCell({
            columnSpan: 4,
            borders: BORDER_NONE,
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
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
          }),
        ],
      }));
    }
  } catch (error) {
    console.error('Failed to render plattegrond for docx:', error);
    rows.push(new TableRow({
      children: [
        new TableCell({
          columnSpan: 4,
          borders: BORDER_NONE,
          children: [
            new Paragraph({
              children: [new TextRun({ text: '[Plattegrond kon niet worden gegenereerd]', size: 20, color: 'CC0000' })],
            }),
          ],
        }),
      ],
    }));
  }

  // Legenda + Materialen (twee kolommen naast elkaar)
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

  const legendaParas = [
    new Paragraph({ children: [new TextRun({ text: 'Legenda:', bold: true, size: 18, color: '444444' })] }),
    ...[...usedItems.values()].map((item) =>
      new Paragraph({ children: [new TextRun({ text: `• ${item.nameNl}`, size: 18, color: '222222' })] })
    ),
  ];

  const materialenParas = [
    new Paragraph({ children: [new TextRun({ text: 'Materialen:', bold: true, size: 18, color: '444444' })] }),
    ...[...aggregated.values()]
      .sort((a, b) => a.item.nameNl.localeCompare(b.item.nameNl, 'nl'))
      .map(({ item, quantity }) =>
        new Paragraph({
          children: [new TextRun({ text: `${item.nameNl} — ${quantity}×`, size: 18, color: '222222' })],
        })
      ),
  ];

  rows.push(new TableRow({
    children: [
      new TableCell({
        columnSpan: 2,
        borders: BORDER_NONE,
        margins: { top: 40, bottom: 40, left: 120, right: 80 },
        children: legendaParas,
      }),
      new TableCell({
        columnSpan: 2,
        borders: BORDER_NONE,
        margins: { top: 40, bottom: 40, left: 80, right: 120 },
        children: materialenParas,
      }),
    ],
  }));

  // Schaal-vermelding
  rows.push(new TableRow({
    children: [
      new TableCell({
        columnSpan: 4,
        borders: BORDER_NONE,
        margins: { top: 20, bottom: 40, left: 120, right: 120 },
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: `Schaal: ${venueDimensions.width} × ${venueDimensions.height} meter`,
                size: 16,
                color: '999999',
                italics: true,
              }),
            ],
          }),
        ],
      }),
    ],
  }));

  return rows;
};

/**
 * Bouw een fase-sectie (Inleiding of Afsluiting)
 */
const buildPhaseTable = async (lvf, lesson, phaseKey, phaseLabel, venue, venueDimensions, config) => {
  const phase = lvf[phaseKey];
  const accentText = config.accentTextRgb?.[0] === 255 ? 'FFFFFF' : '000000';
  const rows = [];

  rows.push(new TableRow({
    children: [sectionHeaderCell(`${phaseLabel}:`, config.accentColor, accentText)],
  }));

  // Organisatie met plattegrond
  rows.push(...await buildOrganisatieRows(lesson, phaseKey, venue, venueDimensions, config, phaseLabel));

  // Notities
  if (phase.organisatie?.notities) {
    rows.push(keyValueRow('Notities', phase.organisatie.notities));
  }

  // Activiteit en methodiek
  rows.push(...buildActiviteitRows(phase.activiteitMethodiek || {}));

  // Didactiek
  rows.push(...buildDidactiekRows(phase.didactiek || {}));

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [3000, 2360, 2360, 2360],
    rows,
  });
};

/**
 * Bouw de kern-sectie
 */
const buildKernTable = async (lvf, lesson, venue, venueDimensions, config) => {
  const kern = lvf.kern;
  const accentText = config.accentTextRgb?.[0] === 255 ? 'FFFFFF' : '000000';
  const rows = [];

  rows.push(new TableRow({
    children: [sectionHeaderCell('Kern:', config.accentColor, accentText)],
  }));

  // Organisatie met plattegrond
  rows.push(...await buildOrganisatieRows(lesson, 'kern', venue, venueDimensions, config, 'Kern'));

  const arrangementen = getKernArrangementen(kern);

  if (config.kernType === 'simple') {
    // N1: eenvoudige kern met 3 arrangementen
    rows.push(new TableRow({
      children: [subHeaderCell('Activiteit en methodiek; Wat doet de leerling?')],
    }));
    for (const arr of arrangementen) {
      rows.push(new TableRow({
        children: [
          new TableCell({
            columnSpan: 4,
            borders: BORDER_NONE,
            shading: { type: ShadingType.CLEAR, fill: 'FAFAFA', color: 'auto' },
            margins: { top: 40, bottom: 40, left: 120, right: 120 },
            children: [
              new Paragraph({
                children: [new TextRun({ text: arr.label, bold: true, size: 20, color: '333333' })],
              }),
            ],
          }),
        ],
      }));
      rows.push(keyValueRow('Leertaak', arr.leertaak));
      rows.push(keyValueRow('Aandachtspunten', arr.aandachtspunten));
      rows.push(keyValueRow('(Spel)regels', arr.spelregels));
    }
    rows.push(...buildDidactiekRows(kern.didactiek || {}));
  } else {
    // N2/N3/N4: split kern (instructiekern + belevingskernen)
    rows.push(new TableRow({
      children: [subHeaderCell('Instructiekern — Activiteit en methodiek')],
    }));
    for (const arr of arrangementen) {
      rows.push(new TableRow({
        children: [
          new TableCell({
            columnSpan: 4,
            borders: BORDER_NONE,
            shading: { type: ShadingType.CLEAR, fill: 'FAFAFA', color: 'auto' },
            margins: { top: 40, bottom: 40, left: 120, right: 120 },
            children: [
              new Paragraph({
                children: [new TextRun({ text: arr.label, bold: true, size: 20, color: '333333' })],
              }),
            ],
          }),
        ],
      }));
      rows.push(keyValueRow('Leertaak', arr.leertaak));
      rows.push(keyValueRow('Aandachtspunten', arr.aandachtspunten));
      rows.push(keyValueRow('(Spel)regels', arr.spelregels));
    }
    rows.push(...buildDidactiekRows(kern.instructiekern?.didactiek || {}));

    // Belevingskernen
    for (const bev of (kern.belevingskernen || [])) {
      rows.push(new TableRow({
        children: [subHeaderCell(`${bev.label} — Activiteit en methodiek`)],
      }));
      rows.push(keyValueRow('Leertaak', bev.activiteitMethodiek?.leertaak));
      rows.push(keyValueRow('Aandachtspunten', bev.activiteitMethodiek?.aandachtspunten));
      rows.push(keyValueRow('(Spel)regels', bev.activiteitMethodiek?.spelregels));
      rows.push(...buildDidactiekRows(bev.didactiek || {}));
    }
  }

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [3000, 2360, 2360, 2360],
    rows,
  });
};

/**
 * Bouw persoonlijk doel sectie
 */
const buildPersoonlijkDoelTable = (lvf, config) => {
  const svsCriteria = getSvsCriteria(lvf.format);
  const accentText = config.accentTextRgb?.[0] === 255 ? 'FFFFFF' : '000000';
  const rows = [];

  rows.push(new TableRow({
    children: [sectionHeaderCell('Persoonlijk doel', config.accentColor, accentText)],
  }));

  const beroepsbekwaamheid = svsCriteria.find(
    (b) => b.id === lvf.persoonlijkDoel.beroepsbekwaamheidId
  );
  if (beroepsbekwaamheid) {
    rows.push(keyValueRow('Beroepsbekwaamheid', beroepsbekwaamheid.naam));
    rows.push(keyValueRow('Dimensie', beroepsbekwaamheid.dimensie));
  }
  rows.push(keyValueRow('Criterium', lvf.persoonlijkDoel.criterium));
  rows.push(keyValueRow('Beschrijving', lvf.persoonlijkDoel.beschrijving));

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [3000, 2360, 2360, 2360],
    rows,
  });
};

/**
 * Bouw feedback & reflectie sectie
 */
const buildFeedbackTable = (lvf, config) => {
  const accentText = config.accentTextRgb?.[0] === 255 ? 'FFFFFF' : '000000';
  const rows = [];

  rows.push(new TableRow({
    children: [sectionHeaderCell('Feedback en reflectie', config.accentColor, accentText)],
  }));

  rows.push(keyValueRow('Feedback werkplekbegeleider', lvf.feedback.feedbackText));
  rows.push(keyValueRow('Reflectiemodel', lvf.weekreflectie.reflectiemodel));
  rows.push(keyValueRow('Weekreflectie', lvf.weekreflectie.reflectieText));

  const bronnen = (lvf.bronnenlijst.bronnen || []).filter((b) => cleanText(b));
  if (bronnen.length > 0) {
    rows.push(new TableRow({
      children: [
        labelCell('Bronnen:'),
        new TableCell({
          columnSpan: 3,
          borders: BORDER_NONE,
          margins: { top: 40, bottom: 40, left: 80, right: 120 },
          children: bronnen.map((b) =>
            new Paragraph({ children: [new TextRun({ text: `• ${b}`, size: 20, color: '222222' })] })
          ),
        }),
      ],
    }));
  }

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [3000, 2360, 2360, 2360],
    rows,
  });
};

/**
 * Bouw verantwoording sectie (alleen N4)
 */
const buildVerantwoordingTable = (lvf, config) => {
  if (!lvf.verantwoording) return null;
  const accentText = config.accentTextRgb?.[0] === 255 ? 'FFFFFF' : '000000';
  const rows = [];

  rows.push(new TableRow({
    children: [sectionHeaderCell('Verantwoording keuzes', config.accentColor, accentText)],
  }));
  rows.push(keyValueRow('Verantwoording doelen', lvf.verantwoording.doelen));
  rows.push(keyValueRow('Verantwoording verschijningsvorm', lvf.verantwoording.verschijningsvorm));
  rows.push(keyValueRow('Verantwoording handelen tijdens de les', lvf.verantwoording.handelen));
  rows.push(keyValueRow('Verantwoording opbouw/samenhang', lvf.verantwoording.opbouw));

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [3000, 2360, 2360, 2360],
    rows,
  });
};

// ---------------------------------------------------------------------------
// Spacer tussen tabellen
// ---------------------------------------------------------------------------

const spacer = () => new Paragraph({
  children: [new TextRun({ text: '', size: 8 })],
  spacing: { after: 120 },
});

// ---------------------------------------------------------------------------
// Main export function
// ---------------------------------------------------------------------------

export const exportLvfAsDocx = async ({ lesson, lvf }) => {
  const config = getFormatConfig(lvf.format);
  const venue = venueLookup[lesson.venueTemplateId] || VENUE_TEMPLATES[0];
  const venueDimensions = lesson.venueDimensions || venue.defaultDimensions;

  // Bouw alle secties
  const children = [];

  // Header
  children.push(buildHeaderTable(lvf, config));
  children.push(spacer());

  // Leerlijn en beweegdoel
  children.push(buildLeerlijnTable(lvf, config));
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
  children.push(await buildPhaseTable(lvf, lesson, 'inleiding', 'Inleiding', venue, venueDimensions, config));
  children.push(spacer());

  // Kern
  children.push(await buildKernTable(lvf, lesson, venue, venueDimensions, config));
  children.push(spacer());

  // Afsluiting
  children.push(await buildPhaseTable(lvf, lesson, 'afsluiting', 'Afsluiting', venue, venueDimensions, config));
  children.push(spacer());

  // Persoonlijk doel
  children.push(buildPersoonlijkDoelTable(lvf, config));
  children.push(spacer());

  // Feedback en reflectie
  children.push(buildFeedbackTable(lvf, config));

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
            size: 20, // 10pt
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: PAGE_MARGIN,
              right: PAGE_MARGIN,
              bottom: PAGE_MARGIN,
              left: PAGE_MARGIN,
            },
          },
        },
        children,
      },
    ],
  });

  // Genereer blob en download
  const blob = await Packer.toBlob(doc);
  const safeName = cleanText(lesson.title).replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'les';
  const date = lvf.meta.lessonDate || 'concept';

  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `LVF-${safeName}-${date}.docx`;
  link.click();
  URL.revokeObjectURL(link.href);
};