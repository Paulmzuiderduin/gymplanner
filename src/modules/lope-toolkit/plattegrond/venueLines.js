/**
 * Venue line builders — HAN ALO style.
 *
 * Design principles (from HAN Tekenprogramma PowerPoint):
 * - Bright, saturated colors (HAN palette: red, yellow, green, blue)
 * - Clean, minimal line markings — no chaotic overlaps
 * - Sport selector: show ONE sport's lines at a time, or 'all', or 'blanco'
 * - Thick, clear lines that are visible on screen and in print
 *
 * Line modes for indoor venues:
 * - 'blanco': just the outer boundary, no sport lines
 * - 'basketball': only basketball markings
 * - 'volleyball': only volleyball markings
 * - 'badminton': only badminton markings
 * - 'handball': only handball markings (sporthal)
 * - 'all': all sports combined (use sparingly — can be chaotic)
 *
 * All coordinates are in meters. Line widths are in meters.
 */

const round = (v) => Number(v.toFixed(3));

// HAN ALO color palette (from Tekenprogramma PowerPoint)
export const HAN_COLORS = {
  red: '#FF0000',
  yellow: '#FFFF00',
  green: '#00B050',
  blue: '#0070C0',
  orange: '#FF6600',
  purple: '#7030A0',
  white: '#FFFFFF',
  black: '#000000',
  courtBoundary: '#333333',
};

// Sport-specific line colors (HAN style — bright and clear)
export const LINE_COLORS = {
  court: '#FFFFFF',
  boundary: '#333333',
  basketball: HAN_COLORS.red,
  volleyball: HAN_COLORS.yellow,
  badminton: HAN_COLORS.blue,
  handball: HAN_COLORS.green,
  korfball: HAN_COLORS.orange,
  neutral: '#CCCCCC',
};

// Background colors per venue type
export const VENUE_BACKGROUNDS = {
  hall: '#F5F0E6',      // Light cream — gymzaal floor
  hallDark: '#E8DCC0',  // Darker cream
  field: '#7AB87A',     // Grass green
  fieldDark: '#5A9A5A', // Darker grass
  track: '#C17862',     // Athletics track red-brown
  blanco: '#FAFAFA',    // Nearly white — blanco mode
};

// ---------------------------------------------------------------------------
// Element factories
// ---------------------------------------------------------------------------

const rect = (x, y, width, height, opts = {}) => ({
  type: 'rect', x: round(x), y: round(y), width: round(width), height: round(height),
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? 0.08,
  fill: opts.fill || 'none',
  rx: opts.rx || 0,
  dash: opts.dash,
});

const line = (x1, y1, x2, y2, opts = {}) => ({
  type: 'line', x1: round(x1), y1: round(y1), x2: round(x2), y2: round(y2),
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? 0.08,
  dash: opts.dash,
});

const circle = (cx, cy, r, opts = {}) => ({
  type: 'circle', cx: round(cx), cy: round(cy), r: round(r),
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? 0.08,
  fill: opts.fill || 'none',
});

const path = (d, opts = {}) => ({
  type: 'path', d,
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? 0.08,
  fill: opts.fill || 'none',
  dash: opts.dash,
});

// ---------------------------------------------------------------------------
// Boundary helper — always drawn regardless of mode
// ---------------------------------------------------------------------------

const buildBoundary = ({ width, height }) => [
  rect(0.15, 0.15, width - 0.3, height - 0.3, {
    stroke: LINE_COLORS.boundary,
    strokeWidth: 0.1,
  }),
];

// ---------------------------------------------------------------------------
// Basketball lines (FIBA) — clean and minimal
// ---------------------------------------------------------------------------

const buildBasketballLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;
  const color = LINE_COLORS.basketball;

  // Full court boundary
  const margin = 1;
  const courtW = width - margin * 2;
  const courtH = height - margin * 2;

  elements.push(rect(margin, margin, courtW, courtH, { stroke: color, strokeWidth: 0.1 }));

  // Halfway line
  elements.push(line(cx, margin, cx, height - margin, { stroke: color, strokeWidth: 0.08 }));

  // Center circle
  elements.push(circle(cx, cy, 1.8, { stroke: color, strokeWidth: 0.08 }));

  // Key areas (both ends) — simplified
  const keyW = Math.min(5.8, courtW * 0.2);
  const keyH = Math.min(4.9, courtH * 0.35);
  const keyY = cy - keyH / 2;

  elements.push(rect(margin, keyY, keyW, keyH, { stroke: color, strokeWidth: 0.08 }));
  elements.push(rect(width - margin - keyW, keyY, keyW, keyH, { stroke: color, strokeWidth: 0.08 }));

  // Free-throw circles
  elements.push(circle(margin + keyW, cy, 1.8, { stroke: color, strokeWidth: 0.06 }));
  elements.push(circle(width - margin - keyW, cy, 1.8, { stroke: color, strokeWidth: 0.06 }));

  // Three-point arcs (simplified)
  const threePtR = Math.min(6.75, courtH * 0.4);
  elements.push(path(
    `M ${round(margin)} ${round(cy - threePtR * 0.85)} A ${round(threePtR)} ${round(threePtR)} 0 0 1 ${round(margin)} ${round(cy + threePtR * 0.85)}`,
    { stroke: color, strokeWidth: 0.08 }
  ));
  elements.push(path(
    `M ${round(width - margin)} ${round(cy - threePtR * 0.85)} A ${round(threePtR)} ${round(threePtR)} 0 0 0 ${round(width - margin)} ${round(cy + threePtR * 0.85)}`,
    { stroke: color, strokeWidth: 0.08 }
  ));

  return elements;
};

// ---------------------------------------------------------------------------
// Volleyball lines (FIVB) — clean center court
// ---------------------------------------------------------------------------

const buildVolleyballLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;
  const color = LINE_COLORS.volleyball;

  // Court dimensions (18x9m scaled to fit)
  const courtW = Math.min(18, width * 0.6);
  const courtH = Math.min(9, height * 0.7);
  const courtX = cx - courtW / 2;
  const courtY = cy - courtH / 2;

  // Court boundary — thick yellow line
  elements.push(rect(courtX, courtY, courtW, courtH, { stroke: color, strokeWidth: 0.12 }));

  // Center line (net)
  elements.push(line(cx, courtY, cx, courtY + courtH, { stroke: color, strokeWidth: 0.1 }));

  // Attack lines (3m from center)
  const attackOffset = courtW * (3 / 18);
  elements.push(line(cx - attackOffset, courtY, cx - attackOffset, courtY + courtH, {
    stroke: color, strokeWidth: 0.08, dash: '0.3 0.2',
  }));
  elements.push(line(cx + attackOffset, courtY, cx + attackOffset, courtY + courtH, {
    stroke: color, strokeWidth: 0.08, dash: '0.3 0.2',
  }));

  return elements;
};

// ---------------------------------------------------------------------------
// Badminton lines (BWF) — two side courts
// ---------------------------------------------------------------------------

const buildBadmintonLines = ({ width, height }) => {
  const elements = [];
  const cy = height / 2;
  const color = LINE_COLORS.badminton;

  // Court dimensions (13.4 x 6.1m doubles)
  const courtW = Math.min(6.1, width * 0.22);
  const courtH = Math.min(13.4, height * 0.8);
  const courtY = cy - courtH / 2;

  // Left court
  const leftX = width * 0.08;
  elements.push(rect(leftX, courtY, courtW, courtH, { stroke: color, strokeWidth: 0.1 }));
  // Short service lines
  const shortService = courtH * (1.98 / 13.4);
  elements.push(line(leftX, courtY + courtH / 2 - shortService, leftX + courtW, courtY + courtH / 2 - shortService, { stroke: color, strokeWidth: 0.06 }));
  elements.push(line(leftX, courtY + courtH / 2 + shortService, leftX + courtW, courtY + courtH / 2 + shortService, { stroke: color, strokeWidth: 0.06 }));
  // Center line
  elements.push(line(leftX + courtW / 2, courtY, leftX + courtW / 2, courtY + courtH, { stroke: color, strokeWidth: 0.06 }));
  // Long service line (doubles)
  const longService = courtH * (0.76 / 13.4);
  elements.push(line(leftX, courtY + longService, leftX + courtW, courtY + longService, { stroke: color, strokeWidth: 0.06 }));
  elements.push(line(leftX, courtY + courtH - longService, leftX + courtW, courtY + courtH - longService, { stroke: color, strokeWidth: 0.06 }));

  // Right court (mirrored)
  const rightX = width - leftX - courtW;
  elements.push(rect(rightX, courtY, courtW, courtH, { stroke: color, strokeWidth: 0.1 }));
  elements.push(line(rightX, courtY + courtH / 2 - shortService, rightX + courtW, courtY + courtH / 2 - shortService, { stroke: color, strokeWidth: 0.06 }));
  elements.push(line(rightX, courtY + courtH / 2 + shortService, rightX + courtW, courtY + courtH / 2 + shortService, { stroke: color, strokeWidth: 0.06 }));
  elements.push(line(rightX + courtW / 2, courtY, rightX + courtW / 2, courtY + courtH, { stroke: color, strokeWidth: 0.06 }));
  elements.push(line(rightX, courtY + longService, rightX + courtW, courtY + longService, { stroke: color, strokeWidth: 0.06 }));
  elements.push(line(rightX, courtY + courtH - longService, rightX + courtW, courtY + courtH - longService, { stroke: color, strokeWidth: 0.06 }));

  return elements;
};

// ---------------------------------------------------------------------------
// Handball lines (IHF) — for sporthal
// ---------------------------------------------------------------------------

const buildHandballLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;
  const color = LINE_COLORS.handball;

  // Court 40x20m scaled to fit
  const courtW = Math.min(40, width - 4);
  const courtH = Math.min(20, height - 4);
  const courtX = cx - courtW / 2;
  const courtY = cy - courtH / 2;
  const scale = courtW / 40;

  elements.push(rect(courtX, courtY, courtW, courtH, { stroke: color, strokeWidth: 0.12 }));
  elements.push(line(cx, courtY, cx, courtY + courtH, { stroke: color, strokeWidth: 0.1 }));
  elements.push(circle(cx, cy, 3 * scale, { stroke: color, strokeWidth: 0.08 }));

  // Goal areas (6m D-shape)
  const goalAreaR = 6 * scale;
  elements.push(path(
    `M ${round(courtX)} ${round(cy - goalAreaR)} A ${round(goalAreaR)} ${round(goalAreaR)} 0 0 1 ${round(courtX)} ${round(cy + goalAreaR)}`,
    { stroke: color, strokeWidth: 0.1 }
  ));
  elements.push(path(
    `M ${round(courtX + courtW)} ${round(cy - goalAreaR)} A ${round(goalAreaR)} ${round(goalAreaR)} 0 0 0 ${round(courtX + courtW)} ${round(cy + goalAreaR)}`,
    { stroke: color, strokeWidth: 0.1 }
  ));

  // Free-throw line (9m, dashed)
  const freeThrowR = 9 * scale;
  elements.push(path(
    `M ${round(courtX)} ${round(cy - freeThrowR)} A ${round(freeThrowR)} ${round(freeThrowR)} 0 0 1 ${round(courtX)} ${round(cy + freeThrowR)}`,
    { stroke: color, strokeWidth: 0.06, dash: '0.2 0.15' }
  ));
  elements.push(path(
    `M ${round(courtX + courtW)} ${round(cy - freeThrowR)} A ${round(freeThrowR)} ${round(freeThrowR)} 0 0 0 ${round(courtX + courtW)} ${round(cy + freeThrowR)}`,
    { stroke: color, strokeWidth: 0.06, dash: '0.2 0.15' }
  ));

  // Goals
  const goalW = 3 * scale;
  elements.push(rect(courtX - 0.5, cy - goalW / 2, 1, goalW, { stroke: color, strokeWidth: 0.1, fill: 'rgba(0,176,80,0.2)' }));
  elements.push(rect(courtX + courtW - 0.5, cy - goalW / 2, 1, goalW, { stroke: color, strokeWidth: 0.1, fill: 'rgba(0,176,80,0.2)' }));

  return elements;
};

// ---------------------------------------------------------------------------
// Gymzaal builder — with mode selection
// ---------------------------------------------------------------------------

const buildGymzaalLines = ({ width, height }, mode = 'all') => {
  const elements = [...buildBoundary({ width, height })];

  if (mode === 'blanco') return elements;

  if (mode === 'basketball' || mode === 'all') {
    elements.push(...buildBasketballLines({ width, height }));
  }
  if (mode === 'volleyball' || mode === 'all') {
    elements.push(...buildVolleyballLines({ width, height }));
  }
  if (mode === 'badminton' || mode === 'all') {
    elements.push(...buildBadmintonLines({ width, height }));
  }

  return elements;
};

// ---------------------------------------------------------------------------
// Sporthal builder — with mode selection
// ---------------------------------------------------------------------------

const buildSporthalLines = ({ width, height }, mode = 'all') => {
  const elements = [...buildBoundary({ width, height })];

  if (mode === 'blanco') return elements;

  if (mode === 'handball' || mode === 'all') {
    elements.push(...buildHandballLines({ width, height }));
  }
  if (mode === 'basketball' || mode === 'all') {
    elements.push(...buildBasketballLines({ width, height }));
  }
  if (mode === 'volleyball' || mode === 'all') {
    elements.push(...buildVolleyballLines({ width, height }));
  }

  return elements;
};

// ---------------------------------------------------------------------------
// Outdoor venue builders (unchanged — single sport per venue)
// ---------------------------------------------------------------------------

const buildHockeyLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;
  const scale = width / 91.4;
  const color = LINE_COLORS.court;

  elements.push(rect(0, 0, width, height, { stroke: color, strokeWidth: 0.15 }));
  elements.push(line(cx, 0, cx, height, { stroke: color, strokeWidth: 0.1 }));

  const line23 = 22.9 * scale;
  elements.push(line(line23, 0, line23, height, { stroke: color, strokeWidth: 0.08 }));
  elements.push(line(width - line23, 0, width - line23, height, { stroke: color, strokeWidth: 0.08 }));

  elements.push(circle(cx, cy, 0.15, { fill: color, strokeWidth: 0.05 }));

  const circleR = 14.63 * scale;
  elements.push(path(
    `M 0 ${round(cy - circleR * 0.7)} A ${round(circleR)} ${round(circleR)} 0 0 1 ${round(circleR * 0.85)} ${round(cy)} A ${round(circleR)} ${round(circleR)} 0 0 1 0 ${round(cy + circleR * 0.7)}`,
    { stroke: color, strokeWidth: 0.1 }
  ));
  elements.push(path(
    `M ${round(width)} ${round(cy - circleR * 0.7)} A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(width - circleR * 0.85)} ${round(cy)} A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(width)} ${round(cy + circleR * 0.7)}`,
    { stroke: color, strokeWidth: 0.1 }
  ));

  const goalWidth = 3.66 * scale;
  elements.push(rect(-1.5, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: 0.08, fill: 'rgba(255,255,255,0.2)' }));
  elements.push(rect(width, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: 0.08, fill: 'rgba(255,255,255,0.2)' }));

  return elements;
};

const buildSoccerLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;
  const scale = width / 105;
  const color = LINE_COLORS.court;

  elements.push(rect(0, 0, width, height, { stroke: color, strokeWidth: 0.15 }));
  elements.push(line(cx, 0, cx, height, { stroke: color, strokeWidth: 0.1 }));
  elements.push(circle(cx, cy, 9.15 * scale, { stroke: color, strokeWidth: 0.08 }));
  elements.push(circle(cx, cy, 0.2, { fill: color, strokeWidth: 0.05 }));

  const penaltyDepth = 16.5 * scale;
  const penaltyWidth = Math.min(40.32 * scale, height * 0.7);
  const penaltyY = cy - penaltyWidth / 2;
  elements.push(rect(0, penaltyY, penaltyDepth, penaltyWidth, { stroke: color, strokeWidth: 0.1 }));
  elements.push(rect(width - penaltyDepth, penaltyY, penaltyDepth, penaltyWidth, { stroke: color, strokeWidth: 0.1 }));

  const goalAreaDepth = 5.5 * scale;
  const goalAreaWidth = Math.min(18.32 * scale, height * 0.35);
  const goalAreaY = cy - goalAreaWidth / 2;
  elements.push(rect(0, goalAreaY, goalAreaDepth, goalAreaWidth, { stroke: color, strokeWidth: 0.08 }));
  elements.push(rect(width - goalAreaDepth, goalAreaY, goalAreaDepth, goalAreaWidth, { stroke: color, strokeWidth: 0.08 }));

  const goalWidth = Math.min(7.32 * scale, height * 0.15);
  elements.push(rect(-1.5, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: 0.08, fill: 'rgba(255,255,255,0.2)' }));
  elements.push(rect(width, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: 0.08, fill: 'rgba(255,255,255,0.2)' }));

  return elements;
};

const buildAthleticsLines = ({ width, height }) => {
  const elements = [];
  const laneWidth = 1.22;
  const laneCount = 8;
  const color = LINE_COLORS.court;

  const insetX = Math.max(5, width * 0.08);
  const insetY = Math.max(5, height * 0.08);
  const trackW = width - insetX * 2;
  const trackH = height - insetY * 2;
  const outerRadius = Math.min(trackH / 2, trackW * 0.3);

  elements.push(rect(insetX, insetY, trackW, trackH, { stroke: color, strokeWidth: 0.15, rx: outerRadius }));

  for (let lane = 1; lane < laneCount; lane++) {
    const laneInset = lane * laneWidth;
    const laneRadius = Math.max(0, outerRadius - laneInset);
    elements.push(rect(
      insetX + laneInset, insetY + laneInset,
      trackW - laneInset * 2, trackH - laneInset * 2,
      { stroke: color, strokeWidth: 0.05, rx: laneRadius }
    ));
  }

  return elements;
};

// ---------------------------------------------------------------------------
// Venue templates with line mode support
// ---------------------------------------------------------------------------

export const GYMZAAL_LINE_MODES = [
  { id: 'blanco', label: 'Blanco (alleen grens)', color: '#FAFAFA' },
  { id: 'basketball', label: 'Basketbal', color: LINE_COLORS.basketball },
  { id: 'volleyball', label: 'Volleybal', color: LINE_COLORS.volleyball },
  { id: 'badminton', label: 'Badminton', color: LINE_COLORS.badminton },
  { id: 'all', label: 'Alle lijnen', color: '#888888' },
];

export const SPORTHAL_LINE_MODES = [
  { id: 'blanco', label: 'Blanco (alleen grens)', color: '#FAFAFA' },
  { id: 'handball', label: 'Handbal', color: LINE_COLORS.handball },
  { id: 'basketball', label: 'Basketbal', color: LINE_COLORS.basketball },
  { id: 'volleyball', label: 'Volleybal', color: LINE_COLORS.volleyball },
  { id: 'all', label: 'Alle lijnen', color: '#888888' },
];

export const VENUE_TEMPLATES = [
  {
    id: 'gymzaal-standard',
    nameNl: 'Gymzaal standaard',
    kind: 'indoor',
    background: 'hall',
    defaultDimensions: { width: 28, height: 16 },
    dimensionEditable: true,
    lineModes: GYMZAAL_LINE_MODES,
    defaultLineMode: 'basketball',
    buildLineLayers: buildGymzaalLines,
  },
  {
    id: 'gymzaal-klein',
    nameNl: 'Gymzaal klein',
    kind: 'indoor',
    background: 'hall',
    defaultDimensions: { width: 22, height: 14 },
    dimensionEditable: true,
    lineModes: GYMZAAL_LINE_MODES,
    defaultLineMode: 'basketball',
    buildLineLayers: buildGymzaalLines,
  },
  {
    id: 'sporthal-standard',
    nameNl: 'Sporthal standaard',
    kind: 'indoor',
    background: 'hall',
    defaultDimensions: { width: 44, height: 24 },
    dimensionEditable: true,
    lineModes: SPORTHAL_LINE_MODES,
    defaultLineMode: 'handball',
    buildLineLayers: buildSporthalLines,
  },
  {
    id: 'hockeyveld-standard',
    nameNl: 'Hockeyveld',
    kind: 'outdoor',
    background: 'field',
    defaultDimensions: { width: 91.4, height: 55 },
    dimensionEditable: false,
    lineModes: null, // Single sport — no mode selection
    defaultLineMode: null,
    buildLineLayers: buildHockeyLines,
  },
  {
    id: 'voetbalveld-standard',
    nameNl: 'Voetbalveld',
    kind: 'outdoor',
    background: 'field',
    defaultDimensions: { width: 105, height: 68 },
    dimensionEditable: false,
    lineModes: null,
    defaultLineMode: null,
    buildLineLayers: buildSoccerLines,
  },
  {
    id: 'atletiek-standard',
    nameNl: 'Atletiekbaan',
    kind: 'outdoor',
    background: 'track',
    defaultDimensions: { width: 120, height: 80 },
    dimensionEditable: false,
    lineModes: null,
    defaultLineMode: null,
    buildLineLayers: buildAthleticsLines,
  },
];

export const venueLookup = Object.fromEntries(VENUE_TEMPLATES.map((v) => [v.id, v]));

// ---------------------------------------------------------------------------
// Background colors
// ---------------------------------------------------------------------------

export const getVenueBackground = (venue, lineMode) => {
  // Blanco mode uses a near-white background
  if (lineMode === 'blanco') {
    return { fill: VENUE_BACKGROUNDS.blanco, line: '#CCCCCC' };
  }

  switch (venue.background) {
    case 'field':
      return { fill: VENUE_BACKGROUNDS.field, line: '#FFFFFF' };
    case 'track':
      return { fill: VENUE_BACKGROUNDS.track, line: '#FFFFFF' };
    case 'hall':
    default:
      return { fill: VENUE_BACKGROUNDS.hall, line: '#FFFFFF' };
  }
};
