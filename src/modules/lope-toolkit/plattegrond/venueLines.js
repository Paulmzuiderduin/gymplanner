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
import { SVGPathData } from 'svg-pathdata';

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

const transformBounds = (bounds, transform) => {
  if (!transform) return bounds;
  const match = String(transform).match(/^matrix\(([^)]+)\)$/);
  if (!match) return bounds;
  const values = match[1].trim().split(/[\s,]+/).map(Number);
  if (values.length !== 6 || values.some((value) => !Number.isFinite(value))) return bounds;
  const [a, b, c, d, e, f] = values;
  const points = [
    [bounds.minX, bounds.minY],
    [bounds.minX, bounds.maxY],
    [bounds.maxX, bounds.minY],
    [bounds.maxX, bounds.maxY],
  ].map(([x, y]) => [a * x + c * y + e, b * x + d * y + f]);
  return {
    minX: Math.min(...points.map((point) => point[0])),
    maxX: Math.max(...points.map((point) => point[0])),
    minY: Math.min(...points.map((point) => point[1])),
    maxY: Math.max(...points.map((point) => point[1])),
  };
};

/**
 * Bereken de zichtbare SVG-bounds zonder de officiële speelvelden te wijzigen.
 * Doelen staan bewust buiten de veldlijn (negatieve x of x + width). Door die
 * elementen in de viewBox op te nemen blijven ze zichtbaar, terwijl de venue-
 * dimensies en de veldgeometrie exact gelijk blijven.
 */
const getElementBounds = (el) => {
  const stroke = Number.isFinite(el.strokeWidth) ? el.strokeWidth / 2 : 0;
  switch (el.type) {
    case 'rect': {
      if (![el.x, el.y, el.width, el.height].every((value) => Number.isFinite(value))) return null;
      const x2 = el.x + el.width;
      const y2 = el.y + el.height;
      return {
        minX: Math.min(el.x, x2) - stroke,
        minY: Math.min(el.y, y2) - stroke,
        maxX: Math.max(el.x, x2) + stroke,
        maxY: Math.max(el.y, y2) + stroke,
      };
    }
    case 'line': {
      if (![el.x1, el.y1, el.x2, el.y2].every((value) => Number.isFinite(value))) return null;
      return {
        minX: Math.min(el.x1, el.x2) - stroke,
        minY: Math.min(el.y1, el.y2) - stroke,
        maxX: Math.max(el.x1, el.x2) + stroke,
        maxY: Math.max(el.y1, el.y2) + stroke,
      };
    }
    case 'circle': {
      if (![el.cx, el.cy, el.r].every((value) => Number.isFinite(value))) return null;
      return {
        minX: el.cx - el.r - stroke,
        minY: el.cy - el.r - stroke,
        maxX: el.cx + el.r + stroke,
        maxY: el.cy + el.r + stroke,
      };
    }
    case 'ellipse': {
      if (![el.cx, el.cy, el.rx, el.ry].every((value) => Number.isFinite(value))) return null;
      return transformBounds({
        minX: el.cx - el.rx - stroke,
        minY: el.cy - el.ry - stroke,
        maxX: el.cx + el.rx + stroke,
        maxY: el.cy + el.ry + stroke,
      }, el.transform);
    }
    case 'path': {
      if (typeof el.d !== 'string') return null;
      try {
        const bounds = new SVGPathData(el.d).getBounds();
        return transformBounds({
          minX: bounds.minX - stroke,
          minY: bounds.minY - stroke,
          maxX: bounds.maxX + stroke,
          maxY: bounds.maxY + stroke,
        }, el.transform);
      } catch {
        return null;
      }
    }
    default:
      return null;
  }
};

export const getVenueViewBox = (dimensions, elements = []) => {
  const width = Number.isFinite(dimensions?.width) ? dimensions.width : 0;
  const height = Number.isFinite(dimensions?.height) ? dimensions.height : 0;
  let minX = 0;
  let minY = 0;
  let maxX = width;
  let maxY = height;

  for (const el of Array.isArray(elements) ? elements : []) {
    const bounds = getElementBounds(el);
    if (!bounds) continue;
    minX = Math.min(minX, bounds.minX);
    minY = Math.min(minY, bounds.minY);
    maxX = Math.max(maxX, bounds.maxX);
    maxY = Math.max(maxY, bounds.maxY);
  }

  const outside = minX < 0 || minY < 0 || maxX > width || maxY > height;
  const padding = outside ? Math.max(0.1, LINE_WIDTH) : 0;
  return {
    x: round(minX - padding),
    y: round(minY - padding),
    width: round(maxX - minX + padding * 2),
    height: round(maxY - minY + padding * 2),
  };
};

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
  const color = '#FFFFFF';

  // =========================================================================
  // IAAF / World Athletics standaard 400m atletiekbaan
  // =========================================================================
  // Officiele specificaties:
  // - Binnenstraal baan 1: 36.50m (gemeten op 30cm van de binnenrand = 400m)
  // - Rechte einden: 84.39m elk
  // - Baanbreedte: 1.22m per baan
  // - 8 banen (standaard)
  // - Totale baanlengte baan 1 (30cm meetlijn): 2×84.39 + 2×π×(36.50+0.30) = 400.00m
  //
  // Infield-onderdelen (World Athletics Technical Rules):
  // - Kogelstoten: cirkel Ø2.135m + sector 34.92°
  // - Discuswerpen: cirkel Ø2.50m + sector 34.92° + kooi
  // - Speerwerpen: aanloop 4m breed, 30-36.5m lang + boog r=8m + sector 29°
  // - Verspringen: aanloop 1.22m breed, 40-45m + afzetbalk + zandbak 2.75m×7-9m
  // - Hoogspringen: halve cirkel + landingsmatten
  // =========================================================================

  const innerRadiusM = 36.50;    // binnenrand baan 1
  const straightM = 84.39;       // lengte rechte eind
  const laneWidthM = 1.22;       // baanbreedte
  const laneCount = 8;
  const outerRadiusM = innerRadiusM + laneCount * laneWidthM; // 46.26m

  // Totale afmetingen van de baan in meters
  const trackWidthM = straightM + 2 * outerRadiusM;  // ~176.91m
  const trackHeightM = 2 * outerRadiusM;              // ~92.52m

  // Schaal om binnen de venue te passen
  const margin = Math.max(2, Math.min(width, height) * 0.03);
  const availW = width - margin * 2;
  const availH = height - margin * 2;
  const scale = Math.min(availW / trackWidthM, availH / trackHeightM);

  // Gecentreerd in de venue
  const drawW = trackWidthM * scale;
  const drawH = trackHeightM * scale;
  const x0 = (width - drawW) / 2;
  const y0 = (height - drawH) / 2;

  // Curve-centra op de verticale middenlijn
  const cy = y0 + drawH / 2;
  const lcx = x0 + outerRadiusM * scale;          // linker bochtcentrum X
  const rcx = x0 + drawW - outerRadiusM * scale;  // rechter bochtcentrum X

  // Helper: ovaal baanpad op gegeven straal (in meters)
  // SVG: y increases downward, sweep=1 = clock-wise in schermcoordinaten
  const ovalPath = (radiusM) => {
    const r = radiusM * scale;
    const topY = cy - r;
    const botY = cy + r;
    return `M ${round(lcx)} ${round(topY)} ` +
      `L ${round(rcx)} ${round(topY)} ` +
      // Rechterbocht: van boven naar beneden, bulgt naar RECHTS
      `A ${round(r)} ${round(r)} 0 0 1 ${round(rcx)} ${round(botY)} ` +
      `L ${round(lcx)} ${round(botY)} ` +
      // Linkerbocht: van beneden naar boven, bulgt naar LINKS
      `A ${round(r)} ${round(r)} 0 0 1 ${round(lcx)} ${round(topY)} Z`;
  };

  // --- Baanlijnen ---

  // Buitenrand (buitenste baanlijn, dikke lijn)
  elements.push(path(ovalPath(outerRadiusM), { stroke: color, strokeWidth: 0.12, fill: 'none' }));

  // Binnenrand baan 1
  elements.push(path(ovalPath(innerRadiusM), { stroke: color, strokeWidth: 0.08, fill: 'none' }));

  // Baan-scheidingslijnen (7 lijnen tussen de 8 banen)
  for (let lane = 1; lane < laneCount; lane++) {
    const r = innerRadiusM + lane * laneWidthM;
    elements.push(path(ovalPath(r), { stroke: color, strokeWidth: LINE_WIDTH * 0.5, fill: 'none' }));
  }

  // Finishlijn: verticale lijn over alle banen aan het einde van de thuisrechte
  const finishTopY = cy + innerRadiusM * scale;
  const finishBotY = cy + outerRadiusM * scale;
  elements.push(line(rcx, finishTopY, rcx, finishBotY, { stroke: color, strokeWidth: 0.1 }));

  // Startlijn 100m: op de linker rechte (bovenkant), gestippeld
  const start100X = lcx;
  elements.push(line(start100X, cy - outerRadiusM * scale, start100X, cy - innerRadiusM * scale, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.6, dash: '0.3 0.2',
  }));

  // Wisselzones estafette (4×100m): 10m voor en na de finish, gestippeld
  const exchangeOffset = 10 * scale;
  elements.push(line(rcx - exchangeOffset, finishTopY, rcx - exchangeOffset, finishBotY, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.4, dash: '0.2 0.15',
  }));
  elements.push(line(rcx + exchangeOffset, finishTopY, rcx + exchangeOffset, finishBotY, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.4, dash: '0.2 0.15',
  }));

  // =========================================================================
  // INFIELD — grasveld en veldnummer-onderdelen
  // =========================================================================

  const infieldR = innerRadiusM * scale;
  const infieldTopY = cy - infieldR;
  const infieldBotY = cy + infieldR;
  const infieldLeftX = lcx;
  const infieldRightX = rcx;
  const infieldWidthM = straightM; // breedte van de infield in meters
  const infieldHeightM = 2 * innerRadiusM; // hoogte in meters

  // Grasveld: groene vulling binnen de binnenrand
  elements.push(path(ovalPath(innerRadiusM), {
    stroke: 'none',
    fill: 'rgba(34, 139, 34, 0.25)',
  }));

  // Helper voor infield-coordinaten (meters → geschaalde venue-coordinaten)
  const ix = (xM) => infieldLeftX + xM * scale;
  const iy = (yM) => cy + yM * scale;

  // --- KOGELSTOTEN (shot put) ---
  // Cirkel Ø2.135m + stopbord + sector 34.92° — links in de infield
  const spRadiusM = 2.135 / 2;
  const spCX = ix(infieldWidthM * 0.15);
  const spCY = iy(0);
  const spR = spRadiusM * scale;

  elements.push(circle(spCX, spCY, spR, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.8, fill: 'rgba(200, 200, 200, 0.3)',
  }));
  // Stopbord (voorkant cirkel)
  elements.push(line(spCX + spR, spCY - 0.6 * scale, spCX + spR, spCY + 0.6 * scale, {
    stroke: color, strokeWidth: LINE_WIDTH * 1.5,
  }));
  // Worps sector (34.92°)
  const sectorAngle = 34.92 * Math.PI / 180;
  const spSectorLen = 15 * scale;
  const spA1 = -sectorAngle / 2;
  const spA2 = sectorAngle / 2;
  elements.push(line(spCX, spCY, spCX + Math.cos(spA1) * spSectorLen, spCY + Math.sin(spA1) * spSectorLen, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2',
  }));
  elements.push(line(spCX, spCY, spCX + Math.cos(spA2) * spSectorLen, spCY + Math.sin(spA2) * spSectorLen, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2',
  }));
  elements.push(path(
    `M ${round(spCX + Math.cos(spA1) * spSectorLen)} ${round(spCY + Math.sin(spA1) * spSectorLen)} ` +
    `A ${round(spSectorLen)} ${round(spSectorLen)} 0 0 1 ${round(spCX + Math.cos(spA2) * spSectorLen)} ${round(spCY + Math.sin(spA2) * spSectorLen)}`,
    { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2', fill: 'none' }
  ));

  // --- DIScuswerpen ---
  // Cirkel Ø2.50m + sector 34.92° + kooi — rechts in de infield
  const discRadiusM = 2.50 / 2;
  const discCX = ix(infieldWidthM * 0.75);
  const discCY = iy(infieldHeightM * 0.15);
  const discR = discRadiusM * scale;

  elements.push(circle(discCX, discCY, discR, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.8, fill: 'rgba(200, 200, 200, 0.3)',
  }));
  // Discuskooi: U-vormige omheining (opening richting sector)
  const cageR = 3.5 * scale;
  elements.push(path(
    `M ${round(discCX - cageR)} ${round(discCY - cageR * 0.7)} ` +
    `A ${round(cageR)} ${round(cageR)} 0 1 0 ${round(discCX - cageR)} ${round(discCY + cageR * 0.7)}`,
    { stroke: color, strokeWidth: LINE_WIDTH * 0.8, fill: 'none' }
  ));
  // Worps sector (opent naar links)
  const discSectorLen = 12 * scale;
  const discA1 = Math.PI - sectorAngle / 2;
  const discA2 = Math.PI + sectorAngle / 2;
  elements.push(line(discCX, discCY, discCX + Math.cos(discA1) * discSectorLen, discCY + Math.sin(discA1) * discSectorLen, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2',
  }));
  elements.push(line(discCX, discCY, discCX + Math.cos(discA2) * discSectorLen, discCY + Math.sin(discA2) * discSectorLen, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2',
  }));

  // --- VERSPRINGEN (long jump) ---
  // Aanloop 1.22m breed + afzetbalk + zandbak — langs de onderkant
  const ljRunwayWidthM = 1.22;
  const ljRunwayLengthM = Math.min(35, infieldWidthM * 0.5);
  const ljPitLengthM = 8;
  const ljPitWidthM = 2.75;
  const ljY = iy(infieldHeightM * 0.32);
  const ljStartX = ix(infieldWidthM * 0.05);
  const ljRunwayW = ljRunwayWidthM * scale;
  const ljRunwayL = ljRunwayLengthM * scale;

  elements.push(line(ljStartX, ljY - ljRunwayW / 2, ljStartX + ljRunwayL, ljY - ljRunwayW / 2, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.5,
  }));
  elements.push(line(ljStartX, ljY + ljRunwayW / 2, ljStartX + ljRunwayL, ljY + ljRunwayW / 2, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.5,
  }));
  // Afzetbalk
  const takeoffX = ljStartX + ljRunwayL;
  elements.push(line(takeoffX, ljY - ljRunwayW / 2, takeoffX, ljY + ljRunwayW / 2, {
    stroke: color, strokeWidth: LINE_WIDTH * 2,
  }));
  // Zandbak
  const pitL = ljPitLengthM * scale;
  const pitW = ljPitWidthM * scale;
  elements.push(rect(takeoffX, ljY - pitW / 2, pitL, pitW, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.8, fill: 'rgba(222, 184, 135, 0.5)',
  }));

  // --- HOOGSPRINGEN (high jump) ---
  // Halve cirkel aanloop + landingsmatten — bovenkant infield
  const hjRadiusM = 8;
  const hjCX = ix(infieldWidthM * 0.55);
  const hjCY = iy(-infieldHeightM * 0.28);
  const hjR = hjRadiusM * scale;

  elements.push(path(
    `M ${round(hjCX - hjR)} ${round(hjCY)} A ${round(hjR)} ${round(hjR)} 0 0 1 ${round(hjCX + hjR)} ${round(hjCY)}`,
    { stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2', fill: 'none' }
  ));
  // Landingsmatten: twee matten naast elkaar
  const matW = 3 * scale;
  const matH = 5 * scale;
  elements.push(rect(hjCX - matW - 0.05 * scale, hjCY - matH / 2, matW, matH, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.8, fill: 'rgba(65, 105, 225, 0.35)',
  }));
  elements.push(rect(hjCX + 0.05 * scale, hjCY - matH / 2, matW, matH, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.8, fill: 'rgba(65, 105, 225, 0.35)',
  }));
  // Hoogspringstandaarden
  elements.push(circle(hjCX, hjCY - 1.5 * scale, 0.15 * scale, { fill: color, stroke: color }));
  elements.push(circle(hjCX, hjCY + 1.5 * scale, 0.15 * scale, { fill: color, stroke: color }));

  // --- SPEERWERPEN (javelin) ---
  // Aanloop 4m breed + worpboog r=8m + sector 29° — bovenkant infield
  const javRunwayWidthM = 4;
  const javRunwayLengthM = Math.min(30, infieldWidthM * 0.45);
  const javY = iy(-infieldHeightM * 0.35);
  const javStartX = ix(infieldWidthM * 0.05);
  const javRunwayW = javRunwayWidthM * scale;
  const javRunwayL = javRunwayLengthM * scale;

  elements.push(line(javStartX, javY - javRunwayW / 2, javStartX + javRunwayL, javY - javRunwayW / 2, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.5,
  }));
  elements.push(line(javStartX, javY + javRunwayW / 2, javStartX + javRunwayL, javY + javRunwayW / 2, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.5,
  }));
  // Worpboog (r=8m)
  const javArcR = 8 * scale;
  const javArcCX = javStartX + javRunwayL;
  elements.push(path(
    `M ${round(javArcCX)} ${round(javY - javRunwayW / 2)} A ${round(javArcR)} ${round(javArcR)} 0 0 1 ${round(javArcCX)} ${round(javY + javRunwayW / 2)}`,
    { stroke: color, strokeWidth: LINE_WIDTH * 1.2, fill: 'none' }
  ));
  // Worps sector (29°)
  const javSectorAngle = 29 * Math.PI / 180;
  const javSectorLen = 20 * scale;
  elements.push(line(javArcCX, javY, javArcCX + Math.cos(-javSectorAngle / 2) * javSectorLen, javY + Math.sin(-javSectorAngle / 2) * javSectorLen, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2',
  }));
  elements.push(line(javArcCX, javY, javArcCX + Math.cos(javSectorAngle / 2) * javSectorLen, javY + Math.sin(javSectorAngle / 2) * javSectorLen, {
    stroke: color, strokeWidth: LINE_WIDTH * 0.5, dash: '0.3 0.2',
  }));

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
    nameNl: 'Atletiekbaan (400m ovaal)',
    kind: 'outdoor',
    background: 'track',
    defaultDimensions: { width: 180, height: 100 },
    dimensionEditable: true,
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

/** Alleen een volledige hexkleur is geldig voor een eigen vloerkleur. */
export const normalizeFloorColor = (value) => {
  if (typeof value !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value)) return null;
  return value.toLowerCase();
};

/** Eigen vloerkleur of de bestaande standaard voor deze zaal en belijning. */
export const getVenueFloorFill = (venue, activeLineModes, floorColor) =>
  normalizeFloorColor(floorColor) || getVenueBackground(venue, activeLineModes).fill;
