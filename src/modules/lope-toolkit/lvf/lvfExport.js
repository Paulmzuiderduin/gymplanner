import jsPDF from 'jspdf';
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

/**
 * LVF PDF export — supports all 4 HAN ALO format variants.
 * Renders conditionally based on format config.
 */

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 15;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const FONT_SIZE_TITLE = 18;
const FONT_SIZE_H2 = 13;
const FONT_SIZE_H3 = 11;
const FONT_SIZE_BODY = 10;
const FONT_SIZE_SMALL = 8;
const LINE_HEIGHT = 1.4;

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
    this.y += 8;
  }

  addSubtitle(text) {
    this.pdf.setFontSize(FONT_SIZE_BODY);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(100, 116, 139);
    this.pdf.text(text, MARGIN, this.y);
    this.y += 6;
  }

  addHeading(text, level = 2) {
    const size = level === 2 ? FONT_SIZE_H2 : FONT_SIZE_H3;
    const space = level === 2 ? 10 : 7;
    this.ensureSpace(space);
    this.y += level === 2 ? 4 : 2;

    this.pdf.setFontSize(size);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setTextColor(30, 41, 59);
    this.pdf.text(text, MARGIN, this.y);

    if (level === 2) {
      this.pdf.setDrawColor(226, 232, 240);
      this.pdf.setLineWidth(0.5);
      this.pdf.line(MARGIN, this.y + 1.5, PAGE_WIDTH - MARGIN, this.y + 1.5);
      this.y += 3;
    }
    this.y += size * 0.4;
  }

  // Sectiekop met gekleurde achtergrondbalk (huisstijlkleur van het LVF-formaat)
  addSectionHeader(text) {
    this.ensureSpace(12);
    this.y += 5;

    const accent = this.config?.accentColorRgb || [30, 41, 59];
    const textColor = this.config?.accentTextRgb || [255, 255, 255];
    const barHeight = 8;
    const barWidth = CONTENT_WIDTH;

    // Gekleurde achtergrondbalk
    this.pdf.setFillColor(accent[0], accent[1], accent[2]);
    this.pdf.rect(MARGIN, this.y - 5.5, barWidth, barHeight, 'F');

    // Tekst op de balk
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setFontSize(FONT_SIZE_H3);
    this.pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
    this.pdf.text(text, MARGIN + 3, this.y);

    this.y += barHeight - 3;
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
      this.y += size * 0.35;
      return;
    }

    this.pdf.setFontSize(size);
    this.pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    this.pdf.setTextColor(...color);

    const lines = this.pdf.splitTextToSize(clean, maxWidth);
    const lineHeightMm = size * 0.35 * LINE_HEIGHT;

    this.ensureSpace(lines.length * lineHeightMm + 2);

    lines.forEach((line) => {
      this.pdf.text(line, MARGIN + indent, this.y);
      this.y += lineHeightMm;
    });
  }

  addKeyValue(key, value, options = {}) {
    const clean = cleanText(value);
    this.ensureSpace(6);
    this.pdf.setFontSize(FONT_SIZE_BODY);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setTextColor(100, 116, 139);
    this.pdf.text(`${key}:`, MARGIN + (options.indent || 0), this.y);

    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(51, 65, 85);
    const keyWidth = this.pdf.getTextWidth(`${key}: `);
    const valueLines = this.pdf.splitTextToSize(clean || '—', CONTENT_WIDTH - keyWidth - (options.indent || 0));
    this.pdf.text(valueLines[0], MARGIN + keyWidth + (options.indent || 0), this.y);
    this.y += FONT_SIZE_BODY * 0.35 * LINE_HEIGHT;

    for (let i = 1; i < valueLines.length; i++) {
      this.ensureSpace(5);
      this.pdf.text(valueLines[i], MARGIN + keyWidth + (options.indent || 0), this.y);
      this.y += FONT_SIZE_BODY * 0.35 * LINE_HEIGHT;
    }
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
      this.y += FONT_SIZE_BODY * 0.35 * LINE_HEIGHT;
    });
  }

  addImage(dataUrl, widthMm, heightMm) {
    this.ensureSpace(heightMm + 4);
    this.pdf.addImage(dataUrl, 'PNG', MARGIN, this.y, widthMm, heightMm);
    this.y += heightMm + 3;
  }

  addSpacer(mm = 4) {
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
// Section builders
// ---------------------------------------------------------------------------

const buildMetaSection = (layout, lvf) => {
  layout.addSectionHeader('Algemene gegevens');
  layout.addKeyValue('Naam student', lvf.meta.studentName);
  layout.addKeyValue('Klas', lvf.meta.classLabel);
  layout.addKeyValue('Datum les', lvf.meta.lessonDate);
  layout.addKeyValue('Verschijningsvorm', lvf.meta.verschijningsvorm);
  layout.addKeyValue('Didactische rol', lvf.meta.didactischeRol);
  layout.addSpacer(4);
};

const buildLeerlijnSection = (layout, lvf, config) => {
  const l = lvf.leerlijnEnBeweegdoel;
  layout.addSectionHeader('Leerlijn en beweegdoel');
  layout.addKeyValue('Onderwijstype', l.onderwijsType);
  layout.addKeyValue('Leerlijn', l.leerlijnVO || l.leerlijnPO);

  if (config.hasDoeldomein) {
    layout.addKeyValue('Doeldomein', l.doelstellingDoeldomein);
  }
  layout.addSpacer(2);

  if (config.beweegdoelDifferentiated) {
    layout.addText('Beweegdoel (gedifferentieerd):', { bold: true, size: FONT_SIZE_BODY });
    layout.addSpacer(1);
    layout.addText('Onder gemiddelde beweger:', { bold: true, size: FONT_SIZE_SMALL, color: [100, 116, 139], indent: 4 });
    layout.addText(l.beweegdoel?.onderGemiddelde || '—', { size: FONT_SIZE_SMALL, indent: 8 });
    layout.addText('Gemiddelde beweger:', { bold: true, size: FONT_SIZE_SMALL, color: [100, 116, 139], indent: 4 });
    layout.addText(l.beweegdoel?.gemiddelde || '—', { size: FONT_SIZE_SMALL, indent: 8 });
    layout.addText('Boven gemiddelde beweger:', { bold: true, size: FONT_SIZE_SMALL, color: [100, 116, 139], indent: 4 });
    layout.addText(l.beweegdoel?.bovenGemiddelde || '—', { size: FONT_SIZE_SMALL, indent: 8 });
  } else {
    layout.addKeyValue('Beweegdoel', l.beweegdoel);
  }
  layout.addSpacer(4);
};

const buildVerantwoordingSection = (layout, lvf) => {
  if (!lvf.verantwoording) return;
  layout.addSectionHeader('Verantwoording keuzes');
  layout.addKeyValue('Verantwoording doelen', lvf.verantwoording.doelen);
  layout.addKeyValue('Verantwoording verschijningsvorm', lvf.verantwoording.verschijningsvorm);
  layout.addKeyValue('Verantwoording handeln tijdens de les', lvf.verantwoording.handelen);
  layout.addKeyValue('Verantwoording opbouw/samenhang', lvf.verantwoording.opbouw);
  layout.addSpacer(4);
};

const buildStromText = (strom) => {
  return STROM_LETTERS
    .filter(({ key }) => cleanText(strom?.[key]))
    .map(({ key, letter, label }) => `${letter} (${label}): ${cleanText(strom[key])}`)
    .join('  ·  ');
};

const buildDidactiekSection = (layout, didactiek) => {
  const aanwijzingen = (didactiek.beweegaanwijzingen || []).filter((a) => cleanText(a));

  layout.addText('Beweegaanwijzingen:', { bold: true, size: FONT_SIZE_SMALL, color: [100, 116, 139] });
  if (aanwijzingen.length > 0) {
    aanwijzingen.forEach((a) => layout.addBullet(a));
  } else {
    layout.addText('—', { size: FONT_SIZE_SMALL, indent: 4, color: [148, 163, 184] });
  }

  const makkelijker = buildStromText(didactiek.makkelijker);
  const moeilijker = buildStromText(didactiek.moeilijker);
  if (makkelijker) {
    layout.addText(`Makkelijker: ${makkelijker}`, { size: FONT_SIZE_SMALL, indent: 4, color: [100, 116, 139] });
  }
  if (moeilijker) {
    layout.addText(`Moeilijker: ${moeilijker}`, { size: FONT_SIZE_SMALL, indent: 4, color: [100, 116, 139] });
  }
};

const buildActiviteitSection = (layout, activiteit) => {
  layout.addKeyValue('Leertaak', activiteit.leertaak);
  layout.addKeyValue('Aandachtspunten', activiteit.aandachtspunten);
  layout.addKeyValue('(Spel)regels', activiteit.spelregels);
};

const buildOverzichtstekening = async (layout, { lesson, sectionKey, venue, venueDimensions }) => {
  const placements = getSectionPlacements(lesson, sectionKey);

  if (placements.length === 0) {
    layout.addText('Geen materialen geplaatst voor deze fase.', {
      size: FONT_SIZE_SMALL,
      color: [148, 163, 184],
    });
    return;
  }

  try {
    const pngDataUrl = await renderPlattegrondToPng({
      venue,
      venueDimensions,
      placements,
      inventoryLookup,
      width: 800,
      activeLineModes: lesson.activeLineModes,
    });

    const aspectRatio = venueDimensions.height / venueDimensions.width;
    const imgWidth = Math.min(CONTENT_WIDTH, 140);
    const imgHeight = imgWidth * aspectRatio;

    layout.addImage(pngDataUrl, imgWidth, imgHeight);
  } catch (error) {
    console.error('Failed to render plattegrond:', error);
    layout.addText('[Plattegrond kon niet worden gegenereerd]', {
      size: FONT_SIZE_SMALL,
      color: [239, 68, 68],
    });
  }

  // Legenda + Materialen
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

  const halfWidth = (CONTENT_WIDTH - 6) / 2;
  const startY = layout.y;

  layout.pdf.setFontSize(FONT_SIZE_SMALL);
  layout.pdf.setFont('helvetica', 'bold');
  layout.pdf.setTextColor(100, 116, 139);
  layout.pdf.text('Legenda:', MARGIN, startY);

  let legendaY = startY + 4;
  [...usedItems.values()].forEach((item) => {
    layout.pdf.setFont('helvetica', 'normal');
    layout.pdf.setTextColor(51, 65, 85);
    layout.pdf.text(`• ${item.nameNl}`, MARGIN + 2, legendaY);
    legendaY += 3.5;
  });

  const rightX = MARGIN + halfWidth + 6;
  layout.pdf.setFont('helvetica', 'bold');
  layout.pdf.setTextColor(100, 116, 139);
  layout.pdf.text('Materialen:', rightX, startY);

  let matY = startY + 4;
  [...aggregated.values()]
    .sort((a, b) => a.item.nameNl.localeCompare(b.item.nameNl, 'nl'))
    .forEach(({ item, quantity }) => {
      layout.pdf.setFont('helvetica', 'normal');
      layout.pdf.setTextColor(51, 65, 85);
      layout.pdf.text(`${item.nameNl}`, rightX, matY);
      layout.pdf.setFont('helvetica', 'bold');
      layout.pdf.text(`${quantity}×`, rightX + halfWidth - 12, matY, { align: 'right' });
      matY += 3.5;
    });

  layout.y = Math.max(legendaY, matY) + 2;

  layout.addText(
    `Schaal: ${venueDimensions.width} × ${venueDimensions.height} meter`,
    { size: FONT_SIZE_SMALL, color: [148, 163, 184] }
  );
};

const buildPhaseSection = async (layout, { title, phase, lesson, sectionKey, venue, venueDimensions }) => {
  layout.addSectionHeader(title);

  layout.addHeading('Organisatie', 3);
  await buildOverzichtstekening(layout, { lesson, sectionKey, venue, venueDimensions });
  if (phase.organisatie?.notities) {
    layout.addKeyValue('Notities', phase.organisatie.notities);
  }
  layout.addSpacer(3);

  layout.addHeading('Activiteit en methodiek — Wat doet de leerling?', 3);
  buildActiviteitSection(layout, phase.activiteitMethodiek || {});
  layout.addSpacer(3);

  layout.addHeading('Didactiek — Wat doet de docent?', 3);
  buildDidactiekSection(layout, phase.didactiek || {});
  layout.addSpacer(4);
};

const buildKernSection = async (layout, { kern, lesson, venue, venueDimensions, config }) => {
  layout.addSectionHeader('Kern');

  layout.addHeading('Organisatie', 3);
  await buildOverzichtstekening(layout, { lesson, sectionKey: 'kern', venue, venueDimensions });
  layout.addSpacer(3);

  const arrangementen = getKernArrangementen(kern);

  if (config.kernType === 'simple') {
    // N1: simple kern
    layout.addHeading('Activiteit en methodiek', 3);
    arrangementen.forEach((arr) => {
      layout.ensureSpace(20);
      layout.addText(arr.label, { bold: true, size: FONT_SIZE_BODY, color: [30, 41, 59] });
      layout.addSpacer(1);
      buildActiviteitSection(layout, arr);
      layout.addSpacer(2);
    });
    layout.addText('Didactiek:', { bold: true, size: FONT_SIZE_SMALL, color: [100, 116, 139] });
    buildDidactiekSection(layout, kern.didactiek || {});
  } else {
    // N2/N3/N4: split kern
    layout.addHeading('Instructiekern', 3);
    arrangementen.forEach((arr) => {
      layout.ensureSpace(20);
      layout.addText(arr.label, { bold: true, size: FONT_SIZE_BODY, color: [30, 41, 59] });
      layout.addSpacer(1);
      buildActiviteitSection(layout, arr);
      layout.addSpacer(2);
    });

    layout.addText('Didactiek instructiekern:', { bold: true, size: FONT_SIZE_SMALL, color: [100, 116, 139] });
    buildDidactiekSection(layout, kern.instructiekern?.didactiek || {});
    layout.addSpacer(4);

    (kern.belevingskernen || []).forEach((bev) => {
      layout.addHeading(bev.label, 3);
      buildActiviteitSection(layout, bev.activiteitMethodiek || {});
      layout.addSpacer(2);
      layout.addText('Didactiek:', { bold: true, size: FONT_SIZE_SMALL, color: [100, 116, 139] });
      buildDidactiekSection(layout, bev.didactiek || {});
      layout.addSpacer(4);
    });
  }
};

// ---------------------------------------------------------------------------
// Main export function
// ---------------------------------------------------------------------------

export const exportLvfAsPdf = async ({ lesson, lvf }) => {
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
  layout.addSpacer(4);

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
  const safeName = cleanText(lesson.title).replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'les';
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
