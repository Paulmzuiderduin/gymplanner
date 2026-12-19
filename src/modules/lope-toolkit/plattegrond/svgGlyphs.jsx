import React from 'react';

/**
 * SVG glyph system for plattegrond materials — moderne lijniconen style.
 *
 * Design principles (Lucide-inspired):
 * - Stroke-based, not fill-based
 * - Consistent stroke width with round caps/joins
 * - Clean geometric shapes, minimal detail
 * - Single accent color per item
 * - Recognizable at small sizes
 *
 * Two rendering modes:
 * - 'footprint': outline showing the real-world footprint (banken, kasten, matten)
 * - 'symbol': clean line icon at fixed visual size (pionnen, ballen, shuttles)
 *
 * All glyphs use a canonical 100x100 viewBox.
 */

const STROKE_WIDTH = 5;
const STROKE_PROPS = {
  strokeWidth: STROKE_WIDTH,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  fill: 'none',
};

// ---------------------------------------------------------------------------
// Footprint glyphs — clean outlines showing real-world dimensions
// ---------------------------------------------------------------------------

const FootprintGlyphs = {
  bench: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Bench top */}
      <rect x="4" y="30" width="92" height="20" rx="3" />
      {/* Legs */}
      <line x1="14" y1="50" x2="14" y2="92" />
      <line x1="86" y1="50" x2="86" y2="92" />
      <line x1="38" y1="50" x2="38" y2="92" />
      <line x1="62" y1="50" x2="62" y2="92" />
      {/* Cross bar */}
      <line x1="14" y1="72" x2="86" y2="72" />
    </g>
  ),
  mat: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <rect x="4" y="4" width="92" height="92" rx="8" />
      {/* Corner marks for orientation */}
      <path d="M20 20 L30 20 M20 20 L20 30" />
      <path d="M80 80 L70 80 M80 80 L80 70" />
    </g>
  ),
  box: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Vaulting box: front face + top */}
      <rect x="10" y="20" width="80" height="70" rx="3" />
      <line x1="10" y1="40" x2="90" y2="40" />
      <line x1="10" y1="60" x2="90" y2="60" />
      {/* Handle detail */}
      <line x1="35" y1="30" x2="65" y2="30" />
    </g>
  ),
  vault: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Vaulting horse body */}
      <path d="M15 45 Q50 20 85 45 L80 65 L20 65 Z" />
      {/* Legs */}
      <line x1="25" y1="65" x2="25" y2="92" />
      <line x1="75" y1="65" x2="75" y2="92" />
      {/* Handles */}
      <line x1="30" y1="40" x2="30" y2="30" />
      <line x1="70" y1="40" x2="70" y2="30" />
    </g>
  ),
  board: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Springboard: angled top surface */}
      <path d="M10 85 L85 15 L95 30 L25 95 Z" />
      {/* Base */}
      <line x1="25" y1="95" x2="15" y2="95" />
      <line x1="85" y1="15" x2="95" y2="15" />
    </g>
  ),
  trampoline: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Jump surface */}
      <rect x="8" y="25" width="84" height="40" rx="10" />
      {/* Inner jumping area */}
      <rect x="20" y="33" width="60" height="24" rx="6" />
      {/* Legs */}
      <line x1="18" y1="65" x2="18" y2="92" />
      <line x1="82" y1="65" x2="82" y2="92" />
      <line x1="38" y1="65" x2="38" y2="88" />
      <line x1="62" y1="65" x2="62" y2="88" />
    </g>
  ),
  rope: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Climbing rope: vertical line with knots */}
      <line x1="50" y1="5" x2="50" y2="95" />
      <circle cx="50" cy="25" r="4" fill={color} />
      <circle cx="50" cy="50" r="4" fill={color} />
      <circle cx="50" cy="75" r="4" fill={color} />
    </g>
  ),
  // Springtouw: touw met twee handvatten, gebogen
  'jump-rope': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      {/* Touw (gebogen U-vorm) */}
      <path d="M25 20 Q25 80 50 85 Q75 80 75 20" strokeWidth={STROKE_WIDTH * 0.8} strokeLinecap="round" />
      {/* Handvat links */}
      <rect x="20" y="10" width="10" height="18" rx="3" strokeWidth={STROKE_WIDTH * 0.8} />
      {/* Handvat rechts */}
      <rect x="70" y="10" width="10" height="18" rx="3" strokeWidth={STROKE_WIDTH * 0.8} />
    </g>
  ),
  // Trektouw: horizontaal touw met middenmarkering
  'tug-rope': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <line x1="5" y1="50" x2="95" y2="50" strokeWidth={STROKE_WIDTH * 0.8} strokeLinecap="round" />
      {/* Middenmarkering (lint) */}
      <rect x="45" y="42" width="10" height="16" rx="2" strokeWidth={STROKE_WIDTH * 0.6} fill={color} fillOpacity="0.3" />
      {/* Knoop links en rechts van markering */}
      <circle cx="38" cy="50" r="3" fill={color} />
      <circle cx="62" cy="50" r="3" fill={color} />
    </g>
  ),
  // Elastische band: lus/vorm van een resistance band
  'elastic-band': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <ellipse cx="50" cy="50" rx="35" ry="20" strokeWidth={STROKE_WIDTH * 0.8} strokeDasharray="6 4" />
      <ellipse cx="50" cy="50" rx="25" ry="12" strokeWidth={STROKE_WIDTH * 0.6} strokeDasharray="6 4" opacity="0.6" />
    </g>
  ),
  rings: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Straps from ceiling */}
      <line x1="30" y1="5" x2="30" y2="30" />
      <line x1="70" y1="5" x2="70" y2="30" />
      {/* Rings */}
      <circle cx="30" cy="55" r="20" />
      <circle cx="70" cy="55" r="20" />
    </g>
  ),
  ladder: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Wall bars */}
      <line x1="25" y1="5" x2="25" y2="95" />
      <line x1="75" y1="5" x2="75" y2="95" />
      <line x1="25" y1="20" x2="75" y2="20" />
      <line x1="25" y1="40" x2="75" y2="40" />
      <line x1="25" y1="60" x2="75" y2="60" />
      <line x1="25" y1="80" x2="75" y2="80" />
    </g>
  ),
  bar: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Horizontal bar */}
      <line x1="5" y1="30" x2="95" y2="30" />
      {/* Uprights */}
      <line x1="20" y1="30" x2="20" y2="92" />
      <line x1="80" y1="30" x2="80" y2="92" />
      {/* Base feet */}
      <line x1="10" y1="92" x2="30" y2="92" />
      <line x1="70" y1="92" x2="90" y2="92" />
    </g>
  ),
  goal: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Goal frame */}
      <path d="M10 90 L10 15 L90 15 L90 90" />
      <line x1="10" y1="90" x2="90" y2="90" />
      {/* Net suggestion: diagonal cross */}
      <line x1="10" y1="15" x2="90" y2="90" strokeWidth={STROKE_WIDTH * 0.5} opacity="0.4" />
      <line x1="90" y1="15" x2="10" y2="90" strokeWidth={STROKE_WIDTH * 0.5} opacity="0.4" />
    </g>
  ),
  net: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Net posts */}
      <line x1="15" y1="10" x2="15" y2="90" />
      <line x1="85" y1="10" x2="85" y2="90" />
      {/* Net top cable */}
      <line x1="15" y1="30" x2="85" y2="30" />
      {/* Net mesh suggestion */}
      <line x1="15" y1="50" x2="85" y2="50" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.4" />
      <line x1="15" y1="70" x2="85" y2="70" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.4" />
      <line x1="40" y1="30" x2="40" y2="90" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.4" />
      <line x1="60" y1="30" x2="60" y2="90" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.4" />
    </g>
  ),
  stick: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Gym stick: diagonal line with curved end */}
      <line x1="15" y1="85" x2="80" y2="20" />
      <path d="M80 20 Q90 15 85 30" />
    </g>
  ),
  // Unihockey / floorball stick: lange schacht met gebogen blad onderaan
  'floorball-stick': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      {/* Schacht */}
      <line x1="30" y1="10" x2="55" y2="70" strokeWidth={STROKE_WIDTH * 1.1} strokeLinecap="round" />
      {/* Grip bovenkant */}
      <line x1="26" y1="14" x2="34" y2="6" strokeWidth={STROKE_WIDTH * 1.4} strokeLinecap="round" />
      {/* Blad (gebogen, onderaan) */}
      <path d="M55 70 Q58 85 75 88 Q85 89 88 82" strokeWidth={STROKE_WIDTH * 1.3} strokeLinecap="round" />
    </g>
  ),
  // Estafettestokje: kort cilindrisch stokje, horizontaal
  'relay-baton': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      {/* Cilinder lichaam */}
      <rect x="15" y="40" width="70" height="20" rx="10" strokeWidth={STROKE_WIDTH} />
      {/* Griplijnen */}
      <line x1="30" y1="40" x2="30" y2="60" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="70" y1="40" x2="70" y2="60" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  // Slagknuppel / honkbalknuppel: dik aan de slagkant, dun aan de handgreep
  bat: (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      {/* Knuppel vorm: dik uiteinde rechts, dun handvat links */}
      <path d="M10 62 Q10 58 18 55 L55 38 Q75 28 88 35 Q95 40 90 50 Q85 58 70 62 L25 72 Q12 74 10 68 Z" strokeWidth={STROKE_WIDTH} strokeLinejoin="round" />
      {/* Grip tape lijnen op handvat */}
      <line x1="18" y1="60" x2="22" y2="66" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="26" y1="56" x2="30" y2="62" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  // Meetstok / stok van 1 meter: rechte liniaal met markeringen
  'measuring-stick': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      {/* Liniaal lichaam */}
      <rect x="10" y="42" width="80" height="16" rx="2" strokeWidth={STROKE_WIDTH} />
      {/* Maataanduidingen */}
      <line x1="30" y1="42" x2="30" y2="50" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="50" y1="42" x2="50" y2="54" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="70" y1="42" x2="70" y2="50" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  tape: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Tape line on floor */}
      <line x1="5" y1="50" x2="95" y2="50" strokeDasharray="12 8" />
    </g>
  ),
  cart: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Ball cart body */}
      <rect x="12" y="20" width="76" height="45" rx="4" />
      {/* Wheels */}
      <circle cx="30" cy="80" r="8" />
      <circle cx="70" cy="80" r="8" />
      {/* Handle */}
      <line x1="88" y1="30" x2="98" y2="30" />
    </g>
  ),
  cabinet: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Storage cabinet */}
      <rect x="15" y="8" width="70" height="84" rx="3" />
      {/* Door split */}
      <line x1="50" y1="8" x2="50" y2="92" />
      {/* Handles */}
      <circle cx="42" cy="50" r="2" fill={color} />
      <circle cx="58" cy="50" r="2" fill={color} />
    </g>
  ),
  rack: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Equipment rack frame */}
      <line x1="20" y1="92" x2="20" y2="15" />
      <line x1="80" y1="92" x2="80" y2="15" />
      <line x1="20" y1="92" x2="80" y2="92" />
      <line x1="20" y1="15" x2="80" y2="15" />
      {/* Hoops on rack */}
      <circle cx="50" cy="35" r="12" />
      <circle cx="50" cy="65" r="12" />
    </g>
  ),
  whiteboard: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Whiteboard on wheels */}
      <rect x="8" y="12" width="84" height="55" rx="3" />
      {/* Legs with wheels */}
      <line x1="25" y1="67" x2="25" y2="88" />
      <line x1="75" y1="67" x2="75" y2="88" />
      <circle cx="25" cy="92" r="4" />
      <circle cx="75" cy="92" r="4" />
    </g>
  ),
  tray: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Magnesium tray */}
      <path d="M10 35 L90 35 L80 75 L20 75 Z" />
      <ellipse cx="50" cy="35" rx="40" ry="8" />
    </g>
  ),
  scoreboard: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Scoreboard on stand */}
      <rect x="10" y="10" width="80" height="50" rx="3" />
      {/* Display segments */}
      <line x1="50" y1="10" x2="50" y2="60" />
      <line x1="10" y1="35" x2="90" y2="35" />
      {/* Stand */}
      <line x1="50" y1="60" x2="50" y2="92" />
      <line x1="30" y1="92" x2="70" y2="92" />
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Symbol glyphs — clean line icons at fixed visual size
// ---------------------------------------------------------------------------

const SymbolGlyphs = {
  ball: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="36" />
      <path d="M20 35 Q50 45 80 35" strokeWidth={STROKE_WIDTH * 0.6} />
      <path d="M25 70 Q50 60 75 70" strokeWidth={STROKE_WIDTH * 0.6} />
    </g>
  ),
  basketball: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="36" />
      <line x1="14" y1="50" x2="86" y2="50" strokeWidth={STROKE_WIDTH * 0.6} />
      <line x1="50" y1="14" x2="50" y2="86" strokeWidth={STROKE_WIDTH * 0.6} />
      <path d="M28 22 Q38 50 28 78" strokeWidth={STROKE_WIDTH * 0.6} />
      <path d="M72 22 Q62 50 72 78" strokeWidth={STROKE_WIDTH * 0.6} />
    </g>
  ),
  soccerball: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="36" />
      {/* Pentagon center */}
      <polygon points="50,38 60,45 56,58 44,58 40,45" strokeWidth={STROKE_WIDTH * 0.6} />
      {/* Lines to edge */}
      <line x1="50" y1="38" x2="50" y2="18" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="60" y1="45" x2="78" y2="38" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="56" y1="58" x2="68" y2="76" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="44" y1="58" x2="32" y2="76" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="40" y1="45" x2="22" y2="38" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  volleyball: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="36" />
      <path d="M32 18 Q45 50 35 82" strokeWidth={STROKE_WIDTH * 0.6} />
      <path d="M68 22 Q50 45 65 78" strokeWidth={STROKE_WIDTH * 0.6} />
      <path d="M18 50 Q50 42 82 55" strokeWidth={STROKE_WIDTH * 0.6} />
    </g>
  ),
  handball: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="36" />
      <path d="M28 32 Q50 38 72 32" strokeWidth={STROKE_WIDTH * 0.6} />
      <path d="M30 68 Q50 60 70 68" strokeWidth={STROKE_WIDTH * 0.6} />
      <path d="M50 18 Q55 50 50 82" strokeWidth={STROKE_WIDTH * 0.6} />
    </g>
  ),
  korfball: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="36" />
      <line x1="22" y1="40" x2="78" y2="40" strokeWidth={STROKE_WIDTH * 0.6} />
      <path d="M28 65 Q50 55 72 65" strokeWidth={STROKE_WIDTH * 0.6} />
    </g>
  ),
  hockeyball: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="30" />
      {/* Dimple pattern */}
      <circle cx="42" cy="42" r="3" fill={color} stroke="none" />
      <circle cx="58" cy="42" r="3" fill={color} stroke="none" />
      <circle cx="50" cy="58" r="3" fill={color} stroke="none" />
    </g>
  ),
  tennisball: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="36" />
      <path d="M28 18 Q18 50 28 82" strokeWidth={STROKE_WIDTH * 0.8} />
      <path d="M72 18 Q82 50 72 82" strokeWidth={STROKE_WIDTH * 0.8} />
    </g>
  ),
  medicineball: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="36" />
      {/* Textured grip lines */}
      <line x1="30" y1="35" x2="70" y2="35" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="25" y1="50" x2="75" y2="50" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="30" y1="65" x2="70" y2="65" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  'oval-ball': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <ellipse cx="50" cy="50" rx="38" ry="24" transform="rotate(-20 50 50)" />
      <line x1="30" y1="42" x2="70" y2="58" strokeWidth={STROKE_WIDTH * 0.5} transform="rotate(-20 50 50)" />
    </g>
  ),
  ring: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="34" strokeWidth={STROKE_WIDTH * 1.5} />
      <circle cx="50" cy="50" r="18" strokeWidth={STROKE_WIDTH * 0.6} />
    </g>
  ),
  disc: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <ellipse cx="50" cy="50" rx="38" ry="16" />
      <ellipse cx="50" cy="46" rx="30" ry="10" strokeWidth={STROKE_WIDTH * 0.5} opacity="0.5" />
    </g>
  ),
  cone: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Pylon: triangle with base */}
      <path d="M50 12 L78 82 L22 82 Z" />
      <line x1="15" y1="90" x2="85" y2="90" />
      {/* Stripe */}
      <line x1="36" y1="52" x2="64" y2="52" strokeWidth={STROKE_WIDTH * 0.6} />
    </g>
  ),
  marker: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Marker disc with handle */}
      <circle cx="50" cy="65" r="22" />
      <rect x="42" y="18" width="16" height="28" rx="3" />
    </g>
  ),
  bag: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Bean bag */}
      <path d="M28 30 Q50 20 72 30 L68 80 Q50 88 32 80 Z" />
      <path d="M35 30 Q50 25 65 30" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  blocks: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <rect x="15" y="52" width="28" height="28" rx="3" />
      <rect x="57" y="20" width="28" height="28" rx="3" />
    </g>
  ),
  juggle: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="30" cy="65" r="14" />
      <circle cx="70" cy="65" r="14" />
      <circle cx="50" cy="30" r="14" />
    </g>
  ),
  bib: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Training bib/vest */}
      <path d="M32 15 L42 15 L42 25 L58 25 L58 15 L68 15 L65 85 L35 85 Z" />
      <path d="M42 25 Q50 32 58 25" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  base: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Base/home plate: pentagon */}
      <polygon points="50,15 80,40 68,85 32,85 20,40" />
    </g>
  ),
  shuttle: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Shuttlecock: cork + feather skirt */}
      <circle cx="50" cy="75" r="10" />
      <path d="M50 65 L50 20" />
      <path d="M38 30 L50 50 L62 30" />
      <path d="M32 20 L50 45 L68 20" strokeWidth={STROKE_WIDTH * 0.6} />
    </g>
  ),
  timer: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Stopwatch */}
      <circle cx="50" cy="58" r="28" />
      <line x1="50" y1="30" x2="50" y2="18" />
      <line x1="40" y1="18" x2="60" y2="18" />
      <line x1="50" y1="58" x2="62" y2="46" />
      <circle cx="50" cy="58" r="2" fill={color} />
    </g>
  ),
  pump: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Ball pump */}
      <rect x="38" y="30" width="24" height="45" rx="4" />
      <line x1="50" y1="30" x2="50" y2="12" />
      <line x1="42" y1="12" x2="58" y2="12" />
      <line x1="62" y1="40" x2="82" y2="40" />
      <rect x="42" y="78" width="16" height="8" rx="2" />
    </g>
  ),
  whistle: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Whistle */}
      <path d="M22 58 Q22 42 38 42 L58 42 L58 68 L38 68 Q22 68 22 58 Z" />
      <circle cx="72" cy="50" r="10" />
      <line x1="58" y1="50" x2="62" y2="50" />
    </g>
  ),
  racket: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Racket head */}
      <ellipse cx="58" cy="32" rx="22" ry="26" />
      {/* Strings */}
      <line x1="46" y1="18" x2="46" y2="46" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.5" />
      <line x1="58" y1="10" x2="58" y2="54" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.5" />
      <line x1="70" y1="18" x2="70" y2="46" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.5" />
      <line x1="40" y1="32" x2="76" y2="32" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.5" />
      {/* Handle */}
      <line x1="44" y1="52" x2="22" y2="88" strokeWidth={STROKE_WIDTH * 1.2} />
    </g>
  ),
  paddle: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Table tennis bat */}
      <circle cx="55" cy="32" r="20" />
      <line x1="42" y1="48" x2="22" y2="85" strokeWidth={STROKE_WIDTH * 1.2} />
    </g>
  ),

  // --- Gesplitste bal-glyphs (was: allemaal 'ball') ---
  'table-tennis-ball': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="30" />
      {/* Naadlijn */}
      <path d="M25 35 Q50 50 75 35" strokeWidth={STROKE_WIDTH * 0.5} />
      <path d="M25 65 Q50 50 75 65" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  softball: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="34" />
      {/* Kruisstiksels (softbal) */}
      <path d="M30 30 L40 40 M40 30 L30 40" strokeWidth={STROKE_WIDTH * 0.5} />
      <path d="M60 30 L70 40 M70 30 L60 40" strokeWidth={STROKE_WIDTH * 0.5} />
      <path d="M30 60 L40 70 M40 60 L30 70" strokeWidth={STROKE_WIDTH * 0.5} />
      <path d="M60 60 L70 70 M70 60 L60 70" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  'foam-ball': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="34" />
      {/* Spons-achtige stippen */}
      <circle cx="38" cy="38" r="2" fill={color} stroke="none" />
      <circle cx="58" cy="34" r="2" fill={color} stroke="none" />
      <circle cx="66" cy="52" r="2" fill={color} stroke="none" />
      <circle cx="42" cy="62" r="2" fill={color} stroke="none" />
      <circle cx="56" cy="66" r="2" fill={color} stroke="none" />
      <circle cx="34" cy="52" r="2" fill={color} stroke="none" />
    </g>
  ),
  'play-ball': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="34" />
      {/* Ster-patroon */}
      <path d="M50 30 L54 44 L68 44 L57 53 L61 67 L50 58 L39 67 L43 53 L32 44 L46 44 Z" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  'shot-put': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Zware kogel: gevulde cirkel met platte onderkant */}
      <circle cx="50" cy="46" r="30" fill={color} fillOpacity="0.15" />
      <line x1="22" y1="76" x2="78" y2="76" strokeWidth={STROKE_WIDTH * 1.2} />
      {/* Zwaarte-indicatie: doble ring */}
      <circle cx="50" cy="46" r="20" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  'bounce-ball': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="42" r="26" />
      {/* Bewegingslijnen (stuiteren) */}
      <path d="M20 80 Q35 70 50 80 Q65 90 80 80" strokeWidth={STROKE_WIDTH * 0.6} />
      <path d="M28 90 Q40 82 50 88" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.6" />
    </g>
  ),
  'beach-ball': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="34" />
      {/* Gebogen segmenten (strandbal) */}
      <path d="M50 16 Q30 50 50 84" strokeWidth={STROKE_WIDTH * 0.5} />
      <path d="M50 16 Q70 50 50 84" strokeWidth={STROKE_WIDTH * 0.5} />
      <path d="M20 35 Q50 42 80 35" strokeWidth={STROKE_WIDTH * 0.5} />
      <path d="M20 65 Q50 58 80 65" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),

  // --- Gesplitste ring-glyphs (was: allemaal 'ring') ---
  gatenbal: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Ring met gaten */}
      <circle cx="50" cy="50" r="34" strokeWidth={STROKE_WIDTH * 1.5} />
      <circle cx="50" cy="50" r="18" strokeWidth={STROKE_WIDTH * 0.6} />
      {/* Gaten in de ring */}
      <circle cx="50" cy="20" r="3" fill={color} stroke="none" />
      <circle cx="50" cy="80" r="3" fill={color} stroke="none" />
      <circle cx="20" cy="50" r="3" fill={color} stroke="none" />
      <circle cx="80" cy="50" r="3" fill={color} stroke="none" />
      <circle cx="29" cy="29" r="3" fill={color} stroke="none" />
      <circle cx="71" cy="71" r="3" fill={color} stroke="none" />
      <circle cx="71" cy="29" r="3" fill={color} stroke="none" />
      <circle cx="29" cy="71" r="3" fill={color} stroke="none" />
    </g>
  ),
  'hula-hoop': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Grote dunne hoepel */}
      <circle cx="50" cy="50" r="38" strokeWidth={STROKE_WIDTH * 1.2} />
      <circle cx="50" cy="50" r="30" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.4" />
    </g>
  ),
  'throwing-rings': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Drie gestapelde werpringen */}
      <ellipse cx="50" cy="70" rx="28" ry="10" />
      <ellipse cx="50" cy="50" rx="24" ry="8" />
      <ellipse cx="50" cy="32" rx="20" ry="7" />
    </g>
  ),

  // --- Gesplitste racket-glyphs (was: allemaal 'racket') ---
  'badminton-racket': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Langwerpig ovaal blad */}
      <ellipse cx="58" cy="30" rx="18" ry="24" />
      {/* Fijn snarpatroon */}
      <line x1="48" y1="14" x2="48" y2="46" strokeWidth={STROKE_WIDTH * 0.3} opacity="0.5" />
      <line x1="58" y1="8" x2="58" y2="52" strokeWidth={STROKE_WIDTH * 0.3} opacity="0.5" />
      <line x1="68" y1="14" x2="68" y2="46" strokeWidth={STROKE_WIDTH * 0.3} opacity="0.5" />
      <line x1="42" y1="30" x2="74" y2="30" strokeWidth={STROKE_WIDTH * 0.3} opacity="0.5" />
      {/* Lange dunne steel */}
      <line x1="46" y1="50" x2="28" y2="90" strokeWidth={STROKE_WIDTH * 0.8} />
    </g>
  ),
  'tennis-racket': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Groot rond blad */}
      <ellipse cx="56" cy="32" rx="24" ry="28" />
      {/* Grof snarpatroon */}
      <line x1="42" y1="14" x2="42" y2="50" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.5" />
      <line x1="56" y1="6" x2="56" y2="58" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.5" />
      <line x1="70" y1="14" x2="70" y2="50" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.5" />
      <line x1="36" y1="32" x2="76" y2="32" strokeWidth={STROKE_WIDTH * 0.4} opacity="0.5" />
      {/* Stevige steel */}
      <line x1="42" y1="56" x2="22" y2="88" strokeWidth={STROKE_WIDTH * 1.4} />
    </g>
  ),
  'squash-racket': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Traanvormig klein blad */}
      <path d="M58 10 Q78 20 74 40 Q70 56 54 54 Q40 50 42 32 Q44 14 58 10 Z" />
      {/* Minimaal snarpatroon */}
      <line x1="50" y1="18" x2="50" y2="48" strokeWidth={STROKE_WIDTH * 0.3} opacity="0.5" />
      <line x1="62" y1="14" x2="62" y2="50" strokeWidth={STROKE_WIDTH * 0.3} opacity="0.5" />
      <line x1="44" y1="32" x2="70" y2="32" strokeWidth={STROKE_WIDTH * 0.3} opacity="0.5" />
      {/* Korte steel */}
      <line x1="48" y1="54" x2="34" y2="82" strokeWidth={STROKE_WIDTH * 1.0} />
    </g>
  ),

  // --- Gesplitste box-glyphs (was: allemaal 'box') ---
  plinth: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Lage brede plint */}
      <rect x="6" y="55" width="88" height="30" rx="3" />
      <line x1="6" y1="65" x2="94" y2="65" strokeWidth={STROKE_WIDTH * 0.5} />
      {/* Bovenkant (3D-effect) */}
      <path d="M6 55 L16 45 L84 45 L94 55" strokeWidth={STROKE_WIDTH * 0.6} />
    </g>
  ),
  'box-part': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Enkel kastdeel: kubus met 3D-bovenaanzicht */}
      <rect x="20" y="35" width="60" height="50" rx="3" />
      {/* Bovenvlak */}
      <path d="M20 35 L30 22 L80 22 L90 35" strokeWidth={STROKE_WIDTH * 0.6} />
      {/* Zijkant */}
      <line x1="80" y1="35" x2="80" y2="22" strokeWidth={STROKE_WIDTH * 0.6} />
      <line x1="80" y1="85" x2="90" y2="72" strokeWidth={STROKE_WIDTH * 0.6} />
      <line x1="90" y1="35" x2="90" y2="72" strokeWidth={STROKE_WIDTH * 0.6} />
    </g>
  ),
  // --- Doelen en baskets ---
  basket: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Backboard */}
      <rect x="15" y="10" width="70" height="45" rx="3" />
      {/* Ring */}
      <ellipse cx="50" cy="62" rx="18" ry="6" />
      {/* Net */}
      <path d="M32 62 L38 82 M50 68 L50 86 M68 62 L62 82" strokeWidth={STROKE_WIDTH * 0.5} />
      <path d="M36 72 L64 72 M38 80 L62 80" strokeWidth={STROKE_WIDTH * 0.4} />
      {/* Bevestiging aan muur */}
      <line x1="15" y1="32" x2="5" y2="32" strokeWidth={STROKE_WIDTH * 0.8} />
    </g>
  ),
  korf: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Paal */}
      <line x1="50" y1="95" x2="50" y2="40" strokeWidth={STROKE_WIDTH * 1.2} />
      {/* Korf (mand) */}
      <path d="M30 40 L35 15 L65 15 L70 40 Z" />
      <ellipse cx="50" cy="15" rx="15" ry="5" />
      {/* Vlechtwerk detail */}
      <path d="M33 30 L67 30 M35 22 L65 22" strokeWidth={STROKE_WIDTH * 0.4} />
    </g>
  ),
  // --- Leerlingen en personen ---
  leerling: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Hoofd */}
      <circle cx="50" cy="22" r="12" />
      {/* Lichaam */}
      <path d="M50 34 L50 62" />
      {/* Arm links */}
      <path d="M50 42 L30 55" />
      {/* Arm rechts */}
      <path d="M50 42 L70 55" />
      {/* Been links */}
      <path d="M50 62 L35 88" />
      {/* Been rechts */}
      <path d="M50 62 L65 88" />
    </g>
  ),
  'leerling-groep': (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Persoon 1 (links) */}
      <circle cx="28" cy="28" r="9" />
      <path d="M28 37 L28 58" />
      <path d="M28 44 L16 52" />
      <path d="M28 44 L40 52" />
      <path d="M28 58 L20 78" />
      <path d="M28 58 L36 78" />
      {/* Persoon 2 (rechts) */}
      <circle cx="72" cy="28" r="9" />
      <path d="M72 37 L72 58" />
      <path d="M72 44 L60 52" />
      <path d="M72 44 L84 52" />
      <path d="M72 58 L64 78" />
      <path d="M72 58 L80 78" />
      {/* Persoon 3 (midden, voor) */}
      <circle cx="50" cy="52" r="9" />
      <path d="M50 61 L50 80" />
      <path d="M50 67 L40 74" />
      <path d="M50 67 L60 74" />
      <path d="M50 80 L44 95" />
      <path d="M50 80 L56 95" />
    </g>
  ),
  // --- Pijlen en looplijnen ---
  'pijl-rechts': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <line x1="10" y1="50" x2="80" y2="50" strokeWidth={STROKE_WIDTH * 1.2} />
      <polyline points="62,30 86,50 62,70" strokeWidth={STROKE_WIDTH * 1.2} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  'pijl-links': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <line x1="90" y1="50" x2="20" y2="50" strokeWidth={STROKE_WIDTH * 1.2} />
      <polyline points="38,30 14,50 38,70" strokeWidth={STROKE_WIDTH * 1.2} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  'pijl-omhoog': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <line x1="50" y1="90" x2="50" y2="20" strokeWidth={STROKE_WIDTH * 1.2} />
      <polyline points="30,38 50,14 70,38" strokeWidth={STROKE_WIDTH * 1.2} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  'pijl-omlaag': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <line x1="50" y1="10" x2="50" y2="80" strokeWidth={STROKE_WIDTH * 1.2} />
      <polyline points="30,62 50,86 70,62" strokeWidth={STROKE_WIDTH * 1.2} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  'pijl-bocht': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <path d="M15 80 Q15 30 65 30" strokeWidth={STROKE_WIDTH * 1.2} />
      <polyline points="48,14 72,30 48,46" strokeWidth={STROKE_WIDTH * 1.2} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  looplijn: (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <path d="M10 70 Q30 30 50 50 T90 30" strokeWidth={STROKE_WIDTH} strokeDasharray="8 6" strokeLinecap="round" />
      <polyline points="75,18 92,28 78,42" strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  // --- Overig ---
  docent: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      {/* Hoofd met cap */}
      <circle cx="50" cy="22" r="12" />
      <path d="M38 18 Q50 10 62 18" strokeWidth={STROKE_WIDTH * 0.8} />
      {/* Lichaam */}
      <path d="M50 34 L50 62" />
      {/* Arm met fluitje omhoog */}
      <path d="M50 42 L72 30" />
      <circle cx="76" cy="26" r="4" strokeWidth={STROKE_WIDTH * 0.6} />
      {/* Andere arm */}
      <path d="M50 42 L30 55" />
      {/* Benen */}
      <path d="M50 62 L35 88" />
      <path d="M50 62 L65 88" />
    </g>
  ),
  // --- Extra materialen (HAN gymplanner vergelijking) ---
  // Airtrack: opblaasbare turnbaan met segmenten
  airtrack: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <rect x="5" y="30" width="90" height="40" rx="8" />
      <line x1="28" y1="30" x2="28" y2="70" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="50" y1="30" x2="50" y2="70" strokeWidth={STROKE_WIDTH * 0.5} />
      <line x1="72" y1="30" x2="72" y2="70" strokeWidth={STROKE_WIDTH * 0.5} />
    </g>
  ),
  // Brug: gymnastiekbrug (boogvorm)
  brug: (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <path d="M10 80 Q50 20 90 80" strokeWidth={STROKE_WIDTH * 1.2} strokeLinecap="round" />
      <line x1="10" y1="80" x2="10" y2="92" strokeWidth={STROKE_WIDTH} />
      <line x1="90" y1="80" x2="90" y2="92" strokeWidth={STROKE_WIDTH} />
      <line x1="5" y1="92" x2="18" y2="92" strokeWidth={STROKE_WIDTH} strokeLinecap="round" />
      <line x1="82" y1="92" x2="95" y2="92" strokeWidth={STROKE_WIDTH} strokeLinecap="round" />
    </g>
  ),
  // Balansbalk: horizontale balk op twee poten
  balansbalk: (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <rect x="5" y="30" width="90" height="10" rx="2" />
      <line x1="25" y1="40" x2="25" y2="85" strokeWidth={STROKE_WIDTH} />
      <line x1="75" y1="40" x2="75" y2="85" strokeWidth={STROKE_WIDTH} />
      <line x1="15" y1="85" x2="35" y2="85" strokeWidth={STROKE_WIDTH} strokeLinecap="round" />
      <line x1="65" y1="85" x2="85" y2="85" strokeWidth={STROKE_WIDTH} strokeLinecap="round" />
    </g>
  ),
  // Dopje: plat rond markeerdopje (bovenaanzicht)
  dopje: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <circle cx="50" cy="50" r="30" />
      <circle cx="50" cy="50" r="18" strokeWidth={STROKE_WIDTH * 0.6} />
      <circle cx="50" cy="50" r="4" fill={color} />
    </g>
  ),
  // Dumbbell: halter met twee gewichten
  dumbbell: (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <line x1="30" y1="50" x2="70" y2="50" strokeWidth={STROKE_WIDTH * 1.2} strokeLinecap="round" />
      <rect x="12" y="30" width="14" height="40" rx="4" />
      <rect x="74" y="30" width="14" height="40" rx="4" />
    </g>
  ),
  // Kettlebell: kettlebell met handvat
  kettlebell: (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <path d="M35 30 Q35 10 50 10 Q65 10 65 30" strokeWidth={STROKE_WIDTH} strokeLinecap="round" />
      <circle cx="50" cy="60" r="28" />
      <line x1="35" y1="30" x2="35" y2="38" strokeWidth={STROKE_WIDTH * 0.8} />
      <line x1="65" y1="30" x2="65" y2="38" strokeWidth={STROKE_WIDTH * 0.8} />
    </g>
  ),
  // Balansboard: wipplank / balance board
  balansboard: (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <rect x="10" y="35" width="80" height="12" rx="6" />
      <path d="M50 47 L35 80 L65 80 Z" strokeWidth={STROKE_WIDTH} strokeLinejoin="round" />
    </g>
  ),
  // EHBO-kit: EHBO tas met kruis
  ehbo: (color) => (
    <g stroke={color} {...STROKE_PROPS}>
      <rect x="15" y="25" width="70" height="55" rx="6" />
      <path d="M35 25 L35 15 L65 15 L65 25" fill="none" strokeWidth={STROKE_WIDTH * 0.8} />
      {/* Kruis */}
      <line x1="50" y1="38" x2="50" y2="68" strokeWidth={STROKE_WIDTH * 1.2} strokeLinecap="round" />
      <line x1="35" y1="53" x2="65" y2="53" strokeWidth={STROKE_WIDTH * 1.2} strokeLinecap="round" />
    </g>
  ),
  // Ballenrek: rek met ballen
  ballenrek: (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <line x1="15" y1="90" x2="15" y2="20" strokeWidth={STROKE_WIDTH} />
      <line x1="85" y1="90" x2="85" y2="20" strokeWidth={STROKE_WIDTH} />
      <line x1="15" y1="35" x2="85" y2="35" strokeWidth={STROKE_WIDTH * 0.8} />
      <line x1="15" y1="60" x2="85" y2="60" strokeWidth={STROKE_WIDTH * 0.8} />
      <circle cx="35" cy="25" r="8" strokeWidth={STROKE_WIDTH * 0.6} />
      <circle cx="60" cy="25" r="8" strokeWidth={STROKE_WIDTH * 0.6} />
      <circle cx="40" cy="50" r="8" strokeWidth={STROKE_WIDTH * 0.6} />
      <circle cx="65" cy="50" r="8" strokeWidth={STROKE_WIDTH * 0.6} />
    </g>
  ),
  // Korfbalpaal: paal met korf (footprint-weergave)
  korfpaal: (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <line x1="50" y1="95" x2="50" y2="30" strokeWidth={STROKE_WIDTH * 1.2} strokeLinecap="round" />
      <path d="M32 30 L36 10 L64 10 L68 30 Z" strokeWidth={STROKE_WIDTH} />
      <ellipse cx="50" cy="10" rx="14" ry="4" strokeWidth={STROKE_WIDTH * 0.8} />
      <line x1="40" y1="95" x2="60" y2="95" strokeWidth={STROKE_WIDTH} strokeLinecap="round" />
    </g>
  ),
  // Rechte lijn (plaatsbaar als footprint)
  'lijn-recht': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <line x1="5" y1="50" x2="95" y2="50" strokeWidth={STROKE_WIDTH * 1.5} strokeLinecap="round" />
    </g>
  ),
  // Gestippelde lijn
  'lijn-gestippeld': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <line x1="5" y1="50" x2="95" y2="50" strokeWidth={STROKE_WIDTH * 1.5} strokeDasharray="10 8" strokeLinecap="round" />
    </g>
  ),
  // Pijllijn: lijn met pijlpunt
  'lijn-pijl': (color) => (
    <g stroke={color} {...STROKE_PROPS} fill="none">
      <line x1="5" y1="50" x2="80" y2="50" strokeWidth={STROKE_WIDTH * 1.5} strokeLinecap="round" />
      <polyline points="65,35 92,50 65,65" strokeWidth={STROKE_WIDTH * 1.5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Renders an SVG glyph for an inventory item on the plattegrond.
 *
 * @param {object} item - Inventory item with imageKey, color, renderMode
 * @param {object} props - { x, y, width, height, rotation } in SVG units (meters)
 */
export const ItemGlyphSVG = ({ item, x = 0, y = 0, width = 1, height = 1, rotation = 0 }) => {
  if (!item) return null;

  const color = item.color || '#64748b';
  const key = item.imageKey || 'ball';
  const isFootprint = item.renderMode === 'footprint';

  const glyphs = isFootprint ? FootprintGlyphs : SymbolGlyphs;
  const renderGlyph = glyphs[key] || glyphs.ball || SymbolGlyphs.ball;

  const scaleX = width / 100;
  const scaleY = height / 100;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation} ${width / 2} ${height / 2}) scale(${scaleX} ${scaleY})`}>
      {renderGlyph(color)}
    </g>
  );
};

/**
 * Renders a small legend icon for an item (fixed pixel size, for UI lists).
 */
export const ItemLegendIcon = ({ item, size = 32 }) => {
  if (!item) return null;

  const color = item.color || '#64748b';
  const key = item.imageKey || 'ball';
  const isFootprint = item.renderMode === 'footprint';

  const glyphs = isFootprint ? FootprintGlyphs : SymbolGlyphs;
  const renderGlyph = glyphs[key] || glyphs.ball || SymbolGlyphs.ball;

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {renderGlyph(color)}
    </svg>
  );
};
