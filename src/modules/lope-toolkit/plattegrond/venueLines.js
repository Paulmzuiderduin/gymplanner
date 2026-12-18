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
const buildIndoorLines = ({ width, height }, activeModeIds = []) => {
  const hall = { width, height };
  const modes = Array.isArray(activeModeIds) ? activeModeIds : [activeModeIds];

  // Verzamel elementen per variant met zOrder
  const elementsWithZ = [];

  for (const modeId of modes) {
    const variant = courtVariantLookup[modeId];
    if (!variant) continue;

    const fit = computeMaxCopies(variant, hall);
    if (!fit.fits) continue; // sla niet-passende varianten over

    const elements = buildVariantLines(variant, hall);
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

  const circleR = 14.63 * scale;
  elements.push(path(
    `M 0 ${round(cy - circleR * 0.7)} A ${round(circleR)} ${round(circleR)} 0 0 1 ${round(circleR * 0.85)} ${round(cy)} A ${round(circleR)} ${round(circleR)} 0 0 1 0 ${round(cy + circleR * 0.7)}`,
    { stroke: color, strokeWidth: LINE_WIDTH }
  ));
  elements.push(path(
    `M ${round(width)} ${round(cy - circleR * 0.7)} A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(width - circleR * 0.85)} ${round(cy)} A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(width)} ${round(cy + circleR * 0.7)}`,
    { stroke: color, strokeWidth: LINE_WIDTH }
  ));

  const goalWidth = 3.66 * scale;
  elements.push(rect(-1.5, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: LINE_WIDTH, fill: 'rgba(255,255,255,0.2)' }));
  elements.push(rect(width, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: LINE_WIDTH, fill: 'rgba(255,255,255,0.2)' }));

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

  const insetX = Math.max(5, width * 0.08);
  const insetY = Math.max(5, height * 0.08);
  const trackW = width - insetX * 2;
  const trackH = height - insetY * 2;
  const outerRadius = Math.min(trackH / 2, trackW * 0.3);

  elements.push(rect(insetX, insetY, trackW, trackH, { stroke: color, strokeWidth: 0.1, rx: outerRadius }));

  for (let lane = 1; lane < laneCount; lane++) {
    const laneInset = lane * laneWidth;
    const laneRadius = Math.max(0, outerRadius - laneInset);
    elements.push(rect(
      insetX + laneInset, insetY + laneInset,
      trackW - laneInset * 2, trackH - laneInset * 2,
      { stroke: color, strokeWidth: LINE_WIDTH * 0.6, rx: laneRadius }
    ));
  }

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
    defaultDimensions: { width: 120, height: 80 },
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
