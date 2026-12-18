/**
 * Venue line builders — NISAV standard, modeled after the HAN gymplanner.
 *
 * Design principles (from GymWiki/Calo-Webapp source):
 * - Gymzaal standard: 24 × 14 m (Dutch standard gymnasium)
 * - Each sport is an independent toggle (array of active modes), not single-select
 * - Courts are drawn at OFFICIAL dimensions, positioned within the venue — not scaled to fit
 * - Multiple sports can be visible simultaneously, each with its own color
 * - Dwarsvelden/dwarsbanen options for volleyball and badminton
 *
 * Line width: 50mm (0.05m) for all sports (NISAV standard)
 * Source: NISAV informatieblad sportvloerbelijning + HAN GymWiki/Calo-Webapp
 */

const round = (v) => Number(v.toFixed(3));

// NISAV RAL colors for sports floor markings
export const RAL_COLORS = {
  zaalvoetbal: '#FFFFFF',   // Wit
  basketball: '#D40000',    // RAL 3020 — Verkeersrood
  volleyball: '#F5C800',    // RAL 1023 — Verkeersgeel
  badminton: '#0055AA',     // RAL 5012 — Lichtblauw
  handball: '#222222',      // RAL 9005 — Zwart
  korfball: '#FF6600',      // Oranje
  zaalhockey: '#00AA55',    // Groen
  tennis: '#CCFF00',       // Geel-groen
  boundary: '#555555',      // Grijs voor zaalgrens
  court: '#FFFFFF',         // Wit voor buitenlijnen (outdoor)
};

export const LINE_COLORS = {
  court: RAL_COLORS.court,
  boundary: RAL_COLORS.boundary,
  zaalvoetbal: RAL_COLORS.zaalvoetbal,
  basketball: RAL_COLORS.basketball,
  volleyball: RAL_COLORS.volleyball,
  badminton: RAL_COLORS.badminton,
  handball: RAL_COLORS.handball,
  korfball: RAL_COLORS.korfball,
  zaalhockey: RAL_COLORS.zaalhockey,
  tennis: RAL_COLORS.tennis,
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
// Boundary — always drawn (zaalgrens)
// ---------------------------------------------------------------------------

const buildBoundary = ({ width, height }) => [
  rect(0.1, 0.1, width - 0.2, height - 0.2, {
    stroke: LINE_COLORS.boundary,
    strokeWidth: LW_BOUNDARY,
  }),
];

// ---------------------------------------------------------------------------
// Helper: center a court of given dimensions within the venue
// Returns { x0, y0, courtW, courtH, cx, cy } — NO scaling, official dimensions
// ---------------------------------------------------------------------------

const centerCourt = (venueW, venueH, courtW, courtH) => {
  const x0 = (venueW - courtW) / 2;
  const y0 = (venueH - courtH) / 2;
  return { x0, y0, courtW, courtH, cx: venueW / 2, cy: venueH / 2 };
};

// ---------------------------------------------------------------------------
// Zaalvoetbal — 5-a-side court within gymzaal
// Official: goal 3×2m, penalty area 6m, center circle 3m
// Drawn as a rectangle inset from the hall boundaries
// ---------------------------------------------------------------------------

const buildZaalvoetbalLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.zaalvoetbal;

  // Court inset 1m from hall walls
  const inset = 1;
  const x0 = inset;
  const y0 = inset;
  const courtW = width - inset * 2;
  const courtH = height - inset * 2;
  const cx = width / 2;
  const cy = height / 2;

  // Court boundary
  elements.push(rect(x0, y0, courtW, courtH, { stroke: color, strokeWidth: LW }));

  // Halfway line
  elements.push(line(cx, y0, cx, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Center circle (r=3m)
  elements.push(circle(cx, cy, 3, { stroke: color, strokeWidth: LW }));

  // Penalty areas (6m deep, 8m wide, centered on goal)
  const penDepth = 6;
  const penWidth = Math.min(8, courtH * 0.6);
  const penY = cy - penWidth / 2;
  elements.push(rect(x0, penY, penDepth, penWidth, { stroke: color, strokeWidth: LW }));
  elements.push(rect(x0 + courtW - penDepth, penY, penDepth, penWidth, { stroke: color, strokeWidth: LW }));

  // Goals (3m wide)
  const goalW = 3;
  elements.push(rect(x0 - 0.5, cy - goalW / 2, 0.5, goalW, { stroke: color, strokeWidth: LW, fill: 'rgba(255,255,255,0.3)' }));
  elements.push(rect(x0 + courtW, cy - goalW / 2, 0.5, goalW, { stroke: color, strokeWidth: LW, fill: 'rgba(255,255,255,0.3)' }));

  return elements;
};

// ---------------------------------------------------------------------------
// Basketball — FIBA 28×15m (official dimensions, centered, NOT scaled)
// In a 24×14m gymzaal, the court extends beyond the walls — that's realistic:
// Dutch gymzalen have baskets on the short walls with a truncated court.
// We draw a "gymzaal basketbal" variant: court width = hall width - 2m,
// with baskets on the short sides, 3-point arcs, and key areas.
// ---------------------------------------------------------------------------

const buildBasketballLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.basketball;

  // In a standard 24×14 gymzaal, basketball is played across the width.
  // Court runs the full length of the hall (wall to wall), baskets on short walls.
  // We draw: boundary lines along the long walls, center line, center circle,
  // key + free-throw circle + 3pt arc at each end.

  const courtW = width;       // full hall length
  const courtH = height - 2;  // 1m margin top/bottom
  const x0 = 0;
  const y0 = 1;
  const cx = width / 2;
  const cy = height / 2;

  // Sidelines (along the long walls)
  elements.push(line(x0, y0, x0 + courtW, y0, { stroke: color, strokeWidth: LW }));
  elements.push(line(x0, y0 + courtH, x0 + courtW, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Baselines (short walls)
  elements.push(line(x0, y0, x0, y0 + courtH, { stroke: color, strokeWidth: LW }));
  elements.push(line(x0 + courtW, y0, x0 + courtW, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Halfway line
  elements.push(line(cx, y0, cx, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Center circle (r=1.80m)
  elements.push(circle(cx, cy, 1.80, { stroke: color, strokeWidth: LW }));

  // Key/paint area (5.80m deep × 4.90m wide) at each end
  const keyD = 5.80;
  const keyW = Math.min(4.90, courtH - 2);
  const keyY = cy - keyW / 2;

  // Left key
  elements.push(rect(x0, keyY, keyD, keyW, { stroke: color, strokeWidth: LW }));
  // Right key
  elements.push(rect(x0 + courtW - keyD, keyY, keyD, keyW, { stroke: color, strokeWidth: LW }));

  // Free-throw circles (r=1.80m) at top of key
  elements.push(circle(x0 + keyD, cy, 1.80, { stroke: color, strokeWidth: LW }));
  elements.push(circle(x0 + courtW - keyD, cy, 1.80, { stroke: color, strokeWidth: LW }));

  // Three-point line: 6.75m arc from basket center
  // Basket is 1.575m from baseline
  const basketOffset = 1.575;
  const threePtR = 6.75;
  const cornerOffset = 0.90; // 0.90m from sideline

  // Left three-point line
  const leftCornerX = x0 + cornerOffset;
  const arcCenterX = x0 + basketOffset;
  // Corner straight sections
  const arcHalfChord = Math.sqrt(threePtR * threePtR - (arcCenterX - leftCornerX) * (arcCenterX - leftCornerX));
  elements.push(line(leftCornerX, y0, leftCornerX, cy - arcHalfChord, { stroke: color, strokeWidth: LW }));
  elements.push(path(
    `M ${round(leftCornerX)} ${round(cy - arcHalfChord)} A ${round(threePtR)} ${round(threePtR)} 0 0 1 ${round(leftCornerX)} ${round(cy + arcHalfChord)}`,
    { stroke: color, strokeWidth: LW }
  ));
  elements.push(line(leftCornerX, cy + arcHalfChord, leftCornerX, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Right three-point line (mirrored)
  const rightCornerX = x0 + courtW - cornerOffset;
  const rightArcCenterX = x0 + courtW - basketOffset;
  const rightArcHalfChord = Math.sqrt(threePtR * threePtR - (rightCornerX - rightArcCenterX) * (rightCornerX - rightArcCenterX));
  elements.push(line(rightCornerX, y0, rightCornerX, cy - rightArcHalfChord, { stroke: color, strokeWidth: LW }));
  elements.push(path(
    `M ${round(rightCornerX)} ${round(cy - rightArcHalfChord)} A ${round(threePtR)} ${round(threePtR)} 0 0 0 ${round(rightCornerX)} ${round(cy + rightArcHalfChord)}`,
    { stroke: color, strokeWidth: LW }
  ));
  elements.push(line(rightCornerX, cy + rightArcHalfChord, rightCornerX, y0 + courtH, { stroke: color, strokeWidth: LW }));

  return elements;
};

// ---------------------------------------------------------------------------
// Volleyball — FIVB 18×9m (official, centered)
// In a 24×14m hall: 18m fits in 24m length, 9m fits in 14m width. Centered.
// ---------------------------------------------------------------------------

const buildVolleyballLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.volleyball;

  const courtW = 18;
  const courtH = 9;
  const { x0, y0, cx } = centerCourt(width, height, courtW, courtH);

  // Court boundary
  elements.push(rect(x0, y0, courtW, courtH, { stroke: color, strokeWidth: LW }));

  // Center line (under net)
  elements.push(line(cx, y0, cx, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Attack lines (3m from center line on each side)
  elements.push(line(cx - 3, y0, cx - 3, y0 + courtH, { stroke: color, strokeWidth: LW }));
  elements.push(line(cx + 3, y0, cx + 3, y0 + courtH, { stroke: color, strokeWidth: LW }));

  return elements;
};

// ---------------------------------------------------------------------------
// Volleyball dwarsvelden — 3 cross-courts across the hall width
// Each court is 9m wide (along hall length) × ~4m (along hall width, divided)
// In a 14m wide hall: 3 courts of ~4m each with small gaps
// ---------------------------------------------------------------------------

const buildVolleyballDwarsLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.volleyball;

  // 3 courts side by side along the hall width
  // Each court: 9m long (along hall length) × (height-2)/3 wide
  const courtW = 9;
  const totalH = height - 2;
  const courtH = totalH / 3;
  const x0 = (width - courtW) / 2;
  const y0 = 1;

  for (let i = 0; i < 3; i++) {
    const cy0 = y0 + i * courtH;
    const cxMid = x0 + courtW / 2;

    // Court boundary
    elements.push(rect(x0, cy0, courtW, courtH, { stroke: color, strokeWidth: LW }));

    // Center line (net)
    elements.push(line(cxMid, cy0, cxMid, cy0 + courtH, { stroke: color, strokeWidth: LW }));

    // Attack lines (3m from center)
    elements.push(line(cxMid - 3, cy0, cxMid - 3, cy0 + courtH, { stroke: color, strokeWidth: LW }));
    elements.push(line(cxMid + 3, cy0, cxMid + 3, cy0 + courtH, { stroke: color, strokeWidth: LW }));
  }

  return elements;
};

// ---------------------------------------------------------------------------
// Badminton — BWF 13.4×6.1m doubles (official, centered)
// In a 24×14m hall: 13.4m fits in 24m, 6.1m fits in 14m. Two courts side by side.
// ---------------------------------------------------------------------------

const buildBadmintonLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.badminton;

  const courtW = 13.4;
  const courtH = 6.1;
  const gap = 0.5;

  // Two courts side by side along the width
  const totalH = courtH * 2 + gap;
  const x0 = (width - courtW) / 2;
  const y0 = (height - totalH) / 2;

  for (let court = 0; court < 2; court++) {
    const cy0 = y0 + court * (courtH + gap);
    const cyMid = cy0 + courtH / 2;
    const cxMid = x0 + courtW / 2;

    // Court boundary (doubles)
    elements.push(rect(x0, cy0, courtW, courtH, { stroke: color, strokeWidth: LW }));

    // Short service line (1.98m from net)
    elements.push(line(x0, cyMid - 1.98, x0 + courtW, cyMid - 1.98, { stroke: color, strokeWidth: LW }));
    elements.push(line(x0, cyMid + 1.98, x0 + courtW, cyMid + 1.98, { stroke: color, strokeWidth: LW }));

    // Doubles long service line (0.76m from back boundary)
    elements.push(line(x0, cy0 + 0.76, x0 + courtW, cy0 + 0.76, { stroke: color, strokeWidth: LW }));
    elements.push(line(x0, cy0 + courtH - 0.76, x0 + courtW, cy0 + courtH - 0.76, { stroke: color, strokeWidth: LW }));

    // Center line (from short service line to back boundary, both halves)
    elements.push(line(cxMid, cy0, cxMid, cyMid - 1.98, { stroke: color, strokeWidth: LW }));
    elements.push(line(cxMid, cyMid + 1.98, cxMid, cy0 + courtH, { stroke: color, strokeWidth: LW }));

    // Singles sidelines (0.46m inside doubles sidelines)
    elements.push(line(x0 + 0.46, cy0 + 0.76, x0 + 0.46, cy0 + courtH - 0.76, { stroke: color, strokeWidth: LW * 0.6 }));
    elements.push(line(x0 + courtW - 0.46, cy0 + 0.76, x0 + courtW - 0.46, cy0 + courtH - 0.76, { stroke: color, strokeWidth: LW * 0.6 }));
  }

  return elements;
};

// ---------------------------------------------------------------------------
// Badminton dwarsbanen — 3 cross-courts across the hall width
// Each court rotated 90°: 6.1m along hall length × ~4m along hall width
// ---------------------------------------------------------------------------

const buildBadmintonDwarsLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.badminton;

  // 3 courts side by side along the hall width
  // Each court: 6.1m wide (along hall length) × (height-2)/3
  const courtW = 6.1;
  const totalH = height - 2;
  const courtH = totalH / 3;
  const x0 = (width - courtW) / 2;
  const y0 = 1;

  for (let i = 0; i < 3; i++) {
    const cy0 = y0 + i * courtH;
    const cyMid = cy0 + courtH / 2;
    const cxMid = x0 + courtW / 2;

    // Court boundary
    elements.push(rect(x0, cy0, courtW, courtH, { stroke: color, strokeWidth: LW }));

    // Short service line (1.98m from net, along the width)
    elements.push(line(x0, cyMid - 1.98, x0 + courtW, cyMid - 1.98, { stroke: color, strokeWidth: LW }));
    elements.push(line(x0, cyMid + 1.98, x0 + courtW, cyMid + 1.98, { stroke: color, strokeWidth: LW }));

    // Long service line for doubles (0.76m from back)
    elements.push(line(x0 + 0.76, cy0, x0 + 0.76, cy0 + courtH, { stroke: color, strokeWidth: LW }));
    elements.push(line(x0 + courtW - 0.76, cy0, x0 + courtW - 0.76, cy0 + courtH, { stroke: color, strokeWidth: LW }));

    // Center line
    elements.push(line(cxMid, cy0, cxMid, cyMid - 1.98, { stroke: color, strokeWidth: LW }));
    elements.push(line(cxMid, cyMid + 1.98, cxMid, cy0 + courtH, { stroke: color, strokeWidth: LW }));
  }

  return elements;
};

// ---------------------------------------------------------------------------
// Handball — IHF court, for sporthal (40×20m official)
// In a gymzaal context: simplified handball with 6m D-zone and 9m dashed line
// ---------------------------------------------------------------------------

const buildHandballLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.handball;

  // Handball court fits the hall: use full width, inset height
  const courtW = width - 2;
  const courtH = Math.min(20, height - 2);
  const x0 = (width - courtW) / 2;
  const y0 = (height - courtH) / 2;
  const cx = width / 2;
  const cy = height / 2;

  // Court boundary
  elements.push(rect(x0, y0, courtW, courtH, { stroke: color, strokeWidth: LW }));

  // Halfway line
  elements.push(line(cx, y0, cx, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Goal area line (6m D-shape) at each end
  const goalAreaR = 6;
  const goalWidth = 3;
  const goalPostOffset = goalWidth / 2;

  // Left goal area (D-shape: 3m straight + 6m arc)
  elements.push(path(
    `M ${round(x0)} ${round(cy - goalPostOffset)} ` +
    `L ${round(x0 + 3)} ${round(cy - goalPostOffset)} ` +
    `A ${round(goalAreaR)} ${round(goalAreaR)} 0 0 1 ${round(x0 + 3)} ${round(cy + goalPostOffset)} ` +
    `L ${round(x0)} ${round(cy + goalPostOffset)}`,
    { stroke: color, strokeWidth: LW }
  ));

  // Right goal area (mirrored)
  elements.push(path(
    `M ${round(x0 + courtW)} ${round(cy - goalPostOffset)} ` +
    `L ${round(x0 + courtW - 3)} ${round(cy - goalPostOffset)} ` +
    `A ${round(goalAreaR)} ${round(goalAreaR)} 0 0 0 ${round(x0 + courtW - 3)} ${round(cy + goalPostOffset)} ` +
    `L ${round(x0 + courtW)} ${round(cy + goalPostOffset)}`,
    { stroke: color, strokeWidth: LW }
  ));

  // Free-throw line (9m, dashed)
  const freeThrowR = 9;
  elements.push(path(
    `M ${round(x0 + 3)} ${round(cy - goalPostOffset - 3)} ` +
    `A ${round(freeThrowR)} ${round(freeThrowR)} 0 0 1 ${round(x0 + 3)} ${round(cy + goalPostOffset + 3)}`,
    { stroke: color, strokeWidth: LW, dash: '0.15 0.12' }
  ));
  elements.push(path(
    `M ${round(x0 + courtW - 3)} ${round(cy - goalPostOffset - 3)} ` +
    `A ${round(freeThrowR)} ${round(freeThrowR)} 0 0 0 ${round(x0 + courtW - 3)} ${round(cy + goalPostOffset + 3)}`,
    { stroke: color, strokeWidth: LW, dash: '0.15 0.12' }
  ));

  // 7m penalty mark
  elements.push(circle(x0 + 7, cy, 0.15, { fill: color, strokeWidth: LW }));
  elements.push(circle(x0 + courtW - 7, cy, 0.15, { fill: color, strokeWidth: LW }));

  // Goals (3m wide)
  elements.push(rect(x0 - 0.6, cy - goalWidth / 2, 0.6, goalWidth, { stroke: color, strokeWidth: LW, fill: 'rgba(0,0,0,0.15)' }));
  elements.push(rect(x0 + courtW, cy - goalWidth / 2, 0.6, goalWidth, { stroke: color, strokeWidth: LW, fill: 'rgba(0,0,0,0.15)' }));

  return elements;
};

// ---------------------------------------------------------------------------
// Zaalkorfbal — korfball court (official: 40×20m, in gymzaal: simplified)
// Two zones with korf (basket) at 1/3 and 2/3 of the length
// ---------------------------------------------------------------------------

const buildKorfballLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.korfball;

  const courtW = width - 2;
  const courtH = Math.min(20, height - 2);
  const x0 = (width - courtW) / 2;
  const y0 = (height - courtH) / 2;
  const cx = width / 2;

  // Court boundary
  elements.push(rect(x0, y0, courtW, courtH, { stroke: color, strokeWidth: LW }));

  // Halfway line
  elements.push(line(cx, y0, cx, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Korf positions at 1/3 and 2/3 (penalty spot 2.5m from korf)
  const korfOffset = courtW / 3;
  elements.push(circle(x0 + korfOffset, height / 2, 0.15, { fill: color, strokeWidth: LW }));
  elements.push(circle(x0 + courtW - korfOffset, height / 2, 0.15, { fill: color, strokeWidth: LW }));

  return elements;
};

// ---------------------------------------------------------------------------
// Zaalhockey — indoor hockey (simplified: court boundary + center line + circle)
// ---------------------------------------------------------------------------

const buildZaalhockeyLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.zaalhockey;

  const inset = 1;
  const x0 = inset;
  const y0 = inset;
  const courtW = width - inset * 2;
  const courtH = height - inset * 2;
  const cx = width / 2;
  const cy = height / 2;

  // Court boundary
  elements.push(rect(x0, y0, courtW, courtH, { stroke: color, strokeWidth: LW }));

  // Halfway line
  elements.push(line(cx, y0, cx, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Center circle
  elements.push(circle(cx, cy, 3, { stroke: color, strokeWidth: LW }));

  // Shooting circles (D-shapes at each end, 9m radius)
  const circleR = Math.min(9, courtW / 3);
  elements.push(path(
    `M ${round(x0)} ${round(cy - circleR * 0.7)} A ${round(circleR)} ${round(circleR)} 0 0 1 ${round(x0 + circleR * 0.85)} ${round(cy)} A ${round(circleR)} ${round(circleR)} 0 0 1 ${round(x0)} ${round(cy + circleR * 0.7)}`,
    { stroke: color, strokeWidth: LW }
  ));
  elements.push(path(
    `M ${round(x0 + courtW)} ${round(cy - circleR * 0.7)} A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(x0 + courtW - circleR * 0.85)} ${round(cy)} A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(x0 + courtW)} ${round(cy + circleR * 0.7)}`,
    { stroke: color, strokeWidth: LW }
  ));

  return elements;
};

// ---------------------------------------------------------------------------
// Tennis — simplified tennis court for gymzaal use
// Official: 23.77×10.97m doubles. In gymzaal: scaled to fit or mini-tennis.
// ---------------------------------------------------------------------------

const buildTennisLines = ({ width, height }) => {
  const elements = [];
  const color = LINE_COLORS.tennis;

  // Mini tennis court: 12×5m (fits in most gymzalen)
  const courtW = Math.min(12, width - 4);
  const courtH = Math.min(5, height - 4);
  const { x0, y0, cx, cy } = centerCourt(width, height, courtW, courtH);

  // Court boundary (doubles)
  elements.push(rect(x0, y0, courtW, courtH, { stroke: color, strokeWidth: LW }));

  // Singles sidelines
  const singlesInset = courtH * 0.15;
  elements.push(line(x0, y0 + singlesInset, x0 + courtW, y0 + singlesInset, { stroke: color, strokeWidth: LW * 0.6 }));
  elements.push(line(x0, y0 + courtH - singlesInset, x0 + courtW, y0 + courtH - singlesInset, { stroke: color, strokeWidth: LW * 0.6 }));

  // Net line (center)
  elements.push(line(cx, y0, cx, y0 + courtH, { stroke: color, strokeWidth: LW }));

  // Service lines (halfway between net and baseline)
  const serviceOffset = courtW / 4;
  elements.push(line(cx - serviceOffset, y0 + singlesInset, cx - serviceOffset, y0 + courtH - singlesInset, { stroke: color, strokeWidth: LW }));
  elements.push(line(cx + serviceOffset, y0 + singlesInset, cx + serviceOffset, y0 + courtH - singlesInset, { stroke: color, strokeWidth: LW }));

  // Center service line
  elements.push(line(cx - serviceOffset, cy, cx + serviceOffset, cy, { stroke: color, strokeWidth: LW }));

  return elements;
};

// ---------------------------------------------------------------------------
// Gymzaal builder — accepts array of active modes
// ---------------------------------------------------------------------------

const GYMZAAL_LINE_BUILDERS = {
  zaalvoetbal: buildZaalvoetbalLines,
  basketball: buildBasketballLines,
  volleyball: buildVolleyballLines,
  volleyball_dwars: buildVolleyballDwarsLines,
  badminton: buildBadmintonLines,
  badminton_dwars: buildBadmintonDwarsLines,
  handball: buildHandballLines,
  korfball: buildKorfballLines,
  zaalhockey: buildZaalhockeyLines,
  tennis: buildTennisLines,
};

const buildGymzaalLines = ({ width, height }, activeModes = ['basketball']) => {
  const elements = [...buildBoundary({ width, height })];
  const modes = Array.isArray(activeModes) ? activeModes : [activeModes];

  for (const mode of modes) {
    const builder = GYMZAAL_LINE_BUILDERS[mode];
    if (builder) {
      elements.push(...builder({ width, height }));
    }
  }

  return elements;
};

// ---------------------------------------------------------------------------
// Sporthal builder — accepts array of active modes
// ---------------------------------------------------------------------------

const buildSporthalLines = ({ width, height }, activeModes = ['handball']) => {
  const elements = [...buildBoundary({ width, height })];
  const modes = Array.isArray(activeModes) ? activeModes : [activeModes];

  for (const mode of modes) {
    const builder = GYMZAAL_LINE_BUILDERS[mode];
    if (builder) {
      elements.push(...builder({ width, height }));
    }
  }

  return elements;
};

// ---------------------------------------------------------------------------
// Outdoor venue builders (unchanged — single mode, fixed dimensions)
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
// Line mode options per venue type — HAN gymplanner style
// Each sport is a toggle with its own color and default state
// ---------------------------------------------------------------------------

export const GYMZAAL_LINE_MODES = [
  { id: 'zaalvoetbal', label: 'Zaalvoetbal', color: RAL_COLORS.zaalvoetbal, defaultOn: true },
  { id: 'basketball', label: 'Basketbal', color: RAL_COLORS.basketball, defaultOn: true },
  { id: 'volleyball', label: 'Volleybal', color: RAL_COLORS.volleyball, defaultOn: true },
  { id: 'volleyball_dwars', label: 'Volleybal (3 dwarsvelden)', color: RAL_COLORS.volleyball, defaultOn: false },
  { id: 'badminton', label: 'Badminton', color: RAL_COLORS.badminton, defaultOn: true },
  { id: 'badminton_dwars', label: 'Badminton (3 dwarsbanen)', color: RAL_COLORS.badminton, defaultOn: false },
  { id: 'handball', label: 'Handbal', color: RAL_COLORS.handball, defaultOn: false },
  { id: 'korfball', label: 'Zaalkorfbal', color: RAL_COLORS.korfball, defaultOn: false },
  { id: 'zaalhockey', label: 'Zaalhockey', color: RAL_COLORS.zaalhockey, defaultOn: false },
  { id: 'tennis', label: 'Tennis', color: RAL_COLORS.tennis, defaultOn: false },
];

export const SPORTHAL_LINE_MODES = [
  { id: 'handball', label: 'Handbal', color: RAL_COLORS.handball, defaultOn: true },
  { id: 'basketball', label: 'Basketbal', color: RAL_COLORS.basketball, defaultOn: true },
  { id: 'volleyball', label: 'Volleybal', color: RAL_COLORS.volleyball, defaultOn: false },
  { id: 'volleyball_dwars', label: 'Volleybal (dwarsvelden)', color: RAL_COLORS.volleyball, defaultOn: false },
  { id: 'badminton', label: 'Badminton', color: RAL_COLORS.badminton, defaultOn: false },
  { id: 'korfball', label: 'Korfbal', color: RAL_COLORS.korfball, defaultOn: false },
  { id: 'zaalhockey', label: 'Zaalhockey', color: RAL_COLORS.zaalhockey, defaultOn: false },
  { id: 'zaalvoetbal', label: 'Zaalvoetbal', color: RAL_COLORS.zaalvoetbal, defaultOn: false },
];

// Default active modes per venue type (HAN: zaalvoetbal, basketbal, volleybal, badminton aan)
export const getDefaultActiveLineModes = (venue) => {
  if (!venue.lineModes) return [];
  return venue.lineModes.filter((m) => m.defaultOn).map((m) => m.id);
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
    lineModes: GYMZAAL_LINE_MODES,
    defaultLineMode: null, // deprecated — use getDefaultActiveLineModes()
    buildLineLayers: buildGymzaalLines,
  },
  {
    id: 'gymzaal-klein',
    nameNl: 'Gymzaal klein',
    kind: 'indoor',
    background: 'hall',
    defaultDimensions: { width: 20, height: 12 },
    dimensionEditable: true,
    lineModes: GYMZAAL_LINE_MODES,
    defaultLineMode: null,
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
    defaultLineMode: null,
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

export const getVenueBackground = (venue, activeLineModes) => {
  // Outdoor venues always show their field/track background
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

  // Indoor: if no lines active, use blanco background
  const modes = Array.isArray(activeLineModes) ? activeLineModes : (activeLineModes ? [activeLineModes] : []);
  if (modes.length === 0) {
    return { fill: VENUE_BACKGROUNDS.blanco, line: '#CCCCCC' };
  }

  return { fill: VENUE_BACKGROUNDS.hall, line: '#FFFFFF' };
};
