/**
 * Venue line builders — NISAV standard, powered by courtGeometry.js.
 *
 * Design principles:
 * - Gymzaal standard: 24 × 14 m (Dutch standard, NISAV/KVLO)
 * - Each sport variant is an independent toggle (array of active mode ids)
 * - Courts drawn at OFFICIAL dimensions with exact line geometry
 * - Fit validation: variants that don't fit are rejected with a reason
 * - NISAV colors: basketbal=rood, volleybal=geel, badminton=blauw, combiveld=zwart
 * - Layer order: largest field at the bottom, smallest on top (NISAV)
 * - Neutral light floor color
 *
 * Source: NISAV informatieblad sportvloerbelijning + FIBA/FIVB/BWF/IHF specs
 * Fit logic ported from HAN GymWiki/Calo-Webapp courtFit.ts
 */

import {
  COURT_VARIANTS,
  courtVariantLookup,
  NISAV_COLORS,
  LINE_WIDTH,
  computeMaxCopies,
  fitsInHall,
  misfitReason,
  hallHint,
  neededHall,
  buildVariantLines,
} from './courtGeometry.js';
import { applyLineOverrides, linePreferences } from '../linePreferences.js';

// Re-export for consumers
export {
  COURT_VARIANTS,
  courtVariantLookup,
  NISAV_COLORS,
  LINE_WIDTH,
  computeMaxCopies,
  fitsInHall,
  misfitReason,
  hallHint,
  neededHall,
};

// ---------------------------------------------------------------------------
// Line mode options per venue type
// Each entry is a court variant toggle with fit information
// ---------------------------------------------------------------------------

/**
 * Beschikbare varianten voor een venue type, met fit-status voor gegeven afmetingen.
 * Fit-validatie bepaalt welke varianten passen — geen hardcoded filtering nodig.
 */
export const getLineModesForVenue = (venueKind, dimensions) => {
  if (venueKind === 'outdoor') return [];
  const hall = { width: dimensions.width, height: dimensions.height };

  return COURT_VARIANTS.map((variant) => {
    const fit = computeMaxCopies(variant, hall);
    const reason = misfitReason(variant, hall);
    return {
      id: variant.id,
      sport: variant.sport,
      label: variant.label,
      color: variant.color,
      defaultOn: variant.defaultOn && fit.fits,
      fits: fit.fits,
      maxCopies: fit.copies,
      reason,
    };
  });
};

/**
 * Standaard actieve varianten voor een venue (die ook passen).
 */
export const getDefaultActiveLineModes = (venue, dimensions) => {
  const dims = dimensions || venue.defaultDimensions;
  const modes = getLineModesForVenue(venue.kind, dims);
  return modes.filter((m) => m.defaultOn && m.fits).map((m) => m.id);
};

// ---------------------------------------------------------------------------
// Gymzaal / sporthal line builder
// ---------------------------------------------------------------------------

/**
 * Bouw alle lijn-elementen voor de actieve varianten in een indoor venue.
 * Elementen worden gesorteerd op zOrder (grootste veld onderop, NISAV).
 */
const buildIndoorLines = ({ width, height }, activeModeIds = [], lineOverrides = null) => {
  const hall = { width, height };
  const modes = Array.isArray(activeModeIds) ? activeModeIds : [activeModeIds];

  // Laad opgeslagen overrides als die niet expliciet zijn meegegeven
  const overrides = lineOverrides ?? linePreferences.load();

  // Verzamel elementen per variant met zOrder
  const elementsWithZ = [];

  for (const modeId of modes) {
    const variant = courtVariantLookup[modeId];
    if (!variant) continue;

    const fit = computeMaxCopies(variant, hall);
    if (!fit.fits) continue; // sla niet-passende varianten over

    let elements = buildVariantLines(variant, hall);

    // Pas per-sport overrides toe (kleur, dikte, streepjespatroon)
    const override = overrides[modeId];
    if (override) {
      elements = applyLineOverrides(elements, override);
    }

    for (const el of elements) {
      elementsWithZ.push({ el, zOrder: variant.zOrder });
    }
  }

  // Sorteer op zOrder oplopend: laagste zOrder (grootste veld) eerst getekend = onderop
  elementsWithZ.sort((a, b) => a.zOrder - b.zOrder);

  return elementsWithZ.map((e) => e.el);
};

// ---------------------------------------------------------------------------
// Outdoor venue builders (ongewijzigd — vaste afmetingen, eigen geometrie)
// ---------------------------------------------------------------------------

const round = (v) => Number(v.toFixed(3));

const rect = (x, y, width, height, opts = {}) => ({
  type: 'rect', x: round(x), y: round(y), width: round(width), height: round(height),
  stroke: opts.stroke || '#FFFFFF', strokeWidth: opts.strokeWidth ?? LINE_WIDTH,
  fill: opts.fill || 'none', rx: opts.rx || 0, dash: opts.dash,
});

const line = (x1, y1, x2, y2, opts = {}) => ({
  type: 'line', x1: round(x1), y1: round(y1), x2: round(x2), y2: round(y2),
  stroke: opts.stroke || '#FFFFFF', strokeWidth: opts.strokeWidth ?? LINE_WIDTH, dash: opts.dash,
});

const circle = (cx, cy, r, opts = {}) => ({
  type: 'circle', cx: round(cx), cy: round(cy), r: round(r),
  stroke: opts.stroke || '#FFFFFF', strokeWidth: opts.strokeWidth ?? LINE_WIDTH,
  fill: opts.fill || 'none',
});

const path = (d, opts = {}) => ({
  type: 'path', d,
  stroke: opts.stroke || '#FFFFFF', strokeWidth: opts.strokeWidth ?? LINE_WIDTH,
  fill: opts.fill || 'none', dash: opts.dash,
});

const buildHockeyLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;
  const scale = width / 91.4;
  const color = '#FFFFFF';

  elements.push(rect(0, 0, width, height, { stroke: color, strokeWidth: 0.1 }));
  elements.push(line(cx, 0, cx, height, { stroke: color, strokeWidth: LINE_WIDTH }));

  const line23 = 22.9 * scale;
  elements.push(line(line23, 0, line23, height, { stroke: color, strokeWidth: LINE_WIDTH }));
  elements.push(line(width - line23, 0, width - line23, height, { stroke: color, strokeWidth: LINE_WIDTH }));

  elements.push(circle(cx, cy, 0.15, { fill: color, stroke: color }));

  // Schietcirkel (striking circle / D): FIHofficial
  // Twee kwartcirkels van 14.63m straal, gecentreerd op de doelpalen,
  // verbonden door een 3.66m recht stuk (gelijk aan doelbreedte).
  const circleR = 14.63 * scale;
  const goalW = 3.66 * scale;
  const goalHalf = goalW / 2;

  // Linker schietcirkel
  elements.push(path(
    `M 0 ${round(cy - goalHalf - circleR)} ` +
    `A ${round(circleR)} ${round(circleR)} 0 0 1 ${round(circleR)} ${round(cy - goalHalf)} ` +
    `L ${round(circleR)} ${round(cy + goalHalf)} ` +
    `A ${round(circleR)} ${round(circleR)} 0 0 1 0 ${round(cy + goalHalf + circleR)}`,
    { stroke: color, strokeWidth: LINE_WIDTH }
  ));

  // Rechter schietcirkel (gespiegeld)
  elements.push(path(
    `M ${round(width)} ${round(cy - goalHalf - circleR)} ` +
    `A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(width - circleR)} ${round(cy - goalHalf)} ` +
    `L ${round(width - circleR)} ${round(cy + goalHalf)} ` +
    `A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(width)} ${round(cy + goalHalf + circleR)}`,
    { stroke: color, strokeWidth: LINE_WIDTH }
  ));

  // Strafbalkstip (penalty stroke): 6.4m van de doellijn, gecentreerd
  const penaltySpot = 6.4 * scale;
  elements.push(circle(penaltySpot, cy, 0.15, { fill: color, stroke: color }));
  elements.push(circle(width - penaltySpot, cy, 0.15, { fill: color, stroke: color }));

  // Doelen
  elements.push(rect(-1.5, cy - goalHalf, 1.5, goalW, { stroke: color, strokeWidth: LINE_WIDTH, fill: 'rgba(255,255,255,0.2)' }));
  elements.push(rect(width, cy - goalHalf, 1.5, goalW, { stroke: color, strokeWidth: LINE_WIDTH, fill: 'rgba(255,255,255,0.2)' }));

  return elements;
};

const buildSoccerLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;
  const scale = width / 105;
  const color = '#FFFFFF';

  elements.push(rect(0, 0, width, height, { stroke: color, strokeWidth: 0.1 }));
  elements.push(line(cx, 0, cx, height, { stroke: color, strokeWidth: LINE_WIDTH }));
  elements.push(circle(cx, cy, 9.15 * scale, { stroke: color, strokeWidth: LINE_WIDTH }));
  elements.push(circle(cx, cy, 0.2, { fill: color, stroke: color }));

  const penaltyDepth = 16.5 * scale;
  const penaltyWidth = Math.min(40.32 * scale, height * 0.7);
  const penaltyY = cy - penaltyWidth / 2;
  elements.push(rect(0, penaltyY, penaltyDepth, penaltyWidth, { stroke: color, strokeWidth: LINE_WIDTH }));
  elements.push(rect(width - penaltyDepth, penaltyY, penaltyDepth, penaltyWidth, { stroke: color, strokeWidth: LINE_WIDTH }));

  const goalAreaDepth = 5.5 * scale;
  const goalAreaWidth = Math.min(18.32 * scale, height * 0.35);
  const goalAreaY = cy - goalAreaWidth / 2;
  elements.push(rect(0, goalAreaY, goalAreaDepth, goalAreaWidth, { stroke: color, strokeWidth: LINE_WIDTH }));
  elements.push(rect(width - goalAreaDepth, goalAreaY, goalAreaDepth, goalAreaWidth, { stroke: color, strokeWidth: LINE_WIDTH }));

  const goalWidth = Math.min(7.32 * scale, height * 0.15);
  elements.push(rect(-1.5, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: LINE_WIDTH, fill: 'rgba(255,255,255,0.2)' }));
  elements.push(rect(width, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: LINE_WIDTH, fill: 'rgba(255,255,255,0.2)' }));

  return elements;
};

const buildAthleticsLines = ({ width, height }) => {
  const elements = [];
  const laneWidth = 1.22;
  const laneCount = 8;
  const color = '#FFFFFF';

  // Ovale atletiekbaan: twee rechten (boven/onder) + twee halve cirkels (links/rechts)
  // Geometrie: de bochten hebben straal r = trackH/2. De rechten verbinden de
  // bochtcentra. Totale breedte = rechteLengte + 2*r, totale hoogte = 2*r.
  const margin = Math.max(3, Math.min(width, height) * 0.06);
  const trackW = width - margin * 2;
  const trackH = height - margin * 2;

  const curveR = trackH / 2;          // straal van de bochten
  const x0 = margin;
  const y0 = margin;
  const cy = y0 + curveR;             // verticale middenlijn van de baan

  // Bochtcentra: links en rechts, op de middenlijn
  // De rechten lopen horizontaal tussen de bochtcentra
  const leftCenterX = x0 + curveR;
  const rightCenterX = x0 + trackW - curveR;

  // Helper: teken een ovale baanlijn op gegeven inset (naar binnen toe)
  // Looprichting: tegen de klok in (standaard atletiek)
  const ovalPath = (inset) => {
    const r = curveR - inset;
    if (r <= 0) return null;
    // Bochtcentra verschuiven naar binnen bij kleinere banen
    const lcX = leftCenterX;            // linker bochtcentrum blijft op dezelfde x
    const rcX = rightCenterX;           // rechter bochtcentrum blijft op dezelfde x
    const topY = cy - r;                // bovenkant van deze baanlijn
    const botY = cy + r;                // onderkant van deze baanlijn

    return `M ${round(lcX)} ${round(topY)} ` +
      // Top rechte: van linker bochtcentrum naar rechter bochtcentrum
      `L ${round(rcX)} ${round(topY)} ` +
      // Rechterbocht: halve cirkel om (rcX, cy), bulgt naar RECHTS → sweep=0
      `A ${round(r)} ${round(r)} 0 0 0 ${round(rcX)} ${round(botY)} ` +
      // Bottom rechte: van rechter naar linker bochtcentrum
      `L ${round(lcX)} ${round(botY)} ` +
      // Linkerbocht: halve cirkel om (lcX, cy), bulgt naar LINKS → sweep=1
      `A ${round(r)} ${round(r)} 0 0 1 ${round(lcX)} ${round(topY)}`;
  };

  // Buitenlijn van de baan (dikke lijn)
  const outerPath = ovalPath(0);
  if (outerPath) {
    elements.push(path(outerPath, { stroke: color, strokeWidth: 0.1 }));
  }

  // Binnenlijn + baanlijnen (concentrische ovalen)
  for (let lane = 1; lane <= laneCount; lane++) {
    const lanePath = ovalPath(lane * laneWidth);
    if (lanePath) {
      elements.push(path(lanePath, {
        stroke: color,
        strokeWidth: lane === laneCount ? 0.08 : LINE_WIDTH * 0.6,
      }));
    }
  }

  // Start/finishlijn: verticale lijn over alle banen, op de rechter rechte
  // gepositioneerd net na de rechterbocht
  const finishX = rightCenterX + curveR * 0.15;
  elements.push(line(finishX, y0, finishX, y0 + trackH, { stroke: color, strokeWidth: 0.08 }));

  // 100m startlijn: op de linker rechte (tegenover de finish), gestippeld
  const startX = leftCenterX - curveR * 0.15;
  elements.push(line(startX, y0, startX, y0 + trackH, { stroke: color, strokeWidth: LINE_WIDTH * 0.6, dash: '0.3 0.2' }));

  // Wisselzones (estafette): gestippelde lijnen 10m voor en na de finish
  const exchangeOffset = Math.min(10, curveR * 0.3);
  elements.push(line(finishX - exchangeOffset, y0, finishX - exchangeOffset, y0 + trackH, { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.2 0.15' }));
  elements.push(line(finishX + exchangeOffset, y0, finishX + exchangeOffset, y0 + trackH, { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.2 0.15' }));

  // === INFIELD: grasveld met veldnummer-onderdelen ===
  const infieldInset = laneCount * laneWidth;
  const infieldR = curveR - infieldInset;
  const infieldTopY = cy - infieldR;
  const infieldBotY = cy + infieldR;
  const infieldLeftX = leftCenterX;
  const infieldRightX = rightCenterX;

  // Grasveld: groene vulling van de infield (binnen de binnenste baanlijn)
  const infieldPath = ovalPath(infieldInset);
  if (infieldPath) {
    elements.push(path(infieldPath, {
      stroke: color,
      strokeWidth: LINE_WIDTH * 0.6,
      fill: 'rgba(34, 139, 34, 0.35)', // grasgroen, semi-transparant over tartan
    }));
  }

  // --- Kogelstoten: cirkel + sector (in de infield, links) ---
  const shotPutR = 1.065; // officiële cirkel straal 2.135m diameter
  const shotPutCX = infieldLeftX + infieldR * 0.3;
  const shotPutCY = cy;
  // Cirkel
  elements.push(circle(shotPutCX, shotPutCY, shotPutR, { stroke: color, strokeWidth: LINE_WIDTH * 0.8, fill: 'rgba(255,255,255,0.15)' }));
  // Stopbord (voorkant van de cirkel)
  elements.push(line(shotPutCX - shotPutR, shotPutCY - 0.6, shotPutCX - shotPutR, shotPutCY + 0.6, { stroke: color, strokeWidth: LINE_WIDTH * 1.2 }));
  // Worps sector (34.92°): twee lijnen vanuit het centrum
  const sectorAngle = 34.92 * Math.PI / 180;
  const sectorLen = Math.min(infieldR * 0.8, 15);
  const a1 = -sectorAngle / 2;
  const a2 = sectorAngle / 2;
  elements.push(line(shotPutCX, shotPutCY, shotPutCX + Math.cos(a1) * sectorLen, shotPutCY + Math.sin(a1) * sectorLen, { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2' }));
  elements.push(line(shotPutCX, shotPutCY, shotPutCX + Math.cos(a2) * sectorLen, shotPutCY + Math.sin(a2) * sectorLen, { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2' }));
  // Boog van de sector
  elements.push(path(
    `M ${round(shotPutCX + Math.cos(a1) * sectorLen)} ${round(shotPutCY + Math.sin(a1) * sectorLen)} ` +
    `A ${round(sectorLen)} ${round(sectorLen)} 0 0 1 ${round(shotPutCX + Math.cos(a2) * sectorLen)} ${round(shotPutCY + Math.sin(a2) * sectorLen)}`,
    { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2' }
  ));

  // --- Verspringen: aanloop + zandbak (in de infield, onder) ---
  const ljRunwayW = 1.22;
  const ljRunwayL = Math.min(30, infieldRightX - infieldLeftX - 10);
  const ljPitL = 8;   // zandbak lengte
  const ljPitW = 2.75; // zandbak breedte
  const ljY = infieldBotY - infieldR * 0.25; // positie in de onderste infield
  const ljStartX = infieldLeftX + 3;
  // Aanloopstrook (twee parallelle lijnen)
  elements.push(line(ljStartX, ljY - ljRunwayW / 2, ljStartX + ljRunwayL, ljY - ljRunwayW / 2, { stroke: color, strokeWidth: LINE_WIDTH * 0.5 }));
  elements.push(line(ljStartX, ljY + ljRunwayW / 2, ljStartX + ljRunwayL, ljY + ljRunwayW / 2, { stroke: color, strokeWidth: LINE_WIDTH * 0.5 }));
  // Afzetbalk (1m voor de zandbak)
  const takeoffX = ljStartX + ljRunwayL;
  elements.push(line(takeoffX, ljY - ljRunwayW / 2, takeoffX, ljY + ljRunwayW / 2, { stroke: color, strokeWidth: LINE_WIDTH * 1.5 }));
  // Zandbak (rechthoek met zandkleur)
  elements.push(rect(takeoffX, ljY - ljPitW / 2, ljPitL, ljPitW, { stroke: color, strokeWidth: LINE_WIDTH * 0.8, fill: 'rgba(222, 184, 135, 0.5)' }));

  // --- Hoogspringen: halve cirkel + mat (in de infield, rechts) ---
  const hjR = 5;
  const hjCX = infieldRightX - infieldR * 0.25;
  const hjCY = infieldTopY + infieldR * 0.3;
  // Halve cirkel (sector) voor de aanloop
  elements.push(path(
    `M ${round(hjCX - hjR)} ${round(hjCY)} A ${round(hjR)} ${round(hjR)} 0 0 1 ${round(hjCX + hjR)} ${round(hjCY)}`,
    { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2' }
  ));
  // Landingsmat: twee matten naast elkaar (zoals in de praktijk)
  // Totale afmeting ca. 5×3m per mat
  const matW = 2.5;
  const matH = 3;
  elements.push(rect(hjCX - matW - 0.1, hjCY - matH / 2, matW, matH, { stroke: color, strokeWidth: LINE_WIDTH * 0.8, fill: 'rgba(65, 105, 225, 0.4)' }));
  elements.push(rect(hjCX + 0.1, hjCY - matH / 2, matW, matH, { stroke: color, strokeWidth: LINE_WIDTH * 0.8, fill: 'rgba(65, 105, 225, 0.4)' }));
  // Hoogspringstandaarden (twee kleine cirkels tussen de matten)
  elements.push(circle(hjCX, hjCY - 1.5, 0.15, { fill: color, stroke: color }));
  elements.push(circle(hjCX, hjCY + 1.5, 0.15, { fill: color, stroke: color }));

  // --- Discuswerpen: cirkel + sector (in de infield, rechtsonder) ---
  const discR = 1.25; // officiële cirkel straal 2.50m diameter
  const discCX = infieldRightX - infieldR * 0.2;
  const discCY = infieldBotY - infieldR * 0.2;
  elements.push(circle(discCX, discCY, discR, { stroke: color, strokeWidth: LINE_WIDTH * 0.8, fill: 'rgba(255,255,255,0.15)' }));
  // Discus sector (34.92°)
  const discSectorLen = Math.min(infieldR * 0.6, 12);
  const da1 = Math.PI - sectorAngle / 2; // richt naar links (infield in)
  const da2 = Math.PI + sectorAngle / 2;
  elements.push(line(discCX, discCY, discCX + Math.cos(da1) * discSectorLen, discCY + Math.sin(da1) * discSectorLen, { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2' }));
  elements.push(line(discCX, discCY, discCX + Math.cos(da2) * discSectorLen, discCY + Math.sin(da2) * discSectorLen, { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2' }));
  elements.push(path(
    `M ${round(discCX + Math.cos(da1) * discSectorLen)} ${round(discCY + Math.sin(da1) * discSectorLen)} ` +
    `A ${round(discSectorLen)} ${round(discSectorLen)} 0 0 1 ${round(discCX + Math.cos(da2) * discSectorLen)} ${round(discCY + Math.sin(da2) * discSectorLen)}`,
    { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2' }
  ));

  // --- Speerwerpen: aanloop + worpboog (in de infield, boven) ---
  const javRunwayW = 4; // speerwerp-aanloop is 4m breed
  const javRunwayL = Math.min(30, infieldRightX - infieldLeftX - 15);
  const javY = infieldTopY + infieldR * 0.15;
  const javStartX = infieldLeftX + 5;
  // Aanloopstrook (twee parallelle lijnen)
  elements.push(line(javStartX, javY - javRunwayW / 2, javStartX + javRunwayL, javY - javRunwayW / 2, { stroke: color, strokeWidth: LINE_WIDTH * 0.5 }));
  elements.push(line(javStartX, javY + javRunwayW / 2, javStartX + javRunwayL, javY + javRunwayW / 2, { stroke: color, strokeWidth: LINE_WIDTH * 0.5 }));
  // Worparc (boog waarvandaan geworpen wordt)
  const javArcR = 8;
  const javArcCX = javStartX + javRunwayL;
  elements.push(path(
    `M ${round(javArcCX)} ${round(javY - javRunwayW / 2)} A ${round(javArcR)} ${round(javArcR)} 0 0 1 ${round(javArcCX)} ${round(javY + javRunwayW / 2)}`,
    { stroke: color, strokeWidth: LINE_WIDTH * 1.2 }
  ))
  // Sectorlijnen voor speerwerpen (29° sector)
  const javSectorAngle = 29 * Math.PI / 180;
  const javSectorLen = Math.min(infieldR * 0.7, 20);
  elements.push(line(javArcCX, javY, javArcCX + Math.cos(-javSectorAngle / 2) * javSectorLen, javY + Math.sin(-javSectorAngle / 2) * javSectorLen, { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2' }));
  elements.push(line(javArcCX, javY, javArcCX + Math.cos(javSectorAngle / 2) * javSectorLen, javY + Math.sin(javSectorAngle / 2) * javSectorLen, { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2' }));

  return elements;
};

// ---------------------------------------------------------------------------
// Venue templates
// ---------------------------------------------------------------------------

export const VENUE_TEMPLATES = [
  {
    id: 'gymzaal-standard',
    nameNl: 'Gymzaal standaard',
    kind: 'indoor',
    background: 'hall',
    defaultDimensions: { width: 24, height: 14 },
    dimensionEditable: true,
    buildLineLayers: buildIndoorLines,
  },
  {
    id: 'gymzaal-klein',
    nameNl: 'Gymzaal klein',
    kind: 'indoor',
    background: 'hall',
    defaultDimensions: { width: 20, height: 12 },
    dimensionEditable: true,
    buildLineLayers: buildIndoorLines,
  },
  {
    id: 'sporthal-standard',
    nameNl: 'Sporthal standaard',
    kind: 'indoor',
    background: 'hall',
    defaultDimensions: { width: 44, height: 24 },
    dimensionEditable: true,
    buildLineLayers: buildIndoorLines,
  },
  {
    id: 'hockeyveld-standard',
    nameNl: 'Hockeyveld',
    kind: 'outdoor',
    background: 'field',
    defaultDimensions: { width: 91.4, height: 55 },
    dimensionEditable: false,
    buildLineLayers: buildHockeyLines,
  },
  {
    id: 'voetbalveld-standard',
    nameNl: 'Voetbalveld',
    kind: 'outdoor',
    background: 'field',
    defaultDimensions: { width: 105, height: 68 },
    dimensionEditable: false,
    buildLineLayers: buildSoccerLines,
  },
  {
    id: 'atletiek-standard',
    nameNl: 'Atletiekbaan',
    kind: 'outdoor',
    background: 'track',
    defaultDimensions: { width: 180, height: 100 },
    dimensionEditable: false,
    buildLineLayers: buildAthleticsLines,
  },
];

export const venueLookup = Object.fromEntries(VENUE_TEMPLATES.map((v) => [v.id, v]));

// ---------------------------------------------------------------------------
// Background colors — neutraal/licht voor indoor, natuurlijk voor outdoor
// ---------------------------------------------------------------------------

export const VENUE_BACKGROUNDS = {
  hall: '#E8E8E8',     // Neutraal lichtgrijs voor gymzaal/sporthal
  field: '#7AB87A',    // Grasgroen voor buitenvelden
  track: '#C17862',    // Tartan-rood voor atletiekbaan
  blanco: '#F5F5F5',   // Zeer lichtgrijs als geen lijnen actief zijn
};

export const getVenueBackground = (venue, activeLineModes) => {
  // Outdoor venues behouden altijd hun eigen achtergrond
  if (venue.kind === 'outdoor' || venue.background === 'field' || venue.background === 'track') {
    switch (venue.background) {
      case 'field':
        return { fill: VENUE_BACKGROUNDS.field, line: '#FFFFFF' };
      case 'track':
        return { fill: VENUE_BACKGROUNDS.track, line: '#FFFFFF' };
      default:
        return { fill: VENUE_BACKGROUNDS.field, line: '#FFFFFF' };
    }
  }

  // Indoor: lichtgrijs, of nog lichter als geen lijnen actief
  const modes = Array.isArray(activeLineModes) ? activeLineModes : (activeLineModes ? [activeLineModes] : []);
  if (modes.length === 0) {
    return { fill: VENUE_BACKGROUNDS.blanco, line: '#CCCCCC' };
  }

  return { fill: VENUE_BACKGROUNDS.hall, line: '#FFFFFF' };
};
