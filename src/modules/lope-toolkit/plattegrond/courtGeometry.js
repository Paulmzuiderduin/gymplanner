/**
 * Court geometry — exacte veldlijnen volgens officiële specificaties.
 *
 * Branches:
 * - NISAV informatieblad sportvloerbelijning (kleuren, lijndikte, laagvolgorde)
 * - FIBA (basketbal), FIVB (volleybal), BWF (badminton), IHF (handbal)
 * - HAN GymWiki/Calo-Webapp courtFit.ts (fit-validatie logica)
 *
 * Principes:
 * - Elk veld is gedefinieerd op OFFICIËLE afmetingen (of gedocumenteerde schoolvariant)
 * - Geometrie is parametrisch: schaalfactor vanuit het officiële veld
 * - Fit-validatie bepaalt of en hoeveel velden in een zaal passen
 * - Laagvolgorde: grootste veld onderop, kleinste bovenop (NISAV)
 */

const r = (v) => Number(v.toFixed(3));

// ---------------------------------------------------------------------------
// NISAV kleuren (officiële richtlijn)
// ---------------------------------------------------------------------------

export const NISAV_COLORS = {
  basketball: '#D40000',   // Rood (RAL 3020)
  volleyball: '#F5C800',   // Geel (RAL 1023)
  badminton: '#0055AA',    // Blauw (RAL 5012)
  combiveld: '#222222',    // Zwart (RAL 9005) — handbal, korfbal, zaalvoetbal, zaalhockey
  centercourt: '#FFFFFF',  // Wit — centercourt
  tennis: '#2E7D32',       // Groen (afwijkend, NISAV heeft geen tennis-richtlijn)
};

export const LINE_WIDTH = 0.05; // 5cm NISAV standaard

// ---------------------------------------------------------------------------
// Element factories
// ---------------------------------------------------------------------------

const rect = (x, y, width, height, opts = {}) => ({
  type: 'rect', x: r(x), y: r(y), width: r(width), height: r(height),
  stroke: opts.stroke, strokeWidth: opts.strokeWidth ?? LINE_WIDTH,
  fill: opts.fill || 'none', rx: opts.rx || 0, dash: opts.dash,
});

const line = (x1, y1, x2, y2, opts = {}) => ({
  type: 'line', x1: r(x1), y1: r(y1), x2: r(x2), y2: r(y2),
  stroke: opts.stroke, strokeWidth: opts.strokeWidth ?? LINE_WIDTH, dash: opts.dash,
});

const circle = (cx, cy, radius, opts = {}) => ({
  type: 'circle', cx: r(cx), cy: r(cy), r: r(radius),
  stroke: opts.stroke, strokeWidth: opts.strokeWidth ?? LINE_WIDTH,
  fill: opts.fill || 'none', dash: opts.dash,
});

const path = (d, opts = {}) => ({
  type: 'path', d,
  stroke: opts.stroke, strokeWidth: opts.strokeWidth ?? LINE_WIDTH,
  fill: opts.fill || 'none', dash: opts.dash,
});

// ---------------------------------------------------------------------------
// Basketbal — parametrische FIBA geometrie
// Officieel: 28×15m. Schoolvariant: schaal 0.75 → 21×11.25m
// ---------------------------------------------------------------------------

const buildBasketballGeometry = (x0, y0, lengthM, widthM, color) => {
  const s = lengthM / 28; // schaalfactor t.o.v. FIBA 28m
  const el = [];
  const cx = x0 + lengthM / 2;
  const cy = y0 + widthM / 2;
  const lw = LINE_WIDTH;

  // Veldgrens
  el.push(rect(x0, y0, lengthM, widthM, { stroke: color, strokeWidth: lw }));

  // Middenlijn
  el.push(line(cx, y0, cx, y0 + widthM, { stroke: color, strokeWidth: lw }));

  // Centercirkel (r=1.80m)
  el.push(circle(cx, cy, 1.80 * s, { stroke: color, strokeWidth: lw }));

  // Key / paint area (5.80m diep × 4.90m breed)
  const keyD = 5.80 * s;
  const keyW = Math.min(4.90 * s, widthM - 1.0);
  const keyY = cy - keyW / 2;
  el.push(rect(x0, keyY, keyD, keyW, { stroke: color, strokeWidth: lw }));
  el.push(rect(x0 + lengthM - keyD, keyY, keyD, keyW, { stroke: color, strokeWidth: lw }));

  // Vrije-worpcirkels (r=1.80m) op de vrije-worplijn
  el.push(circle(x0 + keyD, cy, 1.80 * s, { stroke: color, strokeWidth: lw }));
  el.push(circle(x0 + lengthM - keyD, cy, 1.80 * s, { stroke: color, strokeWidth: lw }));

  // Driepuntslijn: 6.75m boog vanaf basket + rechte hoekstukken op 0.90m van zijlijn
  const basketOffset = 1.575 * s;
  const threeR = 6.75 * s;
  const cornerOffset = 0.90 * s;
  const topCornerY = y0 + cornerOffset;
  const botCornerY = y0 + widthM - cornerOffset;
  const dyTop = cy - topCornerY; // = widthM/2 - cornerOffset

  // Waar de boog de hoeklijn snijdt: (x-basketX)² + dyTop² = threeR²
  const rSq = threeR * threeR;
  const dySq = dyTop * dyTop;
  const dxArc = rSq > dySq ? Math.sqrt(rSq - dySq) : 0;

  // Linker driepuntslijn
  const leftBasketX = x0 + basketOffset;
  const leftArcX = leftBasketX + dxArc;
  // Hoekstuk boven: van baseline naar boog
  el.push(line(x0, topCornerY, leftArcX, topCornerY, { stroke: color, strokeWidth: lw }));
  // Boog (bulgt richting middenveld, sweep=1)
  el.push(path(
    `M ${r(leftArcX)} ${r(topCornerY)} A ${r(threeR)} ${r(threeR)} 0 0 1 ${r(leftArcX)} ${r(botCornerY)}`,
    { stroke: color, strokeWidth: lw }
  ));
  // Hoekstuk onder: van boog naar baseline
  el.push(line(leftArcX, botCornerY, x0, botCornerY, { stroke: color, strokeWidth: lw }));

  // Rechter driepuntslijn (gespiegeld)
  const rightBasketX = x0 + lengthM - basketOffset;
  const rightArcX = rightBasketX - dxArc;
  el.push(line(x0 + lengthM, topCornerY, rightArcX, topCornerY, { stroke: color, strokeWidth: lw }));
  el.push(path(
    `M ${r(rightArcX)} ${r(topCornerY)} A ${r(threeR)} ${r(threeR)} 0 0 0 ${r(rightArcX)} ${r(botCornerY)}`,
    { stroke: color, strokeWidth: lw }
  ));
  el.push(line(rightArcX, botCornerY, x0 + lengthM, botCornerY, { stroke: color, strokeWidth: lw }));

  return el;
};

// ---------------------------------------------------------------------------
// Volleybal — FIVB 18×9m
// Middenlijn (net), aanvalslijnen op 3m van de middenlijn
// ---------------------------------------------------------------------------

const buildVolleyballGeometry = (x0, y0, lengthM, widthM, color) => {
  const s = lengthM / 18;
  const el = [];
  const cx = x0 + lengthM / 2;
  const lw = LINE_WIDTH;

  // Veldgrens
  el.push(rect(x0, y0, lengthM, widthM, { stroke: color, strokeWidth: lw }));

  // Middenlijn (onder het net)
  el.push(line(cx, y0, cx, y0 + widthM, { stroke: color, strokeWidth: lw }));

  // Aanvalslijnen (3m van middenlijn)
  el.push(line(cx - 3 * s, y0, cx - 3 * s, y0 + widthM, { stroke: color, strokeWidth: lw }));
  el.push(line(cx + 3 * s, y0, cx + 3 * s, y0 + widthM, { stroke: color, strokeWidth: lw }));

  return el;
};

// ---------------------------------------------------------------------------
// Badminton — BWF dubbel 13.40×6.10m
// Short service 1.98m van net, long service dubbel 0.76m van achterlijn,
// singles zijlijnen 0.46m binnen dubbel zijlijnen, middenlijn
// ---------------------------------------------------------------------------

const buildBadmintonGeometry = (x0, y0, lengthM, widthM, color) => {
  const s = lengthM / 13.40;
  const el = [];
  const cx = x0 + lengthM / 2; // net positie
  const cy = y0 + widthM / 2;
  const lw = LINE_WIDTH;

  // Veldgrens (dubbel)
  el.push(rect(x0, y0, lengthM, widthM, { stroke: color, strokeWidth: lw }));

  // Short service lines (1.98m van het net, beide zijden)
  el.push(line(cx - 1.98 * s, y0, cx - 1.98 * s, y0 + widthM, { stroke: color, strokeWidth: lw }));
  el.push(line(cx + 1.98 * s, y0, cx + 1.98 * s, y0 + widthM, { stroke: color, strokeWidth: lw }));

  // Long service lines dubbel (0.76m van achterlijn)
  el.push(line(x0, y0 + 0.76 * s, x0 + lengthM, y0 + 0.76 * s, { stroke: color, strokeWidth: lw }));
  el.push(line(x0, y0 + widthM - 0.76 * s, x0 + lengthM, y0 + widthM - 0.76 * s, { stroke: color, strokeWidth: lw }));

  // Singles zijlijnen (0.46m binnen dubbel zijlijnen)
  // Loop van short service line aan de ene kant naar short service line aan de andere kant
  const singlesTopY = y0 + 0.46 * s;
  const singlesBotY = y0 + widthM - 0.46 * s;
  el.push(line(x0, singlesTopY, x0 + lengthM, singlesTopY, { stroke: color, strokeWidth: lw * 0.7 }));
  el.push(line(x0, singlesBotY, x0 + lengthM, singlesBotY, { stroke: color, strokeWidth: lw * 0.7 }));

  // Middenlijn: van short service line naar achterlijn (beide helften)
  // Linkerhelft: van x0 (achterlijn) tot cx - 1.98 (short service)
  el.push(line(x0, cy, cx - 1.98 * s, cy, { stroke: color, strokeWidth: lw }));
  // Rechterhelft: van cx + 1.98 (short service) tot x0+lengthM (achterlijn)
  el.push(line(cx + 1.98 * s, cy, x0 + lengthM, cy, { stroke: color, strokeWidth: lw }));

  return el;
};

// ---------------------------------------------------------------------------
// Handbal — IHF. Doelgebied 6m D-vorm, vrije worp 9m gestippeld, 7m strafworp
// ---------------------------------------------------------------------------

const buildHandballGeometry = (x0, y0, lengthM, widthM, color) => {
  const s = lengthM / 40; // schaal t.o.v. officieel 40×20m
  const el = [];
  const cx = x0 + lengthM / 2;
  const cy = y0 + widthM / 2;
  const lw = LINE_WIDTH;

  // Veldgrens
  el.push(rect(x0, y0, lengthM, widthM, { stroke: color, strokeWidth: lw }));

  // Middenlijn
  el.push(line(cx, y0, cx, y0 + widthM, { stroke: color, strokeWidth: lw }));

  // Doelgebied: 6m D-vorm volgens IHF
  // Twee kwartcirkels (straal 6m) gecentreerd op de doelpalen,
  // verbonden door een 3m recht stuk evenwijdig aan de doellijn.
  const goalW = 3 * s;
  const goalHalf = goalW / 2;
  const areaR = 6 * s;

  // Linker doelgebied (D-vorm)
  // Start op doellijn, 6m boven de bovenste paal
  // Kwartcirkel om de bovenste paal → recht stuk → kwartcirkel om de onderste paal → terug op doellijn
  el.push(path(
    `M ${r(x0)} ${r(cy - goalHalf - areaR)} ` +
    `A ${r(areaR)} ${r(areaR)} 0 0 1 ${r(x0 + areaR)} ${r(cy - goalHalf)} ` +
    `L ${r(x0 + areaR)} ${r(cy + goalHalf)} ` +
    `A ${r(areaR)} ${r(areaR)} 0 0 1 ${r(x0)} ${r(cy + goalHalf + areaR)}`,
    { stroke: color, strokeWidth: lw }
  ));

  // Rechter doelgebied (gespiegeld)
  el.push(path(
    `M ${r(x0 + lengthM)} ${r(cy - goalHalf - areaR)} ` +
    `A ${r(areaR)} ${r(areaR)} 0 0 0 ${r(x0 + lengthM - areaR)} ${r(cy - goalHalf)} ` +
    `L ${r(x0 + lengthM - areaR)} ${r(cy + goalHalf)} ` +
    `A ${r(areaR)} ${r(areaR)} 0 0 0 ${r(x0 + lengthM)} ${r(cy + goalHalf + areaR)}`,
    { stroke: color, strokeWidth: lw }
  ));

  // Vrije-worplijn: 9m D-vorm, gestippeld. Op een 20m breed veld loopt een
  // volledige kwartcirkel over de zijlijn heen; de IHF-lijn wordt daar afgekapt.
  const freeR = 9 * s;
  const upperPostY = cy - goalHalf;
  const lowerPostY = cy + goalHalf;
  const topDistance = upperPostY - y0;
  const bottomDistance = y0 + widthM - lowerPostY;
  const upperClipped = freeR > topDistance;
  const lowerClipped = freeR > bottomDistance;
  const upperArcDx = upperClipped
    ? Math.sqrt(Math.max(0, freeR * freeR - topDistance * topDistance))
    : 0;
  const lowerArcDx = lowerClipped
    ? Math.sqrt(Math.max(0, freeR * freeR - bottomDistance * bottomDistance))
    : 0;
  const leftUpperStart = upperClipped
    ? { x: x0 + upperArcDx, y: y0 }
    : { x: x0, y: upperPostY - freeR };
  const leftLowerEnd = lowerClipped
    ? { x: x0 + lowerArcDx, y: y0 + widthM }
    : { x: x0, y: lowerPostY + freeR };
  const rightUpperStart = upperClipped
    ? { x: x0 + lengthM - upperArcDx, y: y0 }
    : { x: x0 + lengthM, y: upperPostY - freeR };
  const rightLowerEnd = lowerClipped
    ? { x: x0 + lengthM - lowerArcDx, y: y0 + widthM }
    : { x: x0 + lengthM, y: lowerPostY + freeR };

  el.push(path(
    `M ${r(leftUpperStart.x)} ${r(leftUpperStart.y)} ` +
    `A ${r(freeR)} ${r(freeR)} 0 0 1 ${r(x0 + freeR)} ${r(upperPostY)} ` +
    `L ${r(x0 + freeR)} ${r(lowerPostY)} ` +
    `A ${r(freeR)} ${r(freeR)} 0 0 1 ${r(leftLowerEnd.x)} ${r(leftLowerEnd.y)}`,
    { stroke: color, strokeWidth: lw, dash: '0.15 0.12' }
  ));
  el.push(path(
    `M ${r(rightUpperStart.x)} ${r(rightUpperStart.y)} ` +
    `A ${r(freeR)} ${r(freeR)} 0 0 0 ${r(x0 + lengthM - freeR)} ${r(upperPostY)} ` +
    `L ${r(x0 + lengthM - freeR)} ${r(lowerPostY)} ` +
    `A ${r(freeR)} ${r(freeR)} 0 0 0 ${r(rightLowerEnd.x)} ${r(rightLowerEnd.y)}`,
    { stroke: color, strokeWidth: lw, dash: '0.15 0.12' }
  ));

  // 7m strafworpstip
  el.push(circle(x0 + 7 * s, cy, 0.15, { fill: color, stroke: color, strokeWidth: lw }));
  el.push(circle(x0 + lengthM - 7 * s, cy, 0.15, { fill: color, stroke: color, strokeWidth: lw }));

  // Doelen (3m breed)
  el.push(rect(x0 - 0.6 * s, cy - goalHalf, 0.6 * s, goalW, { stroke: color, strokeWidth: lw, fill: 'rgba(0,0,0,0.15)' }));
  el.push(rect(x0 + lengthM, cy - goalHalf, 0.6 * s, goalW, { stroke: color, strokeWidth: lw, fill: 'rgba(0,0,0,0.15)' }));

  return el;
};

// ---------------------------------------------------------------------------
// Zaalvoetbal — klein veld. Middenlijn, centercirkel, strafschopgebied
// ---------------------------------------------------------------------------

const buildZaalvoetbalGeometry = (x0, y0, lengthM, widthM, color) => {
  const el = [];
  const cx = x0 + lengthM / 2;
  const cy = y0 + widthM / 2;
  const lw = LINE_WIDTH;
  const s = lengthM / 40; // schaal t.o.v. typisch zaalvoetbalveld

  // Veldgrens
  el.push(rect(x0, y0, lengthM, widthM, { stroke: color, strokeWidth: lw }));

  // Middenlijn
  el.push(line(cx, y0, cx, y0 + widthM, { stroke: color, strokeWidth: lw }));

  // Centercirkel (3m straal)
  el.push(circle(cx, cy, 3 * s, { stroke: color, strokeWidth: lw }));

  // Strafschopgebied (6m diep, gecentreerd op doel)
  const penD = 6 * s;
  const penW = Math.min(8 * s, widthM * 0.6);
  const penY = cy - penW / 2;
  el.push(rect(x0, penY, penD, penW, { stroke: color, strokeWidth: lw }));
  el.push(rect(x0 + lengthM - penD, penY, penD, penW, { stroke: color, strokeWidth: lw }));

  // Doelen (3m breed)
  const goalW = 3 * s;
  el.push(rect(x0 - 0.5, cy - goalW / 2, 0.5, goalW, { stroke: color, strokeWidth: lw, fill: 'rgba(0,0,0,0.15)' }));
  el.push(rect(x0 + lengthM, cy - goalW / 2, 0.5, goalW, { stroke: color, strokeWidth: lw, fill: 'rgba(0,0,0,0.15)' }));

  return el;
};

// ---------------------------------------------------------------------------
// Korfbal — veld met middenlijn en korf-stippen op 1/3 en 2/3
// ---------------------------------------------------------------------------

const buildKorfballGeometry = (x0, y0, lengthM, widthM, color) => {
  const el = [];
  const cx = x0 + lengthM / 2;
  const cy = y0 + widthM / 2;
  const lw = LINE_WIDTH;
  const s = lengthM / 40; // schaal t.o.v. officieel 40×20m

  // Veldgrens
  el.push(rect(x0, y0, lengthM, widthM, { stroke: color, strokeWidth: lw }));

  // Middenlijn
  el.push(line(cx, y0, cx, y0 + widthM, { stroke: color, strokeWidth: lw }));

  // Korfbal veldindeling (KNKV):
  // - Korf staat op 1/5 van de veldlengte van de achterlijn
  // - Zone-lijn loopt op dezelfde hoogte als de korf (over de volle breedte)
  // - Strafworpstip op 2.5m van de korf, richting middenlijn
  const korfOffset = lengthM / 5;
  const penaltyOffset = 2.5 * s;

  // Zone-lijnen (op korf-hoogte, volle breedte)
  el.push(line(x0 + korfOffset, y0, x0 + korfOffset, y0 + widthM, { stroke: color, strokeWidth: lw }));
  el.push(line(x0 + lengthM - korfOffset, y0, x0 + lengthM - korfOffset, y0 + widthM, { stroke: color, strokeWidth: lw }));

  // Korf-posities (stippen op de zone-lijn, midden van het veld)
  el.push(circle(x0 + korfOffset, cy, 0.2, { fill: color, stroke: color, strokeWidth: lw }));
  el.push(circle(x0 + lengthM - korfOffset, cy, 0.2, { fill: color, stroke: color, strokeWidth: lw }));

  // Strafworpstippen (2.5m van de korf, richting middenlijn)
  el.push(circle(x0 + korfOffset + penaltyOffset, cy, 0.15, { fill: color, stroke: color, strokeWidth: lw }));
  el.push(circle(x0 + lengthM - korfOffset - penaltyOffset, cy, 0.15, { fill: color, stroke: color, strokeWidth: lw }));

  return el;
};

// ---------------------------------------------------------------------------
// Zaalhockey — veld met middenlijn, centercirkel en schietcirkels
// ---------------------------------------------------------------------------

const buildZaalhockeyGeometry = (x0, y0, lengthM, widthM, color) => {
  const el = [];
  const cx = x0 + lengthM / 2;
  const cy = y0 + widthM / 2;
  const lw = LINE_WIDTH;

  el.push(rect(x0, y0, lengthM, widthM, { stroke: color, strokeWidth: lw }));
  el.push(line(cx, y0, cx, y0 + widthM, { stroke: color, strokeWidth: lw }));

  // Schietcirkel: D-vorm volgens FIH (kwartcirkels + recht stuk)
  // Straal begrensd zodat de D-lijn binnen het veld blijft:
  // circleR + goalHalf moet <= widthM/2 zijn
  const goalW = Math.min(3, widthM * 0.25);
  const goalHalf = goalW / 2;
  const maxCircleR = Math.max(0, widthM / 2 - goalHalf - 0.1); // 0.1m marge
  const circleR = Math.min(9, lengthM / 3, maxCircleR);

  // Linker schietcirkel
  el.push(path(
    `M ${r(x0)} ${r(cy - goalHalf - circleR)} ` +
    `A ${r(circleR)} ${r(circleR)} 0 0 1 ${r(x0 + circleR)} ${r(cy - goalHalf)} ` +
    `L ${r(x0 + circleR)} ${r(cy + goalHalf)} ` +
    `A ${r(circleR)} ${r(circleR)} 0 0 1 ${r(x0)} ${r(cy + goalHalf + circleR)}`,
    { stroke: color, strokeWidth: lw }
  ));

  // Rechter schietcirkel (gespiegeld)
  el.push(path(
    `M ${r(x0 + lengthM)} ${r(cy - goalHalf - circleR)} ` +
    `A ${r(circleR)} ${r(circleR)} 0 0 0 ${r(x0 + lengthM - circleR)} ${r(cy - goalHalf)} ` +
    `L ${r(x0 + lengthM - circleR)} ${r(cy + goalHalf)} ` +
    `A ${r(circleR)} ${r(circleR)} 0 0 0 ${r(x0 + lengthM)} ${r(cy + goalHalf + circleR)}`,
    { stroke: color, strokeWidth: lw }
  ));

  // Doelen
  el.push(rect(x0 - 0.5, cy - goalHalf, 0.5, goalW, { stroke: color, strokeWidth: lw, fill: 'rgba(0,0,0,0.15)' }));
  el.push(rect(x0 + lengthM, cy - goalHalf, 0.5, goalW, { stroke: color, strokeWidth: lw, fill: 'rgba(0,0,0,0.15)' }));

  return el;
};

// ---------------------------------------------------------------------------
// Tennis — mini tennisbaan voor gymzaal
// ---------------------------------------------------------------------------

const buildTennisGeometry = (x0, y0, lengthM, widthM, color) => {
  const el = [];
  const cx = x0 + lengthM / 2;
  const cy = y0 + widthM / 2;
  const lw = LINE_WIDTH;

  // Veldgrens (dubbel)
  el.push(rect(x0, y0, lengthM, widthM, { stroke: color, strokeWidth: lw }));

  // Singles zijlijnen
  const singlesInset = widthM * 0.15;
  el.push(line(x0, y0 + singlesInset, x0 + lengthM, y0 + singlesInset, { stroke: color, strokeWidth: lw * 0.7 }));
  el.push(line(x0, y0 + widthM - singlesInset, x0 + lengthM, y0 + widthM - singlesInset, { stroke: color, strokeWidth: lw * 0.7 }));

  // Netlijn (midden)
  el.push(line(cx, y0, cx, y0 + widthM, { stroke: color, strokeWidth: lw }));

  // Service Lines (halverwege net en baseline)
  const serviceOffset = lengthM / 4;
  el.push(line(cx - serviceOffset, y0 + singlesInset, cx - serviceOffset, y0 + widthM - singlesInset, { stroke: color, strokeWidth: lw }));
  el.push(line(cx + serviceOffset, y0 + singlesInset, cx + serviceOffset, y0 + widthM - singlesInset, { stroke: color, strokeWidth: lw }));

  // Midden service lijn
  el.push(line(cx - serviceOffset, cy, cx + serviceOffset, cy, { stroke: color, strokeWidth: lw }));

  return el;
};

// ---------------------------------------------------------------------------
// Court variant definities
// Elke variant: officiele afmetingen, runoff, orientaties, geometrie-builder
// zOrder: NISAV laagvolgorde — grootste veld onderop (1), kleinste bovenop (hoogst)
// ---------------------------------------------------------------------------

export const COURT_VARIANTS = [
  // --- Basketbal ---
  {
    id: 'basketball_school',
    sport: 'basketbal',
    label: 'Basketbal',
    lengthM: 21,           // schoolvariant (FIBA 28m × 0.75)
    widthM: 11.25,         // (FIBA 15m × 0.75)
    runoffMin: { side: 0.5, end: 0.5 },
    orientations: ['lengthwise'],
    color: NISAV_COLORS.basketball,
    zOrder: 3,
    defaultOn: true,
    buildGeometry: buildBasketballGeometry,
    source: 'FIBA 28×15m geschaald ×0.75 voor gymzaal (schoolvariant)',
  },
  {
    id: 'basketball_full',
    sport: 'basketbal',
    label: 'Basketbal (volledig 28×15m)',
    lengthM: 28,
    widthM: 15,
    runoffMin: { side: 0, end: 0 },
    runoffOfficial: { side: 2, end: 2 },
    orientations: ['lengthwise'],
    color: NISAV_COLORS.basketball,
    zOrder: 3,
    defaultOn: false,
    buildGeometry: buildBasketballGeometry,
    source: 'FIBA officieel 28×15m — past alleen in sporthal',
  },

  // --- Volleybal ---
  {
    id: 'volleyball',
    sport: 'volleybal',
    label: 'Volleybal',
    lengthM: 18,
    widthM: 9,
    runoffMin: { side: 2, end: 2 },
    runoffOfficial: { side: 3, end: 3 },
    orientations: ['lengthwise', 'crosswise'],
    color: NISAV_COLORS.volleyball,
    zOrder: 4,
    defaultOn: true,
    buildGeometry: buildVolleyballGeometry,
    source: 'FIVB 18×9m, vrije zone ≥3m (min 2m gymzaal)',
  },
  {
    id: 'volleyball_2',
    sport: 'volleybal',
    label: 'Volleybal (2 velden)',
    lengthM: 18,
    widthM: 9,
    copies: 2,
    sharedGapM: 1,
    runoffMin: { side: 1, end: 2 },
    orientations: ['crosswise'],
    color: NISAV_COLORS.volleyball,
    zOrder: 4,
    defaultOn: false,
    buildGeometry: buildVolleyballGeometry,
    source: 'FIVB 18×9m, 2 velden naast elkaar',
  },

  // --- Badminton ---
  {
    id: 'badminton',
    sport: 'badminton',
    label: 'Badminton',
    lengthM: 13.40,
    widthM: 6.10,
    runoffMin: { side: 0.3, end: 0.3 },
    runoffOfficial: { side: 1.5, end: 2 },
    orientations: ['lengthwise', 'crosswise'],
    color: NISAV_COLORS.badminton,
    zOrder: 5,
    defaultOn: true,
    buildGeometry: buildBadmintonGeometry,
    source: 'BWF dubbel 13.40×6.10m',
  },
  {
    id: 'badminton_2',
    sport: 'badminton',
    label: 'Badminton (2 velden)',
    lengthM: 13.40,
    widthM: 6.10,
    copies: 2,
    sharedGapM: 0.3,
    runoffMin: { side: 0.3, end: 0.3 },
    orientations: ['lengthwise'],
    color: NISAV_COLORS.badminton,
    zOrder: 5,
    defaultOn: false,
    buildGeometry: buildBadmintonGeometry,
    source: 'BWF dubbel 13.40×6.10m, 2 velden naast elkaar',
  },
  {
    id: 'badminton_3',
    sport: 'badminton',
    label: 'Badminton (3 velden dwars)',
    lengthM: 13.40,
    widthM: 6.10,
    copies: 3,
    // Extra vrije ruimte tussen de drie dwarse velden (past in 24 × 14 m).
    sharedGapM: 1,
    runoffMin: { side: 0.3, end: 0.3 },
    orientations: ['crosswise'],
    color: NISAV_COLORS.badminton,
    zOrder: 5,
    defaultOn: false,
    buildGeometry: buildBadmintonGeometry,
    source: 'BWF dubbel 13.40×6.10m, 3 velden dwars over de zaal met 1 m tussenruimte',
  },

  // --- Handbal (combiveld = zwart) ---
  {
    id: 'handball_small',
    sport: 'handbal',
    label: 'Handbal',
    lengthM: 22,
    widthM: 13,
    runoffMin: { side: 0.25, end: 0.25 },
    orientations: ['lengthwise'],
    color: NISAV_COLORS.combiveld,
    zOrder: 2,
    defaultOn: false,
    buildGeometry: buildHandballGeometry,
    source: 'IHF 40×20m geschaald voor gymzaal',
  },
  {
    id: 'handball_full',
    sport: 'handbal',
    label: 'Handbal (volledig 40×20m)',
    lengthM: 40,
    widthM: 20,
    runoffMin: { side: 0, end: 0 },
    orientations: ['lengthwise'],
    color: NISAV_COLORS.combiveld,
    zOrder: 2,
    defaultOn: false,
    buildGeometry: buildHandballGeometry,
    source: 'IHF officieel 40×20m — past alleen in sporthal',
  },

  // --- Zaalvoetbal (combiveld = zwart) ---
  {
    id: 'zaalvoetbal',
    sport: 'zaalvoetbal',
    label: 'Zaalvoetbal',
    lengthM: 22,
    widthM: 13,
    runoffMin: { side: 0.2, end: 0.2 },
    orientations: ['lengthwise'],
    color: NISAV_COLORS.combiveld,
    zOrder: 1,
    defaultOn: false,
    buildGeometry: buildZaalvoetbalGeometry,
    source: 'KNVB zaalvoetbal geschaald voor gymzaal',
  },

  // --- Korfbal (combiveld = zwart) ---
  {
    id: 'korfbal',
    sport: 'korfbal',
    label: 'Korfbal',
    lengthM: 22,
    widthM: 13,
    runoffMin: { side: 0.25, end: 0.25 },
    orientations: ['lengthwise'],
    color: NISAV_COLORS.combiveld,
    zOrder: 1,
    defaultOn: false,
    buildGeometry: buildKorfballGeometry,
    source: 'KNKV zaalkorfbal geschaald voor gymzaal',
  },

  // --- Zaalhockey (combiveld = zwart) ---
  {
    id: 'zaalhockey',
    sport: 'zaalhockey',
    label: 'Zaalhockey',
    lengthM: 22,
    widthM: 13,
    runoffMin: { side: 0.25, end: 0.25 },
    orientations: ['lengthwise'],
    color: NISAV_COLORS.combiveld,
    zOrder: 1,
    defaultOn: false,
    buildGeometry: buildZaalhockeyGeometry,
    source: 'KNHB zaalhockey geschaald voor gymzaal',
  },

  // --- Tennis ---
  {
    id: 'tennis',
    sport: 'tennis',
    label: 'Tennis (mini)',
    lengthM: 12,
    widthM: 5,
    runoffMin: { side: 0.5, end: 0.5 },
    orientations: ['lengthwise', 'crosswise'],
    color: NISAV_COLORS.tennis,
    zOrder: 5,
    defaultOn: false,
    buildGeometry: buildTennisGeometry,
    source: 'Mini-tennis voor gymzaal (officieel 23.77×10.97m past niet)',
  },
];

export const courtVariantLookup = Object.fromEntries(
  COURT_VARIANTS.map((v) => [v.id, v])
);

// ---------------------------------------------------------------------------
// Fit-validatie (geport van HAN GymWiki courtFit.ts)
// ---------------------------------------------------------------------------

const EPS = 1e-9;

/**
 * Eenshared gap-model voor fit-validatie en positionering. De lengte-as
 * gebruikt de required end-runoff tussen twee velden; de breedte-as gebruikt
 * sharedGapM wanneer die expliciet is opgegeven. Bij crosswise worden de
 * assen omgewisseld.
 */
export const getCourtGaps = (variant, orientation = 'lengthwise') => {
  const alongGap = 2 * variant.runoffMin.end;
  const acrossGap = variant.sharedGapM ?? 2 * variant.runoffMin.side;
  return orientation === 'lengthwise'
    ? { x: alongGap, y: acrossGap }
    : { x: acrossGap, y: alongGap };
};

/**
 * Aantal velden dat past in een zaal-dimensie.
 * hallDim: beschikbare zaalmaat, fieldDim: veldmaat,
 * runoff: vrije ruimte aan beide uiteinden, gap: ruimte tussen velden
 */
const countFit = (hallDim, fieldDim, runoff, gap) => {
  const free = hallDim - 2 * runoff + gap + EPS;
  return Math.max(0, Math.floor(free / (fieldDim + gap)));
};

/**
 * Benodigde zaalmaat voor N velden naast elkaar.
 */
export const neededHall = (variant, copies = null, orientation = 'lengthwise') => {
  const n = copies ?? variant.copies ?? 1;
  const gaps = getCourtGaps(variant, orientation);
  const acrossGap = orientation === 'lengthwise' ? gaps.y : gaps.x;
  const across = n * variant.widthM + (n - 1) * acrossGap + 2 * variant.runoffMin.side;
  const along = variant.lengthM + 2 * variant.runoffMin.end;
  return orientation === 'lengthwise'
    ? { widthM: along, heightM: across }
    : { widthM: across, heightM: along };
};

/**
 * Hoeveel velden van deze variant passen in de zaal (beste orientatie).
 * Retourneert { fits, copies, orientation, cols, rows }.
 */
export const computeMaxCopies = (variant, hall) => {
  const requestedCopies = variant.copies || 1;
  let best = { fits: false, copies: 0, orientation: null, cols: 0, rows: 0 };

  for (const orientation of variant.orientations) {
    // lengthwise: veldlengte langs zaal.width, veldbreedte langs zaal.height
    const [alongDim, acrossDim] = orientation === 'lengthwise'
      ? [hall.width, hall.height]
      : [hall.height, hall.width];
    const gaps = getCourtGaps(variant, orientation);
    const alongGap = orientation === 'lengthwise' ? gaps.x : gaps.y;
    const acrossGap = orientation === 'lengthwise' ? gaps.y : gaps.x;

    const cols = countFit(alongDim, variant.lengthM, variant.runoffMin.end, alongGap);
    const rows = countFit(acrossDim, variant.widthM, variant.runoffMin.side, acrossGap);
    const totalCopies = cols * rows;

    if (totalCopies > best.copies) {
      best = { fits: totalCopies > 0, copies: totalCopies, orientation, cols, rows };
    }
  }

  // Voldoe aan het gevraagde aantal kopieen?
  best.fits = best.copies >= requestedCopies;
  return best;
};

/**
 * Past deze variant (met het gevraagde aantal velden) in de zaal?
 */
export const fitsInHall = (variant, hall) => {
  return computeMaxCopies(variant, hall).fits;
};

/**
 * Nederlandse reden waarom een variant niet past, of null als hij wel past.
 */
export const misfitReason = (variant, hall) => {
  if (fitsInHall(variant, hall)) return null;
  const copies = variant.copies || 1;
  const orientation = variant.orientations[0] || 'lengthwise';
  const need = neededHall(variant, copies, orientation);
  const fmt = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
  return `Past niet in ${fmt(hall.width)}×${fmt(hall.height)} m: minimaal ${fmt(need.widthM)}×${fmt(need.heightM)} m nodig`;
};

/**
 * Hint: welke sporten passen in deze zaal?
 */
export const hallHint = (hall, variants = COURT_VARIANTS) => {
  const bySport = new Map();
  for (const variant of variants) {
    const fit = computeMaxCopies(variant, hall);
    if (fit.copies > 0) {
      const prev = bySport.get(variant.sport);
      if (!prev || fit.copies > prev.copies) {
        bySport.set(variant.sport, { sport: variant.sport, copies: fit.copies });
      }
    }
  }
  if (bySport.size === 0) return 'In deze zaal past geen van de bekende sportvelden.';
  return `Deze zaal past: ${[...bySport.values()]
    .map((e) => `${e.copies} ${e.sport}veld${e.copies === 1 ? '' : 'en'}`)
    .join(', ')}.`;
};

// ---------------------------------------------------------------------------
// Positionering: waar worden de velden in de zaal geplaatst?
// ---------------------------------------------------------------------------

/**
 * Bereken de posities van alle velden voor een variant in de zaal.
 * Retourneert een array van { x0, y0, lengthM, widthM } in zaal-coordinaten.
 */
export const computeCourtPlacements = (variant, hall) => {
  const fit = computeMaxCopies(variant, hall);
  if (!fit.fits || fit.copies === 0) return [];

  const requestedCopies = variant.copies || 1;
  const copies = Math.min(fit.copies, requestedCopies);
  const gaps = getCourtGaps(variant, fit.orientation);
  const gapX = gaps.x;
  const gapY = gaps.y;

  // computeMaxCopies retourneert:
  //   cols = aantal velden langs de LENGTE-as
  //   rows = aantal velden langs de BREEDTE-as
  // Bij lengthwise: lengte=X, breedte=Y  → cols=X, rows=Y
  // Bij crosswise:  breedte=X, lengte=Y  → rows=X, cols=Y
  const fitCols = Math.max(1, fit.cols || copies);
  const fitRows = Math.max(1, fit.rows || Math.ceil(copies / fitCols));

  let colsX, rowsY; // aantal velden langs X-as en Y-as
  if (fit.orientation === 'lengthwise') {
    colsX = Math.min(fitCols, copies);
    rowsY = Math.min(fitRows, Math.ceil(copies / colsX));
  } else {
    colsX = Math.min(fitRows, copies);
    rowsY = Math.min(fitCols, Math.ceil(copies / colsX));
  }

  // Veld-afmetingen per as afhankelijk van orientatie
  const sizeX = fit.orientation === 'lengthwise' ? variant.lengthM : variant.widthM;
  const sizeY = fit.orientation === 'lengthwise' ? variant.widthM : variant.lengthM;

  // Totale grid-afmetingen
  const gridX = colsX * sizeX + (colsX - 1) * gapX;
  const gridY = rowsY * sizeY + (rowsY - 1) * gapY;

  // Centreer het grid in de zaal
  const startX = (hall.width - gridX) / 2;
  const startY = (hall.height - gridY) / 2;

  const placements = [];
  let placed = 0;
  for (let row = 0; row < rowsY && placed < copies; row++) {
    for (let col = 0; col < colsX && placed < copies; col++) {
      placements.push({
        x0: startX + col * (sizeX + gapX),
        y0: startY + row * (sizeY + gapY),
        lengthM: variant.lengthM,
        widthM: variant.widthM,
        rotated: fit.orientation === 'crosswise',
      });
      placed++;
    }
  }

  return placements;
};

/**
 * Bouw de lijn-elementen voor een variant in de zaal.
 * Handelt rotatie af voor crosswise orientatie via x/y-swap transformatie.
 */
export const buildVariantLines = (variant, hall) => {
  const placements = computeCourtPlacements(variant, hall);
  const allElements = [];

  for (const p of placements) {
    if (p.rotated) {
      // Crosswise: bouw geometrie op origin (0,0), transformeer dan.
      // Transformatie: court-local (x,y) -> hall (p.x0 + y, p.y0 + x)
      // Dit roteert het veld 90° zodat de lengte langs de Y-as loopt.
      const localElements = variant.buildGeometry(0, 0, p.lengthM, p.widthM, variant.color);
      for (const el of localElements) {
        // Niet langer stilzwijgend overslaan: alle huidige SVG-elementtypes
        // wordengetransformeerd, en onbekende types geven een expliciete error.
        allElements.push(transformCrosswise(el, p.x0, p.y0, p.widthM));
      }
    } else {
      allElements.push(...variant.buildGeometry(p.x0, p.y0, p.lengthM, p.widthM, variant.color));
    }
  }

  return allElements;
};

/**
 * Transformeer een element van court-local naar crosswise hall-coordinaten.
 * De lokale lengte-as wordt de hall-Y-as en de lokale breedte-as de hall-X-as
 * met een echte 90°-rotatie. Paths en ellipsen krijgen dezelfde affiene matrix,
 * zodat ook bogen en ellipsen behouden blijven.
 */
export const transformCrosswise = (el, offsetX, offsetY, courtWidthM) => {
  const width = Number.isFinite(courtWidthM) && courtWidthM > 0 ? courtWidthM : 0;
  const translatedX = offsetX + width;
  switch (el.type) {
    case 'rect':
      return {
        ...el,
        // Rotate 90° clockwise around the local court origin, then translate.
        x: r(translatedX - el.y - el.height),
        y: r(offsetY + el.x),
        width: r(el.height),
        height: r(el.width),
      };
    case 'line':
      return {
        ...el,
        x1: r(translatedX - el.y1),
        y1: r(offsetY + el.x1),
        x2: r(translatedX - el.y2),
        y2: r(offsetY + el.x2),
      };
    case 'circle':
      return {
        ...el,
        cx: r(translatedX - el.cy),
        cy: r(offsetY + el.cx),
      };
    case 'path':
    case 'ellipse':
      return {
        ...el,
        // x' = -y + translatedX, y' = x + offsetY: a true 90° rotation.
        transform: `matrix(0 1 -1 0 ${r(translatedX)} ${r(offsetY)})`,
      };
    default:
      throw new Error(`transformCrosswise: unsupported element type "${el.type}"`);
  }
};
