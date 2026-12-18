/**
 * Venue line builders — Dutch NISAV standard.
 *
 * Official Dutch sports floor marking standards:
 * - Line width: 50mm (0.05m) for all sports
 * - Basketball: Red RAL 3020 (#D40000), court 28×15m
 * - Volleyball: Yellow RAL 1023 (#F5C800), court 18×9m
 * - Badminton: Blue RAL 5012 (#0055AA), court 13.4×6.1m (doubles)
 * - Handball/combiveld: Black RAL 9005 (#000000), court 40×20m
 *
 * Design principle: ONE sport clearly visible at a time.
 * Use 'blanco' for custom setups without preset lines.
 * Source: NISAV informatieblad sportvloerbelijning
 */

const round = (v) => Number(v.toFixed(3));

// Official Dutch RAL colors for sports floor markings
export const RAL_COLORS = {
  basketball: '#D40000',   // RAL 3020 — Verkeersrood
  volleyball: '#F5C800',   // RAL 1023 — Verkeersgeel
  badminton: '#0055AA',    // RAL 5012 — Lichtblauw
  handball: '#222222',     // RAL 9005 — Zwart (combiveld)
  boundary: '#555555',     // Grijs voor zaalgrens
  court: '#FFFFFF',        // Wit voor buitenlijnen (outdoor)
};

export const LINE_COLORS = {
  court: RAL_COLORS.court,
  boundary: RAL_COLORS.boundary,
  basketball: RAL_COLORS.basketball,
  volleyball: RAL_COLORS.volleyball,
  badminton: RAL_COLORS.badminton,
  handball: RAL_COLORS.handball,
  korfball: RAL_COLORS.handball,
  neutral: '#CCCCCC',
};

// NISAV standard line width: 50mm = 0.05m
const LW = 0.05;
const LW_BOUNDARY = 0.08;

// ---------------------------------------------------------------------------
// Element factories
// ---------------------------------------------------------------------------

const rect = (x, y, width, height, opts = {}) => ({
  type: 'rect', x: round(x), y: round(y), width: round(width), height: round(height),
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? LW,
  fill: opts.fill || 'none',
  rx: opts.rx || 0,
  dash: opts.dash,
});

const line = (x1, y1, x2, y2, opts = {}) => ({
  type: 'line', x1: round(x1), y1: round(y1), x2: round(x2), y2: round(y2),
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? LW,
  dash: opts.dash,
});

const circle = (cx, cy, r, opts = {}) => ({
  type: 'circle', cx: round(cx), cy: round(cy), r: round(r),
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? LW,
  fill: opts.fill || 'none',
});

const path = (d, opts = {}) => ({
  type: 'path', d,
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? LW,
  fill: opts.fill || 'none',
  dash: opts.dash,
});

// ---------------------------------------------------------------------------
// Boundary — always drawn
// ---------------------------------------------------------------------------

const buildBoundary = ({ width, height }) => [
  rect(0.1, 0.1, width - 0.2, height - 0.2, {
    stroke: LINE_COLORS.boundary,
    strokeWidth: LW_BOUNDARY,
  }),
];

// ---------------------------------------------------------------------------
// Basketball — FIBA 28×15m, scaled to fit venue
// One full court, centered
// ---------------------------------------------------------------------------

const buildBasketballLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.basketball;

  // FIBA court: 28×15m. Scale to fit venue with margin.
  const margin = 1.5;
  const availW = width - margin * 2;
  const availH = height - margin * 2;
  const scale = Math.min(availW / 28, availH / 15);
  const courtW = 28 * scale;
  const courtH = 15 * scale;
  const x0 = (width - courtW) / 2;
  const y0 = (height - courtH) / 2;
  const cx = width / 2;
  const cy = height / 2;

  // Court boundary
  elements.push(rect(x0, y0, courtW, courtH, { stroke: color, strokeWidth: LW }));

  // Halfway line
  elements.push(line(cx, y0, cx, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Center circle (r=1.80m)
  elements.push(circle(cx, cy, 1.80 * scale, { stroke: color, strokeWidth: LW }));

  // Key/paint area (5.80m × 4.90m) at each end
  const keyW = 5.80 * scale;
  const keyH = 4.90 * scale;
  const keyY = cy - keyH / 2;
  elements.push(rect(x0, keyY, keyW, keyH, { stroke: color, strokeWidth: LW }));
  elements.push(rect(x0 + courtW - keyW, keyY, keyW, keyH, { stroke: color, strokeWidth: LW }));

  // Free-throw circle (r=1.80m) at top of key
  elements.push(circle(x0 + keyW, cy, 1.80 * scale, { stroke: color, strokeWidth: LW }));
  elements.push(circle(x0 + courtW - keyW, cy, 1.80 * scale, { stroke: color, strokeWidth: LW }));

  // Three-point line (6.75m arc from basket center)
  // Basket is 1.575m from baseline
  const basketOffset = 1.575 * scale;
  const threePtR = 6.75 * scale;
  const cornerThreeX = x0 + 0.90 * scale; // 0.90m from sideline

  // Left three-point line
  elements.push(line(cornerThreeX, y0, cornerThreeX, cy - 2.99 * scale, { stroke: color, strokeWidth: LW }));
  elements.push(path(
    `M ${round(cornerThreeX)} ${round(cy - 2.99 * scale)} A ${round(threePtR)} ${round(threePtR)} 0 0 1 ${round(cornerThreeX)} ${round(cy + 2.99 * scale)}`,
    { stroke: color, strokeWidth: LW }
  ));
  elements.push(line(cornerThreeX, cy + 2.99 * scale, cornerThreeX, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Right three-point line (mirrored)
  const cornerThreeXRight = x0 + courtW - 0.90 * scale;
  elements.push(line(cornerThreeXRight, y0, cornerThreeXRight, cy - 2.99 * scale, { stroke: color, strokeWidth: LW }));
  elements.push(path(
    `M ${round(cornerThreeXRight)} ${round(cy - 2.99 * scale)} A ${round(threePtR)} ${round(threePtR)} 0 0 0 ${round(cornerThreeXRight)} ${round(cy + 2.99 * scale)}`,
    { stroke: color, strokeWidth: LW }
  ));
  elements.push(line(cornerThreeXRight, cy + 2.99 * scale, cornerThreeXRight, y0 + courtH, { stroke: color, strokeWidth: LW }));

  return elements;
};

// ---------------------------------------------------------------------------
// Volleyball — FIVB 18×9m, centered
// ---------------------------------------------------------------------------

const buildVolleyballLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.volleyball;

  // FIVB court: 18×9m
  const margin = 1.5;
  const availW = width - margin * 2;
  const availH = height - margin * 2;
  const scale = Math.min(availW / 18, availH / 9);
  const courtW = 18 * scale;
  const courtH = 9 * scale;
  const x0 = (width - courtW) / 2;
  const y0 = (height - courtH) / 2;
  const cx = width / 2;

  // Court boundary
  elements.push(rect(x0, y0, courtW, courtH, { stroke: color, strokeWidth: LW }));

  // Center line (under net)
  elements.push(line(cx, y0, cx, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Attack lines (3m from center line on each side)
  const attackOffset = 3 * scale;
  elements.push(line(cx - attackOffset, y0, cx - attackOffset, y0 + courtH, { stroke: color, strokeWidth: LW }));
  elements.push(line(cx + attackOffset, y0, cx + attackOffset, y0 + courtH, { stroke: color, strokeWidth: LW }));

  return elements;
};

// ---------------------------------------------------------------------------
// Badminton — BWF 13.4×6.1m (doubles), two courts side by side
// ---------------------------------------------------------------------------

const buildBadmintonLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.badminton;

  // BWF doubles court: 13.4×6.1m
  // In a typical gymzaal, badminton courts run across the width
  const margin = 1.5;
  const availW = width - margin * 2;
  const availH = height - margin * 2;

  // Court oriented with long side along venue width
  const scale = Math.min(availW / 13.4, availH / 6.1);
  const courtW = 13.4 * scale;
  const courtH = 6.1 * scale;

  // Two courts side by side (along height)
  const gap = 1.0;
  const totalH = courtH * 2 + gap;
  const y0 = (height - totalH) / 2;
  const x0 = (width - courtW) / 2;

  for (let court = 0; court < 2; court++) {
    const cy0 = y0 + court * (courtH + gap);
    const cyMid = cy0 + courtH / 2;

    // Court boundary
    elements.push(rect(x0, cy0, courtW, courtH, { stroke: color, strokeWidth: LW }));

    // Short service line (1.98m from net on each side)
    const shortService = 1.98 * scale;
    elements.push(line(x0, cyMid - shortService, x0 + courtW, cyMid - shortService, { stroke: color, strokeWidth: LW }));
    elements.push(line(x0, cyMid + shortService, x0 + courtW, cyMid + shortService, { stroke: color, strokeWidth: LW }));

    // Doubles long service line (0.76m from back boundary)
    const longService = 0.76 * scale;
    elements.push(line(x0, cy0 + longService, x0 + courtW, cy0 + longService, { stroke: color, strokeWidth: LW }));
    elements.push(line(x0, cy0 + courtH - longService, x0 + courtW, cy0 + courtH - longService, { stroke: color, strokeWidth: LW }));

    // Center line (from short service line to back boundary)
    const centerX = x0 + courtW / 2;
    elements.push(line(centerX, cy0, centerX, cyMid - shortService, { stroke: color, strokeWidth: LW }));
    elements.push(line(centerX, cyMid + shortService, centerX, cy0 + courtH, { stroke: color, strokeWidth: LW }));

    // Singles sidelines (0.46m inside doubles sidelines)
    const singlesInset = 0.46 * scale;
    elements.push(line(x0 + singlesInset, cy0 + longService, x0 + singlesInset, cy0 + courtH - longService, { stroke: color, strokeWidth: LW * 0.6, dash: '0.15 0.1' }));
    elements.push(line(x0 + courtW - singlesInset, cy0 + longService, x0 + courtW - singlesInset, cy0 + courtH - longService, { stroke: color, strokeWidth: LW * 0.6, dash: '0.15 0.1' }));
  }

  return elements;
};

// ---------------------------------------------------------------------------
// Handball — IHF 40×20m, for sporthal
// ---------------------------------------------------------------------------

const buildHandballLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.handball;

  const margin = 2;
  const availW = width - margin * 2;
  const availH = height - margin * 2;
  const scale = Math.min(availW / 40, availH / 20);
  const courtW = 40 * scale;
  const courtH = 20 * scale;
  const x0 = (width - courtW) / 2;
  const y0 = (height - courtH) / 2;
  const cx = width / 2;
  const cy = height / 2;

  // Court boundary
  elements.push(rect(x0, y0, courtW, courtH, { stroke: color, strokeWidth: LW }));

  // Halfway line
  elements.push(line(cx, y0, cx, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Center circle (r=3m... actually the center mark is just a spot)
  elements.push(circle(cx, cy, 0.15, { fill: color, strokeWidth: LW }));

  // Goal area line (6m D-shape)
  const goalAreaR = 6 * scale;
  const goalWidth = 3 * scale;
  const goalPostOffset = goalWidth / 2;

  // Left goal area
  elements.push(path(
    `M ${round(x0)} ${round(cy - goalPostOffset - 3 * scale)} ` +
    `L ${round(x0 + 3 * scale)} ${round(cy - goalPostOffset - 3 * scale)} ` +
    `A ${round(goalAreaR)} ${round(goalAreaR)} 0 0 1 ${round(x0 + 3 * scale)} ${round(cy + goalPostOffset + 3 * scale)} ` +
    `L ${round(x0)} ${round(cy + goalPostOffset + 3 * scale)}`,
    { stroke: color, strokeWidth: LW }
  ));

  // Right goal area (mirrored)
  elements.push(path(
    `M ${round(x0 + courtW)} ${round(cy - goalPostOffset - 3 * scale)} ` +
    `L ${round(x0 + courtW - 3 * scale)} ${round(cy - goalPostOffset - 3 * scale)} ` +
    `A ${round(goalAreaR)} ${round(goalAreaR)} 0 0 0 ${round(x0 + courtW - 3 * scale)} ${round(cy + goalPostOffset + 3 * scale)} ` +
    `L ${round(x0 + courtW)} ${round(cy + goalPostOffset + 3 * scale)}`,
    { stroke: color, strokeWidth: LW }
  ));

  // Free-throw line (9m, dashed)
  const freeThrowR = 9 * scale;
  elements.push(path(
    `M ${round(x0 + 3 * scale)} ${round(cy - goalPostOffset - 6 * scale)} ` +
    `A ${round(freeThrowR)} ${round(freeThrowR)} 0 0 1 ${round(x0 + 3 * scale)} ${round(cy + goalPostOffset + 6 * scale)}`,
    { stroke: color, strokeWidth: LW, dash: '0.15 0.12' }
  ));
  elements.push(path(
    `M ${round(x0 + courtW - 3 * scale)} ${round(cy - goalPostOffset - 6 * scale)} ` +
    `A ${round(freeThrowR)} ${round(freeThrowR)} 0 0 0 ${round(x0 + courtW - 3 * scale)} ${round(cy + goalPostOffset + 6 * scale)}`,
    { stroke: color, strokeWidth: LW, dash: '0.15 0.12' }
  ));

  // 7m penalty mark
  elements.push(circle(x0 + 7 * scale, cy, 0.15, { fill: color, strokeWidth: LW }));
  elements.push(circle(x0 + courtW - 7 * scale, cy, 0.15, { fill: color, strokeWidth: LW }));

  // Goals (3m wide)
  elements.push(rect(x0 - 0.6, cy - goalWidth / 2, 0.6, goalWidth, { stroke: color, strokeWidth: LW, fill: 'rgba(0,0,0,0.15)' }));
  elements.push(rect(x0 + courtW, cy - goalWidth / 2, 0.6, goalWidth, { stroke: color, strokeWidth: LW, fill: 'rgba(0,0,0,0.15)' }));

  return elements;
};

// ---------------------------------------------------------------------------
// Gymzaal builder — mode selection
// ---------------------------------------------------------------------------

const buildGymzaalLines = ({ width, height }, mode = 'basketball') => {
  const elements = [...buildBoundary({ width, height })];

  if (mode === 'blanco') return elements;
  if (mode === 'basketball') return [...elements, ...buildBasketballLines({ width, height })];
  if (mode === 'volleyball') return [...elements, ...buildVolleyballLines({ width, height })];
  if (mode === 'badminton') return [...elements, ...buildBadmintonLines({ width, height })];

  // Default: basketball
  return [...elements, ...buildBasketballLines({ width, height })];
};

// ---------------------------------------------------------------------------
// Sporthal builder — mode selection
// ---------------------------------------------------------------------------

const buildSporthalLines = ({ width, height }, mode = 'handball') => {
  const elements = [...buildBoundary({ width, height })];

  if (mode === 'blanco') return elements;
  if (mode === 'handball') return [...elements, ...buildHandballLines({ width, height })];
  if (mode === 'basketball') return [...elements, ...buildBasketballLines({ width, height })];
  if (mode === 'volleyball') return [...elements, ...buildVolleyballLines({ width, height })];

  return [...elements, ...buildHandballLines({ width, height })];
};

// ---------------------------------------------------------------------------
// Outdoor venue builders
// ---------------------------------------------------------------------------

const buildHockeyLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;
  const scale = width / 91.4;
  const color = LINE_COLORS.court;

  elements.push(rect(0, 0, width, height, { stroke: color, strokeWidth: 0.1 }));
  elements.push(line(cx, 0, cx, height, { stroke: color, strokeWidth: LW }));

  const line23 = 22.9 * scale;
  elements.push(line(line23, 0, line23, height, { stroke: color, strokeWidth: LW }));
  elements.push(line(width - line23, 0, width - line23, height, { stroke: color, strokeWidth: LW }));

  elements.push(circle(cx, cy, 0.15, { fill: color, strokeWidth: LW }));

  const circleR = 14.63 * scale;
  elements.push(path(
    `M 0 ${round(cy - circleR * 0.7)} A ${round(circleR)} ${round(circleR)} 0 0 1 ${round(circleR * 0.85)} ${round(cy)} A ${round(circleR)} ${round(circleR)} 0 0 1 0 ${round(cy + circleR * 0.7)}`,
    { stroke: color, strokeWidth: LW }
  ));
  elements.push(path(
    `M ${round(width)} ${round(cy - circleR * 0.7)} A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(width - circleR * 0.85)} ${round(cy)} A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(width)} ${round(cy + circleR * 0.7)}`,
    { stroke: color, strokeWidth: LW }
  ));

  const goalWidth = 3.66 * scale;
  elements.push(rect(-1.5, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: LW, fill: 'rgba(255,255,255,0.2)' }));
  elements.push(rect(width, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: LW, fill: 'rgba(255,255,255,0.2)' }));

  return elements;
};

const buildSoccerLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;
  const scale = width / 105;
  const color = LINE_COLORS.court;

  elements.push(rect(0, 0, width, height, { stroke: color, strokeWidth: 0.1 }));
  elements.push(line(cx, 0, cx, height, { stroke: color, strokeWidth: LW }));
  elements.push(circle(cx, cy, 9.15 * scale, { stroke: color, strokeWidth: LW }));
  elements.push(circle(cx, cy, 0.2, { fill: color, strokeWidth: LW }));

  const penaltyDepth = 16.5 * scale;
  const penaltyWidth = Math.min(40.32 * scale, height * 0.7);
  const penaltyY = cy - penaltyWidth / 2;
  elements.push(rect(0, penaltyY, penaltyDepth, penaltyWidth, { stroke: color, strokeWidth: LW }));
  elements.push(rect(width - penaltyDepth, penaltyY, penaltyDepth, penaltyWidth, { stroke: color, strokeWidth: LW }));

  const goalAreaDepth = 5.5 * scale;
  const goalAreaWidth = Math.min(18.32 * scale, height * 0.35);
  const goalAreaY = cy - goalAreaWidth / 2;
  elements.push(rect(0, goalAreaY, goalAreaDepth, goalAreaWidth, { stroke: color, strokeWidth: LW }));
  elements.push(rect(width - goalAreaDepth, goalAreaY, goalAreaDepth, goalAreaWidth, { stroke: color, strokeWidth: LW }));

  const goalWidth = Math.min(7.32 * scale, height * 0.15);
  elements.push(rect(-1.5, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: LW, fill: 'rgba(255,255,255,0.2)' }));
  elements.push(rect(width, cy - goalWidth / 2, 1.5, goalWidth, { stroke: color, strokeWidth: LW, fill: 'rgba(255,255,255,0.2)' }));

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

  elements.push(rect(insetX, insetY, trackW, trackH, { stroke: color, strokeWidth: 0.1, rx: outerRadius }));

  for (let lane = 1; lane < laneCount; lane++) {
    const laneInset = lane * laneWidth;
    const laneRadius = Math.max(0, outerRadius - laneInset);
    elements.push(rect(
      insetX + laneInset, insetY + laneInset,
      trackW - laneInset * 2, trackH - laneInset * 2,
      { stroke: color, strokeWidth: LW * 0.6, rx: laneRadius }
    ));
  }

  return elements;
};

// ---------------------------------------------------------------------------
// Line mode options per venue type
// ---------------------------------------------------------------------------

export const GYMZAAL_LINE_MODES = [
  { id: 'blanco', label: 'Blanco', color: '#FAFAFA' },
  { id: 'basketball', label: 'Basketbal', color: RAL_COLORS.basketball },
  { id: 'volleyball', label: 'Volleybal', color: RAL_COLORS.volleyball },
  { id: 'badminton', label: 'Badminton', color: RAL_COLORS.badminton },
];

export const SPORTHAL_LINE_MODES = [
  { id: 'blanco', label: 'Blanco', color: '#FAFAFA' },
  { id: 'handball', label: 'Handbal', color: RAL_COLORS.handball },
  { id: 'basketball', label: 'Basketbal', color: RAL_COLORS.basketball },
  { id: 'volleyball', label: 'Volleybal', color: RAL_COLORS.volleyball },
];

// ---------------------------------------------------------------------------
// Venue templates
// ---------------------------------------------------------------------------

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
    lineModes: null,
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

export const VENUE_BACKGROUNDS = {
  hall: '#F5F0E6',
  field: '#7AB87A',
  track: '#C17862',
  blanco: '#FAFAFA',
};

export const getVenueBackground = (venue, lineMode) => {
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
