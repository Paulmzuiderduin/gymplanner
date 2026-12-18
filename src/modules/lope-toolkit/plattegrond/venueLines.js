/**
 * Real-dimension venue line builders.
 *
 * All coordinates are in meters. Each builder returns an array of SVG element
 * descriptors that the canvas renders. Line widths are in meters (e.g. 0.05 = 5cm).
 *
 * Official dimensions sourced from international federation rules:
 * - Basketball: FIBA — court 28x15m, key 5.8x4.9m, three-point 6.75m
 * - Volleyball: FIVB — court 18x9m, attack line 3m from center
 * - Badminton: BWF — court 13.4x6.1m (doubles), 5.18m (singles)
 * - Handball: IHF — court 40x20m, goal area 6m, 9m free-throw line
 * - Hockey: FIH — pitch 91.4x55m, circle 14.63m, goal 3.66m wide
 * - Football: FIFA — pitch 100-110x64-75m, penalty area 16.5m, center circle 9.15m
 * - Athletics: IAAF — 400m track, 8 lanes of 1.22m
 */

const round = (v) => Number(v.toFixed(3));

// Line colors per sport (used on gymzaal floors with multi-sport markings)
export const LINE_COLORS = {
  court: '#ffffff',
  basketball: '#d94841',
  volleyball: '#e0b321',
  badminton: '#2f7de1',
  handball: '#1d3557',
  korfball: '#e9c46a',
  neutral: '#fffdf6',
};

// ---------------------------------------------------------------------------
// Element factories
// ---------------------------------------------------------------------------

const rect = (x, y, width, height, opts = {}) => ({
  type: 'rect', x: round(x), y: round(y), width: round(width), height: round(height),
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? 0.05,
  fill: opts.fill || 'none',
  rx: opts.rx || 0,
  dash: opts.dash,
});

const line = (x1, y1, x2, y2, opts = {}) => ({
  type: 'line', x1: round(x1), y1: round(y1), x2: round(x2), y2: round(y2),
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? 0.05,
  dash: opts.dash,
});

const circle = (cx, cy, r, opts = {}) => ({
  type: 'circle', cx: round(cx), cy: round(cy), r: round(r),
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? 0.05,
  fill: opts.fill || 'none',
});

const path = (d, opts = {}) => ({
  type: 'path', d,
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? 0.05,
  fill: opts.fill || 'none',
  dash: opts.dash,
});

const ellipse = (cx, cy, rx, ry, opts = {}) => ({
  type: 'ellipse', cx: round(cx), cy: round(cy), rx: round(rx), ry: round(ry),
  stroke: opts.stroke || LINE_COLORS.court,
  strokeWidth: opts.strokeWidth ?? 0.05,
  fill: opts.fill || 'none',
});

// ---------------------------------------------------------------------------
// Gymzaal — multi-sport hall with basketball, volleyball, badminton markings
// Standard Dutch gymzaal: ~28x16m or ~24x14m
// ---------------------------------------------------------------------------

const buildGymzaalLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;

  // Outer boundary (wall line)
  elements.push(rect(0.3, 0.3, width - 0.6, height - 0.6, {
    stroke: '#d4c9b8', strokeWidth: 0.08,
  }));

  // --- Basketball: 3 cross-courts (FIBA half-court proportions scaled) ---
  // Each cross-court is roughly 1/3 of the hall width
  const courtWidth = (width - 2) / 3;
  const bbInsetY = 1.0;
  const bbHeight = height - 2 * bbInsetY;
  const keyWidth = Math.min(4.9, courtWidth * 0.4);
  const keyHeight = Math.min(5.8, bbHeight * 0.45);

  for (let i = 0; i < 3; i++) {
    const courtX = 1 + i * courtWidth;
    const courtCenterX = courtX + courtWidth / 2;

    // Court boundary
    elements.push(rect(courtX + 0.3, bbInsetY, courtWidth - 0.6, bbHeight, {
      stroke: LINE_COLORS.basketball, strokeWidth: 0.06,
    }));

    // Center line (dashed)
    elements.push(line(courtCenterX, bbInsetY, courtCenterX, bbInsetY + bbHeight, {
      stroke: LINE_COLORS.basketball, strokeWidth: 0.04, dash: '0.3 0.2',
    }));

    // Center circle
    elements.push(circle(courtCenterX, cy, Math.min(1.8, courtWidth * 0.15), {
      stroke: LINE_COLORS.basketball, strokeWidth: 0.05,
    }));

    // Key areas (both ends)
    const keyY = cy - keyHeight / 2;
    elements.push(rect(courtX + 0.3, keyY, keyWidth, keyHeight, {
      stroke: LINE_COLORS.basketball, strokeWidth: 0.05,
    }));
    elements.push(rect(courtX + courtWidth - 0.3 - keyWidth, keyY, keyWidth, keyHeight, {
      stroke: LINE_COLORS.basketball, strokeWidth: 0.05,
    }));

    // Free-throw circles
    elements.push(circle(courtX + 0.3 + keyWidth, cy, 1.8, {
      stroke: LINE_COLORS.basketball, strokeWidth: 0.04,
    }));
    elements.push(circle(courtX + courtWidth - 0.3 - keyWidth, cy, 1.8, {
      stroke: LINE_COLORS.basketball, strokeWidth: 0.04,
    }));
  }

  // --- Volleyball: 1 centered court (FIVB 18x9m, scaled to fit) ---
  const vbWidth = Math.min(18, width * 0.55);
  const vbHeight = Math.min(9, height * 0.7);
  const vbX = cx - vbWidth / 2;
  const vbY = cy - vbHeight / 2;

  elements.push(rect(vbX, vbY, vbWidth, vbHeight, {
    stroke: LINE_COLORS.volleyball, strokeWidth: 0.06,
  }));
  // Center line (net position)
  elements.push(line(cx, vbY, cx, vbY + vbHeight, {
    stroke: LINE_COLORS.volleyball, strokeWidth: 0.05,
  }));
  // Attack lines (3m from center on each side, scaled)
  const attackOffset = vbWidth * (3 / 18);
  elements.push(line(cx - attackOffset, vbY, cx - attackOffset, vbY + vbHeight, {
    stroke: LINE_COLORS.volleyball, strokeWidth: 0.04, dash: '0.2 0.15',
  }));
  elements.push(line(cx + attackOffset, vbY, cx + attackOffset, vbY + vbHeight, {
    stroke: LINE_COLORS.volleyball, strokeWidth: 0.04, dash: '0.2 0.15',
  }));

  // --- Badminton: 2 side courts (BWF 13.4x6.1m doubles, scaled) ---
  const bdWidth = Math.min(6.1, courtWidth * 0.7);
  const bdHeight = Math.min(13.4, height * 0.75);
  const bdY = cy - bdHeight / 2;

  // Left badminton court
  const bdLeftX = 1 + courtWidth * 0.15;
  elements.push(rect(bdLeftX, bdY, bdWidth, bdHeight, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.05,
  }));
  // Short service line (1.98m from net)
  const bdShortService = bdHeight * (1.98 / 13.4);
  elements.push(line(bdLeftX, bdY + bdHeight / 2 - bdShortService, bdLeftX + bdWidth, bdY + bdHeight / 2 - bdShortService, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.03,
  }));
  elements.push(line(bdLeftX, bdY + bdHeight / 2 + bdShortService, bdLeftX + bdWidth, bdY + bdHeight / 2 + bdShortService, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.03,
  }));
  // Center line
  elements.push(line(bdLeftX + bdWidth / 2, bdY, bdLeftX + bdWidth / 2, bdY + bdHeight, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.03,
  }));
  // Long service line (doubles, 0.76m from back)
  const bdLongService = bdHeight * (0.76 / 13.4);
  elements.push(line(bdLeftX, bdY + bdLongService, bdLeftX + bdWidth, bdY + bdLongService, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.03,
  }));
  elements.push(line(bdLeftX, bdY + bdHeight - bdLongService, bdLeftX + bdWidth, bdY + bdHeight - bdLongService, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.03,
  }));

  // Right badminton court (mirrored)
  const bdRightX = width - 1 - courtWidth * 0.15 - bdWidth;
  elements.push(rect(bdRightX, bdY, bdWidth, bdHeight, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.05,
  }));
  elements.push(line(bdRightX, bdY + bdHeight / 2 - bdShortService, bdRightX + bdWidth, bdY + bdHeight / 2 - bdShortService, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.03,
  }));
  elements.push(line(bdRightX, bdY + bdHeight / 2 + bdShortService, bdRightX + bdWidth, bdY + bdHeight / 2 + bdShortService, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.03,
  }));
  elements.push(line(bdRightX + bdWidth / 2, bdY, bdRightX + bdWidth / 2, bdY + bdHeight, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.03,
  }));
  elements.push(line(bdRightX, bdY + bdLongService, bdRightX + bdWidth, bdY + bdLongService, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.03,
  }));
  elements.push(line(bdRightX, bdY + bdHeight - bdLongService, bdRightX + bdWidth, bdY + bdHeight - bdLongService, {
    stroke: LINE_COLORS.badminton, strokeWidth: 0.03,
  }));

  return elements;
};

// ---------------------------------------------------------------------------
// Sporthal — large indoor hall with handball + basketball + volleyball
// Standard: 44x24m or similar
// ---------------------------------------------------------------------------

const buildSporthalLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;

  // Outer boundary
  elements.push(rect(0.3, 0.3, width - 0.6, height - 0.6, {
    stroke: '#d4c9b8', strokeWidth: 0.1,
  }));

  // --- Handball court (IHF 40x20m) ---
  const hbWidth = Math.min(40, width - 4);
  const hbHeight = Math.min(20, height - 4);
  const hbX = cx - hbWidth / 2;
  const hbY = cy - hbHeight / 2;

  elements.push(rect(hbX, hbY, hbWidth, hbHeight, {
    stroke: LINE_COLORS.handball, strokeWidth: 0.08,
  }));
  // Halfway line
  elements.push(line(cx, hbY, cx, hbY + hbHeight, {
    stroke: LINE_COLORS.handball, strokeWidth: 0.06,
  }));
  // Center circle (r=3m scaled)
  const hbScale = hbWidth / 40;
  elements.push(circle(cx, cy, 3 * hbScale, {
    stroke: LINE_COLORS.handball, strokeWidth: 0.05,
  }));
  // Goal area lines (6m) — D-shaped
  const goalAreaR = 6 * hbScale;
  const goalWidth = 3 * hbScale; // handball goal is 3m wide
  elements.push(path(
    `M ${round(hbX)} ${round(cy - goalAreaR)} A ${round(goalAreaR)} ${round(goalAreaR)} 0 0 1 ${round(hbX)} ${round(cy + goalAreaR)}`,
    { stroke: LINE_COLORS.handball, strokeWidth: 0.06 }
  ));
  elements.push(path(
    `M ${round(hbX + hbWidth)} ${round(cy - goalAreaR)} A ${round(goalAreaR)} ${round(goalAreaR)} 0 0 0 ${round(hbX + hbWidth)} ${round(cy + goalAreaR)}`,
    { stroke: LINE_COLORS.handball, strokeWidth: 0.06 }
  ));
  // Free throw line (9m)
  const freeThrowR = 9 * hbScale;
  elements.push(path(
    `M ${round(hbX)} ${round(cy - freeThrowR)} A ${round(freeThrowR)} ${round(freeThrowR)} 0 0 1 ${round(hbX)} ${round(cy + freeThrowR)}`,
    { stroke: LINE_COLORS.handball, strokeWidth: 0.04, dash: '0.15 0.1' }
  ));
  elements.push(path(
    `M ${round(hbX + hbWidth)} ${round(cy - freeThrowR)} A ${round(freeThrowR)} ${round(freeThrowR)} 0 0 0 ${round(hbX + hbWidth)} ${round(cy + freeThrowR)}`,
    { stroke: LINE_COLORS.handball, strokeWidth: 0.04, dash: '0.15 0.1' }
  ));
  // Goals
  elements.push(rect(hbX - 0.5, cy - goalWidth / 2, 1, goalWidth, {
    stroke: LINE_COLORS.handball, strokeWidth: 0.08, fill: 'rgba(29,53,87,0.2)',
  }));
  elements.push(rect(hbX + hbWidth - 0.5, cy - goalWidth / 2, 1, goalWidth, {
    stroke: LINE_COLORS.handball, strokeWidth: 0.08, fill: 'rgba(29,53,87,0.2)',
  }));

  // --- Basketball court (FIBA 28x15m, centered) ---
  const bbWidth = Math.min(28, width - 8);
  const bbHeight = Math.min(15, height - 6);
  const bbX = cx - bbWidth / 2;
  const bbY = cy - bbHeight / 2;
  const bbScale = bbWidth / 28;

  elements.push(rect(bbX, bbY, bbWidth, bbHeight, {
    stroke: LINE_COLORS.basketball, strokeWidth: 0.06,
  }));
  elements.push(line(cx, bbY, cx, bbY + bbHeight, {
    stroke: LINE_COLORS.basketball, strokeWidth: 0.05,
  }));
  elements.push(circle(cx, cy, 1.8 * bbScale, {
    stroke: LINE_COLORS.basketball, strokeWidth: 0.04,
  }));
  // Keys
  const bbKeyW = 5.8 * bbScale;
  const bbKeyH = 4.9 * bbScale;
  elements.push(rect(bbX, cy - bbKeyH / 2, bbKeyW, bbKeyH, {
    stroke: LINE_COLORS.basketball, strokeWidth: 0.04,
  }));
  elements.push(rect(bbX + bbWidth - bbKeyW, cy - bbKeyH / 2, bbKeyW, bbKeyH, {
    stroke: LINE_COLORS.basketball, strokeWidth: 0.04,
  }));
  // Three-point arcs (6.75m)
  const threePtR = 6.75 * bbScale;
  elements.push(path(
    `M ${round(bbX)} ${round(cy - threePtR * 0.9)} A ${round(threePtR)} ${round(threePtR)} 0 0 1 ${round(bbX)} ${round(cy + threePtR * 0.9)}`,
    { stroke: LINE_COLORS.basketball, strokeWidth: 0.04 }
  ));
  elements.push(path(
    `M ${round(bbX + bbWidth)} ${round(cy - threePtR * 0.9)} A ${round(threePtR)} ${round(threePtR)} 0 0 0 ${round(bbX + bbWidth)} ${round(cy + threePtR * 0.9)}`,
    { stroke: LINE_COLORS.basketball, strokeWidth: 0.04 }
  ));

  // --- Volleyball lines (dashed, full width) ---
  const vbLineOffset = Math.min(9, height * 0.35) / 2;
  elements.push(line(2, cy - vbLineOffset, width - 2, cy - vbLineOffset, {
    stroke: LINE_COLORS.volleyball, strokeWidth: 0.04, dash: '0.3 0.2',
  }));
  elements.push(line(2, cy + vbLineOffset, width - 2, cy + vbLineOffset, {
    stroke: LINE_COLORS.volleyball, strokeWidth: 0.04, dash: '0.3 0.2',
  }));

  return elements;
};

// ---------------------------------------------------------------------------
// Hockey veld (FIH: 91.4 x 55m)
// ---------------------------------------------------------------------------

const buildHockeyLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;
  const scale = width / 91.4;

  // Outer boundary
  elements.push(rect(0, 0, width, height, { strokeWidth: 0.12 }));

  // Halfway line
  elements.push(line(cx, 0, cx, height, { strokeWidth: 0.1 }));

  // 23m lines (actually 22.9m from each backline)
  const line23 = 22.9 * scale;
  elements.push(line(line23, 0, line23, height, { strokeWidth: 0.08 }));
  elements.push(line(width - line23, 0, width - line23, height, { strokeWidth: 0.08 }));

  // Center spot
  elements.push(circle(cx, cy, 0.15, { fill: '#ffffff', strokeWidth: 0.05 }));

  // Shooting circle (D): 14.63m radius from each goal post
  const circleR = 14.63 * scale;
  const goalPostOffset = 1.83 * scale; // half of 3.66m goal width

  // Left D
  elements.push(path(
    `M 0 ${round(cy - goalPostOffset - circleR * 0.7)} ` +
    `A ${round(circleR)} ${round(circleR)} 0 0 1 ${round(circleR * 0.85)} ${round(cy)} ` +
    `A ${round(circleR)} ${round(circleR)} 0 0 1 0 ${round(cy + goalPostOffset + circleR * 0.7)}`,
    { strokeWidth: 0.1 }
  ));
  // Right D
  elements.push(path(
    `M ${round(width)} ${round(cy - goalPostOffset - circleR * 0.7)} ` +
    `A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(width - circleR * 0.85)} ${round(cy)} ` +
    `A ${round(circleR)} ${round(circleR)} 0 0 0 ${round(width)} ${round(cy + goalPostOffset + circleR * 0.7)}`,
    { strokeWidth: 0.1 }
  ));

  // Penalty spots (6.4m from goal)
  const penaltySpot = 6.4 * scale;
  elements.push(circle(penaltySpot, cy, 0.15, { fill: '#ffffff', strokeWidth: 0.05 }));
  elements.push(circle(width - penaltySpot, cy, 0.15, { fill: '#ffffff', strokeWidth: 0.05 }));

  // Goals (3.66m wide, 2.14m deep)
  const goalWidth = 3.66 * scale;
  const goalDepth = 2.14 * scale;
  elements.push(rect(-goalDepth, cy - goalWidth / 2, goalDepth, goalWidth, {
    strokeWidth: 0.08, fill: 'rgba(255,255,255,0.15)',
  }));
  elements.push(rect(width, cy - goalWidth / 2, goalDepth, goalWidth, {
    strokeWidth: 0.08, fill: 'rgba(255,255,255,0.15)',
  }));

  // Corner arcs (1.83m radius)
  const cornerR = Math.min(1.83 * scale, 3);
  elements.push(path(`M 0 ${round(cornerR)} A ${round(cornerR)} ${round(cornerR)} 0 0 1 ${round(cornerR)} 0`, { strokeWidth: 0.06 }));
  elements.push(path(`M ${round(width - cornerR)} 0 A ${round(cornerR)} ${round(cornerR)} 0 0 1 ${round(width)} ${round(cornerR)}`, { strokeWidth: 0.06 }));
  elements.push(path(`M ${round(width)} ${round(height - cornerR)} A ${round(cornerR)} ${round(cornerR)} 0 0 1 ${round(width - cornerR)} ${round(height)}`, { strokeWidth: 0.06 }));
  elements.push(path(`M ${round(cornerR)} ${round(height)} A ${round(cornerR)} ${round(cornerR)} 0 0 1 0 ${round(height - cornerR)}`, { strokeWidth: 0.06 }));

  return elements;
};

// ---------------------------------------------------------------------------
// Voetbalveld (FIFA: 100-110m x 64-75m, default 105x68)
// ---------------------------------------------------------------------------

const buildSoccerLines = ({ width, height }) => {
  const elements = [];
  const cx = width / 2;
  const cy = height / 2;
  const scale = width / 105;

  // Outer boundary
  elements.push(rect(0, 0, width, height, { strokeWidth: 0.12 }));

  // Halfway line
  elements.push(line(cx, 0, cx, height, { strokeWidth: 0.1 }));

  // Center circle (9.15m radius)
  const centerCircleR = 9.15 * scale;
  elements.push(circle(cx, cy, centerCircleR, { strokeWidth: 0.08 }));
  elements.push(circle(cx, cy, 0.2, { fill: '#ffffff', strokeWidth: 0.05 }));

  // Penalty area (16.5m from goal line, 40.32m wide)
  const penaltyDepth = 16.5 * scale;
  const penaltyWidth = Math.min(40.32 * scale, height * 0.7);
  const penaltyY = cy - penaltyWidth / 2;

  elements.push(rect(0, penaltyY, penaltyDepth, penaltyWidth, { strokeWidth: 0.1 }));
  elements.push(rect(width - penaltyDepth, penaltyY, penaltyDepth, penaltyWidth, { strokeWidth: 0.1 }));

  // Goal area (5.5m from goal line, 18.32m wide)
  const goalAreaDepth = 5.5 * scale;
  const goalAreaWidth = Math.min(18.32 * scale, height * 0.35);
  const goalAreaY = cy - goalAreaWidth / 2;

  elements.push(rect(0, goalAreaY, goalAreaDepth, goalAreaWidth, { strokeWidth: 0.08 }));
  elements.push(rect(width - goalAreaDepth, goalAreaY, goalAreaDepth, goalAreaWidth, { strokeWidth: 0.08 }));

  // Penalty spots (11m from goal line)
  const penaltySpotDist = 11 * scale;
  elements.push(circle(penaltySpotDist, cy, 0.2, { fill: '#ffffff', strokeWidth: 0.05 }));
  elements.push(circle(width - penaltySpotDist, cy, 0.2, { fill: '#ffffff', strokeWidth: 0.05 }));

  // Penalty arcs (9.15m from penalty spot, outside the box)
  const arcR = 9.15 * scale;
  elements.push(path(
    `M ${round(penaltyDepth)} ${round(cy - arcR * 0.8)} A ${round(arcR)} ${round(arcR)} 0 0 0 ${round(penaltyDepth)} ${round(cy + arcR * 0.8)}`,
    { strokeWidth: 0.08 }
  ));
  elements.push(path(
    `M ${round(width - penaltyDepth)} ${round(cy - arcR * 0.8)} A ${round(arcR)} ${round(arcR)} 0 0 1 ${round(width - penaltyDepth)} ${round(cy + arcR * 0.8)}`,
    { strokeWidth: 0.08 }
  ));

  // Goals (7.32m wide)
  const goalWidth = Math.min(7.32 * scale, height * 0.15);
  const goalDepth = 2 * scale;
  elements.push(rect(-goalDepth, cy - goalWidth / 2, goalDepth, goalWidth, {
    strokeWidth: 0.08, fill: 'rgba(255,255,255,0.15)',
  }));
  elements.push(rect(width, cy - goalWidth / 2, goalDepth, goalWidth, {
    strokeWidth: 0.08, fill: 'rgba(255,255,255,0.15)',
  }));

  // Corner arcs (1m radius)
  const cornerR = Math.min(1 * scale, 2);
  elements.push(path(`M 0 ${round(cornerR)} A ${round(cornerR)} ${round(cornerR)} 0 0 1 ${round(cornerR)} 0`, { strokeWidth: 0.06 }));
  elements.push(path(`M ${round(width - cornerR)} 0 A ${round(cornerR)} ${round(cornerR)} 0 0 1 ${round(width)} ${round(cornerR)}`, { strokeWidth: 0.06 }));
  elements.push(path(`M ${round(width)} ${round(height - cornerR)} A ${round(cornerR)} ${round(cornerR)} 0 0 1 ${round(width - cornerR)} ${round(height)}`, { strokeWidth: 0.06 }));
  elements.push(path(`M ${round(cornerR)} ${round(height)} A ${round(cornerR)} ${round(cornerR)} 0 0 1 0 ${round(height - cornerR)}`, { strokeWidth: 0.06 }));

  return elements;
};

// ---------------------------------------------------------------------------
// Atletiekbaan (IAAF: 400m track, 8 lanes of 1.22m)
// ---------------------------------------------------------------------------

const buildAthleticsLines = ({ width, height }) => {
  const elements = [];
  const laneWidth = 1.22;
  const laneCount = 8;
  const trackWidth = laneWidth * laneCount;

  // Track occupies most of the space with some infield
  const insetX = Math.max(5, width * 0.08);
  const insetY = Math.max(5, height * 0.08);
  const trackOuterW = width - insetX * 2;
  const trackOuterH = height - insetY * 2;

  // Outer track boundary (rounded rectangle)
  const outerRadius = Math.min(trackOuterH / 2, trackOuterW * 0.3);
  elements.push(rect(insetX, insetY, trackOuterW, trackOuterH, {
    strokeWidth: 0.15, rx: outerRadius,
  }));

  // Lane lines
  for (let lane = 1; lane < laneCount; lane++) {
    const laneInset = lane * laneWidth;
    const laneRadius = Math.max(0, outerRadius - laneInset);
    elements.push(rect(
      insetX + laneInset,
      insetY + laneInset,
      trackOuterW - laneInset * 2,
      trackOuterH - laneInset * 2,
      { strokeWidth: 0.05, rx: laneRadius }
    ));
  }

  // Inner field boundary
  const innerInset = trackWidth;
  const innerRadius = Math.max(0, outerRadius - innerInset);
  elements.push(rect(
    insetX + innerInset,
    insetY + innerInset,
    trackOuterW - innerInset * 2,
    trackOuterH - innerInset * 2,
    { strokeWidth: 0.1, rx: innerRadius, stroke: '#2d6a4f' }
  ));

  // Finish line (perpendicular across all lanes on the home straight)
  const finishX = insetX + trackOuterW * 0.15;
  elements.push(line(finishX, insetY, finishX, insetY + trackWidth, {
    strokeWidth: 0.1, stroke: '#ffffff',
  }));

  // Start/finish line on the back straight
  const backFinishX = insetX + trackOuterW * 0.85;
  elements.push(line(backFinishX, height - insetY - trackWidth, backFinishX, height - insetY, {
    strokeWidth: 0.1, stroke: '#ffffff',
  }));

  // 100m start line (on the home straight extension)
  const start100X = insetX + trackOuterW * 0.05;
  elements.push(line(start100X, insetY, start100X, insetY + trackWidth, {
    strokeWidth: 0.08, stroke: '#ffffff', dash: '0.3 0.2',
  }));

  // Infield markings (for field events)
  const infieldX = insetX + innerInset + 2;
  const infieldY = insetY + innerInset + 2;
  const infieldW = trackOuterW - innerInset * 2 - 4;
  const infieldH = trackOuterH - innerInset * 2 - 4;

  if (infieldW > 10 && infieldH > 10) {
    // Long jump / triple jump runway
    elements.push(rect(infieldX, infieldY + infieldH * 0.3, infieldW * 0.4, 1.25, {
      strokeWidth: 0.05, stroke: '#ffffff', dash: '0.2 0.15',
    }));
    // High jump area
    elements.push(circle(infieldX + infieldW * 0.7, infieldY + infieldH * 0.5, Math.min(8, infieldH * 0.2), {
      strokeWidth: 0.05, stroke: '#ffffff', dash: '0.2 0.15',
    }));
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
    defaultDimensions: { width: 28, height: 16 },
    dimensionEditable: true,
    buildLineLayers: buildGymzaalLines,
  },
  {
    id: 'gymzaal-klein',
    nameNl: 'Gymzaal klein',
    kind: 'indoor',
    background: 'hall',
    defaultDimensions: { width: 22, height: 14 },
    dimensionEditable: true,
    buildLineLayers: buildGymzaalLines,
  },
  {
    id: 'sporthal-standard',
    nameNl: 'Sporthal standaard',
    kind: 'indoor',
    background: 'hall',
    defaultDimensions: { width: 44, height: 24 },
    dimensionEditable: true,
    buildLineLayers: buildSporthalLines,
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
// Background colors per venue type
// ---------------------------------------------------------------------------

export const getVenueBackground = (venue) => {
  switch (venue.background) {
    case 'field':
      return { fill: '#7ab87a', line: '#ffffff' };
    case 'track':
      return { fill: '#c17862', line: '#ffffff' };
    case 'hall':
    default:
      return { fill: '#e8dcc0', line: '#ffffff' };
  }
};
