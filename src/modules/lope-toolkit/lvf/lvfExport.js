import jsPDF from 'jspdf';
import { renderPlattegrondToPng } from '../plattegrond/svgExport';
import {
  getSectionPlacements,
  getFormatConfig,
  getSvsCriteria,
  getKernArrangementen,
  normalizeLvf,
  STROM_LETTERS,
} from './lvfDataModel';
import { venueLookup, VENUE_TEMPLATES } from '../plattegrond/venueLines';
import { inventoryLookup } from '../inventory';

/**
 * LVF PDF export — volgt de structuur van de originele HAN LVF-documenten.
 * Key-values staan waar mogelijk naast elkaar (niet gestapeld).
 * Beweegdoelen in één blok. Didactiek als 3 kolommen.
 */

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 15;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const FONT_SIZE_TITLE = 16;
const FONT_SIZE_H2 = 12;
const FONT_SIZE_H3 = 10;
const FONT_SIZE_BODY = 9;
const FONT_SIZE_SMALL = 7.5;
const LINE_HEIGHT = 1.35;

const cleanText = (v) => (v === null || v === undefined ? '' : String(v).trim());

class PdfLayout {
  constructor(pdf, config = null) {
    this.pdf = pdf;
    this.config = config;
    this.y = MARGIN;
    this.pageNumber = 1;
  }

  ensureSpace(neededMm) {
    if (this.y + neededMm > PAGE_HEIGHT - MARGIN) {
      this.pdf.addPage();
      this.pageNumber += 1;
      this.y = MARGIN;
    }
  }

  addTitle(text) {
    this.ensureSpace(12);
    this.pdf.setFontSize(FONT_SIZE_TITLE);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setTextColor(30, 41, 59);
    this.pdf.text(text, MARGIN, this.y);
    this.y += 7;
  }

  addSubtitle(text) {
    this.pdf.setFontSize(FONT_SIZE_BODY);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(100, 116, 139);
    this.pdf.text(text, MARGIN, this.y);
    this.y += 5;
  }

  // Sectiekop met gekleurde achtergrondbalk (huisstijlkleur van het LVF-formaat)
  addSectionHeader(text) {
    this.ensureSpace(12);
    this.y += 5;

    const accent = this.config?.accentColorRgb || [30, 41, 59];
    const textColor = this.config?.accentTextRgb || [255, 255, 255];
    const barHeight = 7;

    this.pdf.setFillColor(accent[0], accent[1], accent[2]);
    this.pdf.rect(MARGIN, this.y - 5, CONTENT_WIDTH, barHeight, 'F');

    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setFontSize(FONT_SIZE_H3);
    this.pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
    this.pdf.text(text, MARGIN + 3, this.y);

    this.y += barHeight - 2;
  }

  addSubHeader(text) {
    this.ensureSpace(8);
    this.y += 2;
    this.pdf.setFontSize(FONT_SIZE_BODY);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setTextColor(71, 85, 105);
    this.pdf.text(text, MARGIN, this.y);
    this.y += 4.5;
  }

  addText(text, options = {}) {
    const {
      size = FONT_SIZE_BODY,
      bold = false,
      color = [51, 65, 85],
      indent = 0,
      maxWidth = CONTENT_WIDTH - indent,
    } = options;

    const clean = cleanText(text);
    if (!clean) {
      this.y += size * 0.3;
      return;
    }

    this.pdf.setFontSize(size);
    this.pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    this.pdf.setTextColor(...color);

    const lines = this.pdf.splitTextToSize(clean, maxWidth);
    const lineHeightMm = size * 0.32 * LINE_HEIGHT;

    this.ensureSpace(lines.length * lineHeightMm + 2);

    lines.forEach((line) => {
      this.pdf.text(line, MARGIN + indent, this.y);
      this.y += lineHeightMm;
    });
  }

  /**
   * Key-value paar: label bold, waarde ernaast, wrapt onder label inspringend.
   */
  addKeyValue(key, value, options = {}) {
    const clean = cleanText(value);
    const indent = options.indent || 0;
    const size = options.size || FONT_SIZE_BODY;
    const maxW = (options.maxWidth || CONTENT_WIDTH) - indent;
    const lineH = size * 0.32 * LINE_HEIGHT;

    this.ensureSpace(lineH + 2);
    this.pdf.setFontSize(size);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setTextColor(100, 116, 139);
    const label = `${key}:`;
    this.pdf.text(label, MARGIN + indent, this.y);

    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(51, 65, 85);
    const keyWidth = this.pdf.getTextWidth(`${label} `);
    const valueLines = this.pdf.splitTextToSize(clean || '—', maxW - keyWidth);
    this.pdf.text(valueLines[0], MARGIN + indent + keyWidth, this.y);
    this.y += lineH;

    for (let i = 1; i < valueLines.length; i++) {
      this.ensureSpace(lineH + 1);
      this.pdf.text(valueLines[i], MARGIN + indent + keyWidth, this.y);
      this.y += lineH;
    }
  }

  /**
   * Meerdere key-value paren naast elkaar in kolommen (zoals in het HAN-document).
   * items: [{ key, value }, ...]
   */
  addKeyValueRow(items, options = {}) {
    const size = options.size || FONT_SIZE_BODY;
    const lineH = size * 0.32 * LINE_HEIGHT;
    const colCount = items.length;
    const colWidth = CONTENT_WIDTH / colCount;
    const gap = 4;

    // Bereken hoogte per kolom
    const colData = items.map((item) => {
      const clean = cleanText(item.value);
      this.pdf.setFontSize(size);
      this.pdf.setFont('helvetica', 'bold');
      const label = `${item.key}:`;
      const keyWidth = this.pdf.getTextWidth(`${label} `);
      this.pdf.setFont('helvetica', 'normal');
      const valueLines = this.pdf.splitTextToSize(clean || '—', colWidth - gap - keyWidth);
      return { label, keyWidth, valueLines, lineCount: valueLines.length };
    });

    const maxLines = Math.max(...colData.map((d) => d.lineCount));
    this.ensureSpace(maxLines * lineH + 3);

    const startY = this.y;
    colData.forEach((data, i) => {
      const x = MARGIN + i * colWidth;
      this.pdf.setFontSize(size);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.setTextColor(100, 116, 139);
      this.pdf.text(data.label, x, startY);

      this.pdf.setFont('helvetica', 'normal');
      this.pdf.setTextColor(51, 65, 85);
      data.valueLines.forEach((line, j) => {
        this.pdf.text(line, x + data.keyWidth, startY + j * lineH);
      });
    });

    this.y = startY + maxLines * lineH + 1;
  }

  addBullet(text) {
    const clean = cleanText(text);
    if (!clean) return;
    this.ensureSpace(5);
    this.pdf.setFontSize(FONT_SIZE_BODY);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(51, 65, 85);
    this.pdf.text('•', MARGIN + 2, this.y);
    const lines = this.pdf.splitTextToSize(clean, CONTENT_WIDTH - 8);
    lines.forEach((line, i) => {
      if (i > 0) this.ensureSpace(5);
      this.pdf.text(line, MARGIN + 6, this.y);
      this.y += FONT_SIZE_BODY * 0.32 * LINE_HEIGHT;
    });
  }

  addImage(dataUrl, widthMm, heightMm, x = MARGIN) {
    this.ensureSpace(heightMm + 4);
    this.pdf.addImage(dataUrl, 'PNG', x, this.y, widthMm, heightMm);
    this.y += heightMm + 3;
  }

  addSpacer(mm = 3) {
    this.y += mm;
  }

  addDivider() {
    this.ensureSpace(4);
    this.pdf.setDrawColor(226, 232, 240);
    this.pdf.setLineWidth(0.3);
    this.pdf.line(MARGIN, this.y, PAGE_WIDTH - MARGIN, this.y);
    this.y += 4;
  }
}

// ---------------------------------------------------------------------------
// Section builders — volgen de HAN-documentstructuur
// ---------------------------------------------------------------------------

/**
 * Header: Naam/Klas/Datum naast elkaar, VV/Rol naast elkaar
 */
const buildMetaSection = (layout, lvf) => {
  layout.addSectionHeader('Algemene gegevens');
  layout.addKeyValueRow([
    { key: 'Naam student', value: lvf.meta.studentName },
    { key: 'LVF voor klas', value: lvf.meta.classLabel },
    { key: 'Datum les', value: lvf.meta.lessonDate },
  ]);
  layout.addKeyValueRow([
    { key: 'Verschijningsvorm', value: lvf.meta.verschijningsvorm },
    { key: 'Didactische rol', value: lvf.meta.didactischeRol },
  ]);
  layout.addSpacer(2);
};

/**
 * Leerlijn + beweegdoel: leerlijnen naast elkaar, beweegdoelen in één compact blok
 */
const buildLeerlijnSection = (layout, lvf, config) => {
  const l = lvf.leerlijnEnBeweegdoel;
  layout.addSectionHeader('Leerlijn en beweegdoel');

  // Kenmerken (indien aanwezig)
  if (lvf.meta.kenmerken) {
    layout.addSubHeader('Kenmerken verschijningsvormen');
    layout.addText(lvf.meta.kenmerken, { size: FONT_SIZE_SMALL });
    layout.addSpacer(1);
  }

  // Leerlijnen naast elkaar
  layout.addKeyValueRow([
    { key: config.leerlijnPOLabel || 'Leerlijn PO/SO', value: l.leerlijnPO },
    { key: config.leerlijnVOLabel || 'Leerlijn VO/MBO', value: l.leerlijnVO },
  ]);

  // Beweegdoel — alle niveaus in één compact blok
  layout.addSpacer(1);
  layout.pdf.setFontSize(FONT_SIZE_BODY);
  layout.pdf.setFont('helvetica', 'bold');
  layout.pdf.setTextColor(100, 116, 139);
  layout.ensureSpace(5);
  layout.pdf.text('Beweegdoel:', MARGIN, layout.y);
  layout.y += 4;

  if (config.beweegdoelDifferentiated) {
    const niveaus = [
      { label: 'Onder gemiddelde:', value: l.beweegdoel?.onderGemiddelde },
      { label: 'Gemiddelde:', value: l.beweegdoel?.gemiddelde },
      { label: 'Boven gemiddelde:', value: l.beweegdoel?.bovenGemiddelde },
    ];
    niveaus.forEach(({ label, value }) => {
      layout.addKeyValue(label, value, { size: FONT_SIZE_SMALL, indent: 3 });
    });
  } else {
    const val = typeof l.beweegdoel === 'string' ? l.beweegdoel : l.beweegdoel?.gemiddelde;
    layout.addText(val || '—', { size: FONT_SIZE_SMALL, indent: 3 });
  }

  // Doeldomein
  if (config.hasDoeldomein) {
    layout.addSpacer(1);
    layout.addKeyValue('Doelstelling doeldomein', l.doelstellingDoeldomein);
  }
  layout.addSpacer(3);
};

const buildVerantwoordingSection = (layout, lvf) => {
  if (!lvf.verantwoording) return;
  layout.addSectionHeader('Verantwoording keuzes');
  layout.addKeyValue('Verantwoording doelen', lvf.verantwoording.doelen);
  layout.addKeyValue('Verantwoording verschijningsvorm', lvf.verantwoording.verschijningsvorm);
  layout.addKeyValue('Verantwoording handelen tijdens de les', lvf.verantwoording.handelen);
  layout.addKeyValue('Verantwoording opbouw/samenhang', lvf.verantwoording.opbouw);
  layout.addSpacer(3);
};

/**
 * STROM-letters als verticale lijst (S:, T:, R:, O:, O:, M:) — zoals in het HAN-document
 */
const buildStromColumn = (layout, strom, title, x, colWidth) => {
  const pdf = layout.pdf;
  const size = FONT_SIZE_SMALL;
  const lineH = size * 0.32 * LINE_HEIGHT;

  pdf.setFontSize(size);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(100, 116, 139);

  const startY = layout.y;
  pdf.text(title, x, startY);

  let cy = startY + lineH + 1;
  STROM_LETTERS.forEach(({ key, letter }) => {
    const val = cleanText(strom?.[key]);
    if (!val) return;

    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(100, 116, 139);
    pdf.text(`${letter}:`, x, cy);

    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(51, 65, 85);
    const labelWidth = pdf.getTextWidth(`${letter}: `);
    const lines = pdf.splitTextToSize(val, colWidth - labelWidth - 2);
    lines.forEach((line, i) => {
      pdf.text(line, x + labelWidth, cy + i * lineH);
    });
    cy += lines.length * lineH;
  });

  return cy;
};

/**
 * Didactiek als 3 kolommen naast elkaar:
 * [Didactiek + Beweegaanwijzingen] [Maak makkelijker] [Maak moeilijker]
 */
const buildDidactiekRow = (layout, didactiek) => {
  const pdf = layout.pdf;
  const colWidth = (CONTENT_WIDTH - 8) / 3;
  const size = FONT_SIZE_SMALL;
  const lineH = size * 0.32 * LINE_HEIGHT;

  // Kolom 1: Beweegaanwijzingen
  const aanwijzingen = (didactiek.beweegaanwijzingen || []).filter((a) => cleanText(a));
  const col1Lines = [];
  pdf.setFontSize(size);
  pdf.setFont('helvetica', 'normal');
  aanwijzingen.forEach((a) => {
    const lines = pdf.splitTextToSize(`• ${cleanText(a)}`, colWidth - 4);
    col1Lines.push(...lines);
  });
  if (col1Lines.length === 0) col1Lines.push('—');

  // Bereken totale hoogte
  const col1Height = (1 + col1Lines.length) * lineH + 2; // +1 voor header

  // STROM kolommen hoogte berekenen
  const stromHeight = (strom) => {
    let h = lineH + 1; // header
    STROM_LETTERS.forEach(({ key, letter }) => {
      const val = cleanText(strom?.[key]);
      if (!val) return;
      pdf.setFontSize(size);
      pdf.setFont('helvetica', 'normal');
      const labelWidth = pdf.getTextWidth(`${letter}: `);
      const lines = pdf.splitTextToSize(val, colWidth - labelWidth - 2);
      h += lines.length * lineH;
    });
    return h;
  };

  const col2Height = stromHeight(didactiek.makkelijker);
  const col3Height = stromHeight(didactiek.moeilijker);
  const maxHeight = Math.max(col1Height, col2Height, col3Height);

  layout.ensureSpace(maxHeight + 4);
  const startY = layout.y;

  // Kolom 1: Beweegaanwijzingen
  const col1X = MARGIN;
  pdf.setFontSize(size);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(100, 116, 139);
  pdf.text('Beweegaanwijzingen:', col1X, startY);

  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(51, 65, 85);
  col1Lines.forEach((line, i) => {
    pdf.text(line, col1X, startY + lineH + 1 + i * lineH);
  });

  // Kolom 2: Maak makkelijker (STROM)
  const col2X = MARGIN + colWidth + 4;
  layout.y = startY;
  const endY2 = buildStromColumn(layout, didactiek.makkelijker, 'Maak makkelijker:', col2X, colWidth);

  // Kolom 3: Maak moeilijker (STROM)
  const col3X = MARGIN + 2 * (colWidth + 4);
  layout.y = startY;
  const endY3 = buildStromColumn(layout, didactiek.moeilijker, 'Maak moeilijker:', col3X, colWidth);

  layout.y = Math.max(startY + col1Height, endY2, endY3) + 2;
};

const buildActiviteitSection = (layout, activiteit) => {
  layout.addKeyValue('Leertaak', activiteit.leertaak);
  layout.addKeyValue('Aandachtspunten', activiteit.aandachtspunten);
  layout.addKeyValue('(Spel)regels', activiteit.spelregels);
};

/**
 * Overzichtstekening: plattegrond afbeelding + legenda/materialen naast elkaar
 */
const buildOverzichtstekening = async (layout, { lesson, sectionKey, venue, venueDimensions }) => {
  const placements = getSectionPlacements(lesson, sectionKey);

  if (placements.length === 0) {
    layout.addText('Geen materialen geplaatst voor deze fase.', {
      size: FONT_SIZE_SMALL,
      color: [148, 163, 184],
    });
    return;
  }

  // Render plattegrond
  let pngDataUrl = null;
  try {
    pngDataUrl = await renderPlattegrondToPng({
      venue,
      venueDimensions,
      placements,
      inventoryLookup,
      width: 800,
      activeLineModes: lesson.activeLineModes,
    });
  } catch (error) {
    console.error('Failed to render plattegrond:', error);
  }

  // Legenda + materialen data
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

  // Layout: afbeelding links (60%), legenda+materialen rechts (40%)
  const imgMaxWidth = CONTENT_WIDTH * 0.55;
  const aspectRatio = venueDimensions.height / venueDimensions.width;
  const imgWidth = Math.min(imgMaxWidth, 120);
  const imgHeight = imgWidth * aspectRatio;
  const rightX = MARGIN + imgWidth + 6;
  const rightWidth = CONTENT_WIDTH - imgWidth - 6;

  layout.ensureSpace(Math.max(imgHeight, 30) + 4);
  const startY = layout.y; // NA ensureSpace — correct bij paginawissel

  // Afbeelding links
  if (pngDataUrl) {
    layout.pdf.addImage(pngDataUrl, 'PNG', MARGIN, startY, imgWidth, imgHeight);
  } else {
    layout.pdf.setFontSize(FONT_SIZE_SMALL);
    layout.pdf.setTextColor(239, 68, 68);
    layout.pdf.text('[Plattegrond kon niet worden gegenereerd]', MARGIN, startY + 5);
  }

  // Rechts: Legenda + Materialen onder elkaar
  const pdf = layout.pdf;
  let ry = startY;

  // Legenda
  pdf.setFontSize(FONT_SIZE_SMALL);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(100, 116, 139);
  pdf.text('Legenda:', rightX, ry);
  ry += 3.5;

  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(51, 65, 85);
  [...usedItems.values()].forEach((item) => {
    const lines = pdf.splitTextToSize(`• ${item.nameNl}`, rightWidth - 2);
    lines.forEach((line) => {
      pdf.text(line, rightX, ry);
      ry += 3;
    });
  });

  ry += 2;

  // Materialen
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(100, 116, 139);
  pdf.text('Materialen:', rightX, ry);
  ry += 3.5;

  [...aggregated.values()]
    .sort((a, b) => a.item.nameNl.localeCompare(b.item.nameNl, 'nl'))
    .forEach(({ item, quantity }) => {
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(51, 65, 85);
      const lines = pdf.splitTextToSize(item.nameNl, rightWidth - 12);
      lines.forEach((line, i) => {
        pdf.text(line, rightX, ry);
        if (i === 0) {
          pdf.setFont('helvetica', 'bold');
          pdf.text(`${quantity}×`, rightX + rightWidth - 2, ry, { align: 'right' });
          pdf.setFont('helvetica', 'normal');
        }
        ry += 3;
      });
    });

  // Schaal info onder de afbeelding
  const scaleY = startY + imgHeight + 3;
  pdf.setFontSize(FONT_SIZE_SMALL);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(148, 163, 184);
  pdf.text(`Schaal: ${venueDimensions.width} × ${venueDimensions.height} m`, MARGIN, scaleY);

  layout.y = Math.max(scaleY + 3, ry + 2);
};

const buildPhaseSection = async (layout, { title, phase, lesson, sectionKey, venue, venueDimensions }) => {
  layout.addSectionHeader(title);

  layout.addSubHeader('Organisatie');
  await buildOverzichtstekening(layout, { lesson, sectionKey, venue, venueDimensions });
  if (phase.organisatie?.notities) {
    layout.addKeyValue('Notities', phase.organisatie.notities);
  }
  layout.addSpacer(2);

  layout.addSubHeader('Activiteit en methodiek — Wat doet de leerling?');
  buildActiviteitSection(layout, phase.activiteitMethodiek || {});
  layout.addSpacer(2);

  layout.addSubHeader('Didactiek — Wat doet de docent?');
  buildDidactiekRow(layout, phase.didactiek || {});
  layout.addSpacer(3);
};

const buildKernSection = async (layout, { kern, lesson, venue, venueDimensions, config }) => {
  layout.addSectionHeader('Kern');

  layout.addSubHeader('Organisatie');
  await buildOverzichtstekening(layout, { lesson, sectionKey: 'kern', venue, venueDimensions });
  layout.addSpacer(2);

  const arrangementen = getKernArrangementen(kern);

  if (config.kernType === 'simple') {
    // N1: eenvoudige kern
    layout.addSubHeader('Activiteit en methodiek');
    arrangementen.forEach((arr) => {
      layout.ensureSpace(20);
      layout.addText(arr.label, { bold: true, size: FONT_SIZE_BODY, color: [30, 41, 59] });
      layout.addSpacer(1);
      buildActiviteitSection(layout, arr);
      layout.addSpacer(2);
    });
    layout.addSubHeader('Didactiek');
    buildDidactiekRow(layout, kern.didactiek || {});
  } else {
    // N2/N3/N4: split kern
    layout.addSubHeader('Instructiekern — Activiteit en methodiek');
    arrangementen.forEach((arr) => {
      layout.ensureSpace(20);
      layout.addText(arr.label, { bold: true, size: FONT_SIZE_BODY, color: [30, 41, 59] });
      layout.addSpacer(1);
      buildActiviteitSection(layout, arr);
      layout.addSpacer(2);
    });

    layout.addSubHeader('Didactiek instructiekern');
    buildDidactiekRow(layout, kern.instructiekern?.didactiek || {});
    layout.addSpacer(3);

    (kern.belevingskernen || []).forEach((bev) => {
      layout.addSubHeader(`${bev.label} — Activiteit en methodiek`);
      buildActiviteitSection(layout, bev.activiteitMethodiek || {});
      layout.addSpacer(2);
      layout.addSubHeader('Didactiek');
      buildDidactiekRow(layout, bev.didactiek || {});
      layout.addSpacer(3);
    });
  }
};

// ---------------------------------------------------------------------------
// Main export function
// ---------------------------------------------------------------------------

export const exportLvfAsPdf = async ({ lesson, lvf: rawLvf }) => {
  const lvf = normalizeLvf(rawLvf);
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const config = getFormatConfig(lvf.format);
  const layout = new PdfLayout(pdf, config);

  const svsCriteria = getSvsCriteria(lvf.format);
  const venue = venueLookup[lesson.venueTemplateId] || VENUE_TEMPLATES[0];
  const venueDimensions = lesson.venueDimensions || venue.defaultDimensions;

  // --- Header ---
  layout.addTitle('Lesvoorbereidingsformulier');
  layout.addSubtitle(lvf.formatLabel || config.label);
  layout.addText(lesson.title, { bold: true, size: FONT_SIZE_H3, color: [30, 41, 59] });
  layout.addDivider();
  layout.addSpacer(2);

  // --- Sections ---
  buildMetaSection(layout, lvf);
  buildLeerlijnSection(layout, lvf, config);

  if (config.hasVerantwoording) {
    buildVerantwoordingSection(layout, lvf);
  }

  await buildPhaseSection(layout, {
    title: 'Inleiding',
    phase: lvf.inleiding,
    lesson,
    sectionKey: 'inleiding',
    venue,
    venueDimensions,
  });

  await buildKernSection(layout, {
    kern: lvf.kern,
    lesson,
    venue,
    venueDimensions,
    config,
  });

  await buildPhaseSection(layout, {
    title: 'Afsluiting',
    phase: lvf.afsluiting,
    lesson,
    sectionKey: 'afsluiting',
    venue,
    venueDimensions,
  });

  // --- Persoonlijk doel ---
  layout.addSectionHeader('Persoonlijk doel');
  const beroepsbekwaamheid = svsCriteria.find(
    (b) => b.id === lvf.persoonlijkDoel.beroepsbekwaamheidId
  );
  if (beroepsbekwaamheid) {
    layout.addKeyValue('Beroepsbekwaamheid', beroepsbekwaamheid.naam);
    layout.addKeyValue('Dimensie', beroepsbekwaamheid.dimensie);
  }
  layout.addKeyValue('Criterium', lvf.persoonlijkDoel.criterium);
  layout.addKeyValue('Beschrijving', lvf.persoonlijkDoel.beschrijving);
  layout.addSpacer(3);

  // --- Feedback en reflectie ---
  layout.addSectionHeader('Feedback en reflectie');
  layout.addKeyValue('Feedback werkplekbegeleider', lvf.feedback.feedbackText);
  layout.addKeyValue('Reflectiemodel', lvf.weekreflectie.reflectiemodel);
  layout.addKeyValue('Weekreflectie', lvf.weekreflectie.reflectieText);

  const bronnen = (lvf.bronnenlijst.bronnen || []).filter((b) => cleanText(b));
  if (bronnen.length > 0) {
    layout.addSpacer(2);
    layout.addText('Bronnen:', { bold: true, size: FONT_SIZE_SMALL, color: [100, 116, 139] });
    bronnen.forEach((b) => layout.addBullet(b));
  }

  // --- Footer ---
  const totalPages = pdf.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    pdf.setFontSize(FONT_SIZE_SMALL);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(148, 163, 184);
    pdf.text(
      `${cleanText(lvf.meta.studentName) || 'LVF'} — ${cleanText(lesson.title)} — pagina ${i} van ${totalPages}`,
      PAGE_WIDTH / 2,
      PAGE_HEIGHT - 8,
      { align: 'center' }
    );
  }

  // --- Save ---
  // Unicode-safe: behoud alle letters (incl. accenttekens) en cijfers
  const safeName = cleanText(lesson.title)
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'les';
  const date = lvf.meta.lessonDate || 'concept';
  pdf.save(`LVF-${safeName}-${date}.pdf`);
};

export const exportOverzichtstekeningAsPng = async ({
  lesson,
  sectionKey = 'kern',
  filename = 'overzichtstekening',
}) => {
  const venue = venueLookup[lesson.venueTemplateId] || VENUE_TEMPLATES[0];
  const venueDimensions = lesson.venueDimensions || venue.defaultDimensions;
  const placements = getSectionPlacements(lesson, sectionKey);

  const dataUrl = await renderPlattegrondToPng({
    venue,
    venueDimensions,
    placements,
    inventoryLookup,
    width: 1200,
    activeLineModes: lesson.activeLineModes,
  });

  const link = document.createElement('a');
  link.download = `${filename}.png`;
  link.href = dataUrl;
  link.click();
};
