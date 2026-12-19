import React from 'react';

/**
 * SVG glyph system for plattegrond materials — fill-based style.
 *
 * Design principles (geïnspireerd op HAN gymplanner / PPTX-iconen):
 * - Fill-based, niet stroke-based — solide vormen met realistische kleuren
 * - Diepte via donkere overlay (rgba(0,0,0,0.15)) en highlights (rgba(255,255,255,0.25))
 * - Dunne omtreklijn (rgba(0,0,0,0.2)) voor definitie waar nodig
 * - Herkenbare silhouetten op klein formaat
 * - Kleur komt uit inventory item.color — blijft aanpasbaar per item
 *
 * Two rendering modes:
 * - 'footprint': filled shape showing real-world footprint (banken, kasten, matten)
 * - 'symbol': filled icon at fixed visual size (pionnen, ballen, shuttles)
 *
 * All glyphs use a canonical 100x100 viewBox.
 */

// Helper: donkere variant voor diepte/schaduw
const dark = (opacity = 0.15) => `rgba(0,0,0,${opacity})`;
// Helper: lichte variant voor highlights
const light = (opacity = 0.25) => `rgba(255,255,255,${opacity})`;
// Helper: omtreklijn
const OUTLINE = 'rgba(0,0,0,0.2)';
const OUTLINE_PROPS = { stroke: OUTLINE, strokeWidth: 1.5 };

// ---------------------------------------------------------------------------
// Footprint glyphs — filled shapes showing real-world dimensions
// ---------------------------------------------------------------------------

const FootprintGlyphs = {
  bench: (color) => (
    <g>
      <ellipse cx="50" cy="92" rx="42" ry="5" fill={dark(0.1)} />
      <rect x="12" y="48" width="6" height="42" rx="2" fill={color} {...OUTLINE_PROPS} />
      <rect x="82" y="48" width="6" height="42" rx="2" fill={color} {...OUTLINE_PROPS} />
      <rect x="36" y="48" width="5" height="42" rx="2" fill={color} {...OUTLINE_PROPS} />
      <rect x="59" y="48" width="5" height="42" rx="2" fill={color} {...OUTLINE_PROPS} />
      <rect x="12" y="68" width="76" height="5" rx="2" fill={dark(0.2)} />
      <rect x="4" y="28" width="92" height="22" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="6" y="30" width="88" height="6" rx="2" fill={light(0.2)} />
    </g>
  ),
  mat: (color) => (
    <g>
      <rect x="6" y="8" width="92" height="92" rx="8" fill={dark(0.08)} />
      <rect x="4" y="4" width="92" height="92" rx="8" fill={color} {...OUTLINE_PROPS} />
      <rect x="8" y="8" width="84" height="6" rx="3" fill={light(0.15)} />
      <path d="M20 20 L32 20 M20 20 L20 32" stroke={dark(0.3)} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M80 80 L68 80 M80 80 L80 68" stroke={dark(0.3)} strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  ),
  box: (color) => (
    <g>
      <ellipse cx="50" cy="92" rx="38" ry="5" fill={dark(0.1)} />
      <path d="M80 22 L92 14 L92 78 L80 88 Z" fill={dark(0.25)} />
      <path d="M10 22 L22 12 L92 12 L80 22 Z" fill={light(0.15)} {...OUTLINE_PROPS} />
      <rect x="10" y="22" width="70" height="66" rx="3" fill={color} {...OUTLINE_PROPS} />
      <line x1="10" y1="44" x2="80" y2="44" stroke={dark(0.2)} strokeWidth="2" />
      <line x1="10" y1="66" x2="80" y2="66" stroke={dark(0.2)} strokeWidth="2" />
      <rect x="35" y="30" width="20" height="5" rx="2" fill={dark(0.3)} />
    </g>
  ),
  vault: (color) => (
    <g>
      <ellipse cx="50" cy="92" rx="35" ry="5" fill={dark(0.1)} />
      <rect x="22" y="62" width="6" height="28" rx="2" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <rect x="72" y="62" width="6" height="28" rx="2" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <path d="M15 45 Q50 20 85 45 L80 65 L20 65 Z" fill={color} {...OUTLINE_PROPS} />
      <path d="M20 42 Q50 22 80 42" stroke={light(0.3)} strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="28" y="32" width="5" height="12" rx="2" fill={dark(0.35)} />
      <rect x="67" y="32" width="5" height="12" rx="2" fill={dark(0.35)} />
    </g>
  ),
  board: (color) => (
    <g>
      <ellipse cx="50" cy="92" rx="40" ry="5" fill={dark(0.1)} />
      <rect x="15" y="85" width="70" height="8" rx="3" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <path d="M10 82 L82 15 L95 28 L25 92 Z" fill={color} {...OUTLINE_PROPS} />
      <path d="M15 78 L82 18" stroke={light(0.25)} strokeWidth="3" strokeLinecap="round" fill="none" />
      <line x1="30" y1="70" x2="40" y2="78" stroke={dark(0.2)} strokeWidth="2" />
      <line x1="45" y1="55" x2="55" y2="63" stroke={dark(0.2)} strokeWidth="2" />
      <line x1="60" y1="40" x2="70" y2="48" stroke={dark(0.2)} strokeWidth="2" />
    </g>
  ),
  trampoline: (color) => (
    <g>
      <ellipse cx="50" cy="92" rx="38" ry="5" fill={dark(0.1)} />
      <rect x="16" y="62" width="5" height="28" rx="2" fill={dark(0.3)} />
      <rect x="79" y="62" width="5" height="28" rx="2" fill={dark(0.3)} />
      <rect x="36" y="62" width="5" height="24" rx="2" fill={dark(0.3)} />
      <rect x="59" y="62" width="5" height="24" rx="2" fill={dark(0.3)} />
      <rect x="8" y="25" width="84" height="40" rx="10" fill={color} {...OUTLINE_PROPS} />
      <rect x="20" y="33" width="60" height="24" rx="6" fill={dark(0.2)} />
      <rect x="12" y="28" width="76" height="5" rx="2" fill={light(0.2)} />
    </g>
  ),
  rope: (color) => (
    <g>
      <rect x="46" y="5" width="8" height="90" rx="4" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="25" r="7" fill={dark(0.25)} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="7" fill={dark(0.25)} {...OUTLINE_PROPS} />
      <circle cx="50" cy="75" r="7" fill={dark(0.25)} {...OUTLINE_PROPS} />
      <rect x="48" y="8" width="2" height="84" rx="1" fill={light(0.2)} />
    </g>
  ),
  'jump-rope': (color) => (
    <g>
      <path d="M25 22 Q25 78 50 85 Q75 78 75 22" stroke={color} strokeWidth="6" strokeLinecap="round" fill="none" />
      <rect x="18" y="8" width="14" height="20" rx="5" fill={color} {...OUTLINE_PROPS} />
      <rect x="21" y="12" width="8" height="4" rx="2" fill={light(0.25)} />
      <rect x="68" y="8" width="14" height="20" rx="5" fill={color} {...OUTLINE_PROPS} />
      <rect x="71" y="12" width="8" height="4" rx="2" fill={light(0.25)} />
    </g>
  ),
  'tug-rope': (color) => (
    <g>
      <rect x="5" y="46" width="90" height="8" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="43" y="38" width="14" height="24" rx="3" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <rect x="46" y="42" width="8" height="16" rx="2" fill={light(0.2)} />
      <circle cx="36" cy="50" r="5" fill={dark(0.25)} />
      <circle cx="64" cy="50" r="5" fill={dark(0.25)} />
    </g>
  ),
  'elastic-band': (color) => (
    <g>
      <ellipse cx="50" cy="50" rx="38" ry="22" fill="none" stroke={color} strokeWidth="7" />
      <ellipse cx="50" cy="50" rx="26" ry="13" fill="none" stroke={color} strokeWidth="4" opacity="0.6" />
      <ellipse cx="50" cy="42" rx="30" ry="8" fill="none" stroke={light(0.2)} strokeWidth="2" />
    </g>
  ),
  rings: (color) => (
    <g>
      <rect x="27" y="5" width="6" height="28" rx="2" fill={dark(0.3)} />
      <rect x="67" y="5" width="6" height="28" rx="2" fill={dark(0.3)} />
      <circle cx="30" cy="58" r="22" fill="none" stroke={color} strokeWidth="7" />
      <circle cx="30" cy="58" r="22" fill="none" stroke={light(0.15)} strokeWidth="2" />
      <circle cx="70" cy="58" r="22" fill="none" stroke={color} strokeWidth="7" />
      <circle cx="70" cy="58" r="22" fill="none" stroke={light(0.15)} strokeWidth="2" />
    </g>
  ),
  ladder: (color) => (
    <g>
      <rect x="22" y="5" width="7" height="90" rx="3" fill={color} {...OUTLINE_PROPS} />
      <rect x="71" y="5" width="7" height="90" rx="3" fill={color} {...OUTLINE_PROPS} />
      <rect x="22" y="18" width="56" height="6" rx="3" fill={dark(0.2)} />
      <rect x="22" y="38" width="56" height="6" rx="3" fill={dark(0.2)} />
      <rect x="22" y="58" width="56" height="6" rx="3" fill={dark(0.2)} />
      <rect x="22" y="78" width="56" height="6" rx="3" fill={dark(0.2)} />
      <rect x="24" y="8" width="3" height="84" rx="1" fill={light(0.2)} />
      <rect x="73" y="8" width="3" height="84" rx="1" fill={light(0.2)} />
    </g>
  ),
  bar: (color) => (
    <g>
      <ellipse cx="50" cy="92" rx="40" ry="4" fill={dark(0.1)} />
      <rect x="17" y="30" width="6" height="62" rx="2" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <rect x="77" y="30" width="6" height="62" rx="2" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <rect x="8" y="88" width="24" height="6" rx="3" fill={dark(0.35)} />
      <rect x="68" y="88" width="24" height="6" rx="3" fill={dark(0.35)} />
      <rect x="5" y="26" width="90" height="8" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="8" y="28" width="84" height="3" rx="1" fill={light(0.3)} />
    </g>
  ),
  goal: (color) => (
    <g>
      <path d="M12 88 L12 18 L88 18 L88 88 Z" fill={light(0.15)} />
      <line x1="12" y1="18" x2="88" y2="88" stroke={dark(0.15)} strokeWidth="1" />
      <line x1="88" y1="18" x2="12" y2="88" stroke={dark(0.15)} strokeWidth="1" />
      <line x1="50" y1="18" x2="50" y2="88" stroke={dark(0.15)} strokeWidth="1" />
      <line x1="12" y1="53" x2="88" y2="53" stroke={dark(0.15)} strokeWidth="1" />
      <rect x="8" y="14" width="6" height="76" rx="2" fill={color} {...OUTLINE_PROPS} />
      <rect x="86" y="14" width="6" height="76" rx="2" fill={color} {...OUTLINE_PROPS} />
      <rect x="8" y="14" width="84" height="6" rx="2" fill={color} {...OUTLINE_PROPS} />
      <rect x="10" y="16" width="80" height="2" rx="1" fill={light(0.3)} />
    </g>
  ),
  net: (color) => (
    <g>
      <rect x="12" y="8" width="6" height="84" rx="2" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <rect x="82" y="8" width="6" height="84" rx="2" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <rect x="18" y="28" width="64" height="54" fill={light(0.2)} />
      <line x1="18" y1="42" x2="82" y2="42" stroke={dark(0.2)} strokeWidth="1" />
      <line x1="18" y1="56" x2="82" y2="56" stroke={dark(0.2)} strokeWidth="1" />
      <line x1="18" y1="70" x2="82" y2="70" stroke={dark(0.2)} strokeWidth="1" />
      <line x1="34" y1="28" x2="34" y2="82" stroke={dark(0.2)} strokeWidth="1" />
      <line x1="50" y1="28" x2="50" y2="82" stroke={dark(0.2)} strokeWidth="1" />
      <line x1="66" y1="28" x2="66" y2="82" stroke={dark(0.2)} strokeWidth="1" />
      <rect x="12" y="24" width="76" height="5" rx="2" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
  stick: (color) => (
    <g>
      <line x1="15" y1="85" x2="78" y2="22" stroke={color} strokeWidth="8" strokeLinecap="round" />
      <path d="M78 22 Q90 15 85 32" stroke={color} strokeWidth="8" strokeLinecap="round" fill="none" />
      <line x1="18" y1="82" x2="75" y2="24" stroke={light(0.25)} strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  'floorball-stick': (color) => (
    <g>
      <line x1="30" y1="8" x2="55" y2="68" stroke={color} strokeWidth="7" strokeLinecap="round" />
      <line x1="27" y1="14" x2="33" y2="6" stroke={dark(0.35)} strokeWidth="9" strokeLinecap="round" />
      <path d="M55 68 Q58 84 74 88 Q86 90 90 80" stroke={color} strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M57 70 Q60 82 74 85" stroke={light(0.25)} strokeWidth="2" strokeLinecap="round" fill="none" />
      <line x1="32" y1="12" x2="53" y2="64" stroke={light(0.2)} strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  'relay-baton': (color) => (
    <g>
      <rect x="15" y="38" width="70" height="24" rx="12" fill={color} {...OUTLINE_PROPS} />
      <rect x="20" y="41" width="60" height="6" rx="3" fill={light(0.25)} />
      <rect x="28" y="38" width="4" height="24" fill={dark(0.2)} />
      <rect x="68" y="38" width="4" height="24" fill={dark(0.2)} />
      <ellipse cx="18" cy="50" rx="4" ry="12" fill={dark(0.15)} />
      <ellipse cx="82" cy="50" rx="4" ry="12" fill={dark(0.15)} />
    </g>
  ),
  bat: (color) => (
    <g>
      <path d="M10 62 Q10 58 18 55 L55 38 Q75 28 88 35 Q95 40 90 50 Q85 58 70 62 L25 72 Q12 74 10 68 Z" fill={color} {...OUTLINE_PROPS} />
      <path d="M60 40 Q78 32 88 38" stroke={light(0.25)} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M12 64 L22 60" stroke={dark(0.3)} strokeWidth="4" strokeLinecap="round" />
      <path d="M18 60 L28 56" stroke={dark(0.3)} strokeWidth="4" strokeLinecap="round" />
      <path d="M24 56 L34 52" stroke={dark(0.3)} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  'measuring-stick': (color) => (
    <g>
      <rect x="10" y="40" width="80" height="20" rx="3" fill={color} {...OUTLINE_PROPS} />
      <rect x="13" y="43" width="74" height="5" rx="2" fill={light(0.2)} />
      <line x1="30" y1="40" x2="30" y2="50" stroke={dark(0.35)} strokeWidth="2" />
      <line x1="50" y1="40" x2="50" y2="55" stroke={dark(0.35)} strokeWidth="2" />
      <line x1="70" y1="40" x2="70" y2="50" stroke={dark(0.35)} strokeWidth="2" />
      <circle cx="30" cy="55" r="2" fill={dark(0.3)} />
      <circle cx="50" cy="55" r="2" fill={dark(0.3)} />
      <circle cx="70" cy="55" r="2" fill={dark(0.3)} />
    </g>
  ),
  tape: (color) => (
    <g>
      <rect x="5" y="46" width="90" height="8" rx="4" fill={color} opacity="0.85" />
      <rect x="5" y="46" width="90" height="8" rx="4" fill="none" stroke={dark(0.2)} strokeWidth="1" strokeDasharray="8 6" />
    </g>
  ),
  cart: (color) => (
    <g>
      <ellipse cx="50" cy="92" rx="35" ry="4" fill={dark(0.1)} />
      <circle cx="30" cy="82" r="9" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <circle cx="30" cy="82" r="3" fill={light(0.2)} />
      <circle cx="70" cy="82" r="9" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <circle cx="70" cy="82" r="3" fill={light(0.2)} />
      <rect x="12" y="20" width="76" height="48" rx="5" fill={color} {...OUTLINE_PROPS} />
      <rect x="15" y="23" width="70" height="6" rx="3" fill={light(0.2)} />
      <rect x="88" y="28" width="10" height="5" rx="2" fill={dark(0.3)} />
      <line x1="50" y1="20" x2="50" y2="68" stroke={dark(0.15)} strokeWidth="2" />
    </g>
  ),
  cabinet: (color) => (
    <g>
      <ellipse cx="50" cy="94" rx="32" ry="4" fill={dark(0.1)} />
      <rect x="15" y="8" width="70" height="84" rx="4" fill={color} {...OUTLINE_PROPS} />
      <line x1="50" y1="8" x2="50" y2="92" stroke={dark(0.25)} strokeWidth="2" />
      <circle cx="42" cy="50" r="3" fill={dark(0.35)} />
      <circle cx="58" cy="50" r="3" fill={dark(0.35)} />
      <rect x="18" y="12" width="60" height="5" rx="2" fill={light(0.15)} />
      <line x1="22" y1="20" x2="42" y2="20" stroke={dark(0.15)} strokeWidth="1.5" />
      <line x1="58" y1="20" x2="78" y2="20" stroke={dark(0.15)} strokeWidth="1.5" />
    </g>
  ),
  rack: (color) => (
    <g>
      <rect x="17" y="12" width="6" height="80" rx="2" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <rect x="77" y="12" width="6" height="80" rx="2" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <rect x="17" y="88" width="66" height="6" rx="2" fill={dark(0.35)} />
      <rect x="17" y="12" width="66" height="6" rx="2" fill={dark(0.35)} />
      <circle cx="50" cy="35" r="14" fill="none" stroke={color} strokeWidth="5" />
      <circle cx="50" cy="65" r="14" fill="none" stroke={color} strokeWidth="5" />
      <circle cx="50" cy="35" r="14" fill="none" stroke={light(0.2)} strokeWidth="1.5" />
      <circle cx="50" cy="65" r="14" fill="none" stroke={light(0.2)} strokeWidth="1.5" />
    </g>
  ),
  whiteboard: (color) => (
    <g>
      <ellipse cx="50" cy="94" rx="35" ry="4" fill={dark(0.1)} />
      <circle cx="25" cy="90" r="5" fill={dark(0.35)} />
      <circle cx="75" cy="90" r="5" fill={dark(0.35)} />
      <rect x="22" y="65" width="6" height="24" rx="2" fill={dark(0.3)} />
      <rect x="72" y="65" width="6" height="24" rx="2" fill={dark(0.3)} />
      <rect x="8" y="10" width="84" height="58" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="14" y="16" width="72" height="46" rx="2" fill={light(0.4)} />
      <rect x="10" y="12" width="80" height="4" rx="2" fill={light(0.2)} />
    </g>
  ),
  tray: (color) => (
    <g>
      <path d="M10 35 L90 35 L80 78 L20 78 Z" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="50" cy="35" rx="40" ry="9" fill={dark(0.15)} {...OUTLINE_PROPS} />
      <ellipse cx="50" cy="35" rx="32" ry="6" fill={light(0.5)} />
      <path d="M15 38 L85 38" stroke={light(0.25)} strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  ),
  scoreboard: (color) => (
    <g>
      <rect x="47" y="58" width="6" height="34" rx="2" fill={dark(0.35)} />
      <rect x="30" y="88" width="40" height="6" rx="3" fill={dark(0.35)} />
      <rect x="10" y="8" width="80" height="52" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="16" y="14" width="68" height="40" rx="2" fill={dark(0.4)} />
      <rect x="22" y="20" width="20" height="28" rx="2" fill={light(0.15)} />
      <rect x="58" y="20" width="20" height="28" rx="2" fill={light(0.15)} />
      <rect x="12" y="10" width="76" height="4" rx="2" fill={light(0.2)} />
    </g>
  ),
  airtrack: (color) => (
    <g>
      <ellipse cx="50" cy="74" rx="42" ry="5" fill={dark(0.1)} />
      <rect x="5" y="28" width="90" height="42" rx="10" fill={color} {...OUTLINE_PROPS} />
      <line x1="28" y1="28" x2="28" y2="70" stroke={dark(0.2)} strokeWidth="2" />
      <line x1="50" y1="28" x2="50" y2="70" stroke={dark(0.2)} strokeWidth="2" />
      <line x1="72" y1="28" x2="72" y2="70" stroke={dark(0.2)} strokeWidth="2" />
      <rect x="10" y="31" width="80" height="6" rx="3" fill={light(0.2)} />
      <circle cx="90" cy="49" r="4" fill={dark(0.3)} />
    </g>
  ),
  brug: (color) => (
    <g>
      <ellipse cx="50" cy="92" rx="40" ry="4" fill={dark(0.1)} />
      <path d="M10 78 Q50 18 90 78" stroke={color} strokeWidth="10" strokeLinecap="round" fill="none" />
      <rect x="6" y="78" width="8" height="14" rx="3" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <rect x="86" y="78" width="8" height="14" rx="3" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <rect x="2" y="88" width="16" height="6" rx="3" fill={dark(0.35)} />
      <rect x="82" y="88" width="16" height="6" rx="3" fill={dark(0.35)} />
      <path d="M14 74 Q50 22 86 74" stroke={light(0.25)} strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  ),
  balansbalk: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="38" ry="4" fill={dark(0.1)} />
      <rect x="22" y="40" width="6" height="44" rx="2" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <rect x="72" y="40" width="6" height="44" rx="2" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <rect x="12" y="82" width="26" height="6" rx="3" fill={dark(0.35)} />
      <rect x="62" y="82" width="26" height="6" rx="3" fill={dark(0.35)} />
      <rect x="5" y="28" width="90" height="12" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="8" y="30" width="84" height="4" rx="2" fill={light(0.25)} />
    </g>
  ),
  korfpaal: (color) => (
    <g>
      <ellipse cx="50" cy="94" rx="20" ry="4" fill={dark(0.1)} />
      <rect x="38" y="88" width="24" height="6" rx="3" fill={dark(0.35)} />
      <rect x="46" y="28" width="8" height="62" rx="3" fill={color} {...OUTLINE_PROPS} />
      <path d="M32 28 L36 8 L64 8 L68 28 Z" fill={dark(0.25)} {...OUTLINE_PROPS} />
      <ellipse cx="50" cy="8" rx="14" ry="5" fill={dark(0.4)} {...OUTLINE_PROPS} />
      <line x1="34" y1="20" x2="66" y2="20" stroke={light(0.15)} strokeWidth="1.5" />
      <rect x="48" y="32" width="3" height="54" rx="1" fill={light(0.2)} />
    </g>
  ),
  plinth: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="42" ry="4" fill={dark(0.1)} />
      <path d="M84 48 L94 40 L94 78 L84 86 Z" fill={dark(0.25)} />
      <path d="M6 55 L16 45 L84 45 L94 55 Z" fill={light(0.15)} {...OUTLINE_PROPS} />
      <rect x="6" y="55" width="78" height="30" rx="3" fill={color} {...OUTLINE_PROPS} />
      <line x1="6" y1="68" x2="84" y2="68" stroke={dark(0.2)} strokeWidth="2" />
      <rect x="9" y="58" width="72" height="4" rx="2" fill={light(0.15)} />
    </g>
  ),
  'box-part': (color) => (
    <g>
      <ellipse cx="55" cy="88" rx="32" ry="4" fill={dark(0.1)} />
      <path d="M80 35 L90 25 L90 72 L80 85 Z" fill={dark(0.25)} />
      <path d="M20 35 L30 22 L80 22 L90 35 Z" fill={light(0.15)} {...OUTLINE_PROPS} />
      <rect x="20" y="35" width="60" height="50" rx="3" fill={color} {...OUTLINE_PROPS} />
      <rect x="23" y="38" width="54" height="5" rx="2" fill={light(0.15)} />
      <rect x="42" y="55" width="16" height="4" rx="2" fill={dark(0.25)} />
    </g>
  ),
  'lijn-recht': (color) => (
    <g>
      <rect x="5" y="46" width="90" height="8" rx="4" fill={color} />
    </g>
  ),
  'lijn-gestippeld': (color) => (
    <g>
      <rect x="5" y="46" width="90" height="8" rx="4" fill={color} opacity="0.9" />
      <rect x="5" y="46" width="90" height="8" rx="4" fill="none" stroke={dark(0.3)} strokeWidth="1.5" strokeDasharray="10 8" />
    </g>
  ),
  'lijn-pijl': (color) => (
    <g>
      <rect x="5" y="46" width="72" height="8" rx="4" fill={color} />
      <polygon points="70,38 95,50 70,62" fill={color} />
      <rect x="8" y="48" width="65" height="3" rx="1" fill={light(0.2)} />
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Symbol glyphs — filled icons at fixed visual size
// ---------------------------------------------------------------------------

const SymbolGlyphs = {
  ball: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="30" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <path d="M20 35 Q50 45 80 35" stroke={dark(0.25)} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M25 70 Q50 60 75 70" stroke={dark(0.25)} strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="38" cy="32" rx="12" ry="8" fill={light(0.25)} transform="rotate(-30 38 32)" />
    </g>
  ),
  basketball: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="30" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <line x1="14" y1="50" x2="86" y2="50" stroke={dark(0.35)} strokeWidth="3" />
      <line x1="50" y1="14" x2="50" y2="86" stroke={dark(0.35)} strokeWidth="3" />
      <path d="M28 22 Q38 50 28 78" stroke={dark(0.35)} strokeWidth="3" fill="none" />
      <path d="M72 22 Q62 50 72 78" stroke={dark(0.35)} strokeWidth="3" fill="none" />
      <ellipse cx="36" cy="30" rx="12" ry="8" fill={light(0.25)} transform="rotate(-30 36 30)" />
    </g>
  ),
  soccerball: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="30" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <polygon points="50,38 60,45 56,58 44,58 40,45" fill={dark(0.4)} />
      <line x1="50" y1="38" x2="50" y2="18" stroke={dark(0.3)} strokeWidth="2.5" />
      <line x1="60" y1="45" x2="78" y2="38" stroke={dark(0.3)} strokeWidth="2.5" />
      <line x1="56" y1="58" x2="68" y2="76" stroke={dark(0.3)} strokeWidth="2.5" />
      <line x1="44" y1="58" x2="32" y2="76" stroke={dark(0.3)} strokeWidth="2.5" />
      <line x1="40" y1="45" x2="22" y2="38" stroke={dark(0.3)} strokeWidth="2.5" />
      <ellipse cx="36" cy="30" rx="10" ry="7" fill={light(0.3)} transform="rotate(-30 36 30)" />
    </g>
  ),
  volleyball: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="30" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <path d="M32 18 Q45 50 35 82" stroke={dark(0.25)} strokeWidth="3" fill="none" />
      <path d="M68 22 Q50 45 65 78" stroke={dark(0.25)} strokeWidth="3" fill="none" />
      <path d="M18 50 Q50 42 82 55" stroke={dark(0.25)} strokeWidth="3" fill="none" />
      <ellipse cx="36" cy="30" rx="12" ry="8" fill={light(0.25)} transform="rotate(-30 36 30)" />
    </g>
  ),
  handball: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="30" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <path d="M28 32 Q50 38 72 32" stroke={dark(0.25)} strokeWidth="3" fill="none" />
      <path d="M30 68 Q50 60 70 68" stroke={dark(0.25)} strokeWidth="3" fill="none" />
      <path d="M50 18 Q55 50 50 82" stroke={dark(0.25)} strokeWidth="3" fill="none" />
      <ellipse cx="36" cy="30" rx="12" ry="8" fill={light(0.25)} transform="rotate(-30 36 30)" />
    </g>
  ),
  korfball: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="30" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <line x1="22" y1="40" x2="78" y2="40" stroke={dark(0.25)} strokeWidth="3" />
      <path d="M28 65 Q50 55 72 65" stroke={dark(0.25)} strokeWidth="3" fill="none" />
      <ellipse cx="36" cy="30" rx="12" ry="8" fill={light(0.25)} transform="rotate(-30 36 30)" />
    </g>
  ),
  hockeyball: (color) => (
    <g>
      <ellipse cx="50" cy="82" rx="24" ry="4" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="30" fill={color} {...OUTLINE_PROPS} />
      <circle cx="42" cy="42" r="3" fill={dark(0.3)} />
      <circle cx="58" cy="42" r="3" fill={dark(0.3)} />
      <circle cx="50" cy="58" r="3" fill={dark(0.3)} />
      <circle cx="38" cy="55" r="2.5" fill={dark(0.3)} />
      <circle cx="62" cy="55" r="2.5" fill={dark(0.3)} />
      <ellipse cx="40" cy="36" rx="10" ry="6" fill={light(0.25)} transform="rotate(-30 40 36)" />
    </g>
  ),
  tennisball: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="30" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <path d="M28 18 Q18 50 28 82" stroke={light(0.6)} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M72 18 Q82 50 72 82" stroke={light(0.6)} strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="36" cy="30" rx="12" ry="8" fill={light(0.2)} transform="rotate(-30 36 30)" />
    </g>
  ),
  medicineball: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="30" ry="5" fill={dark(0.15)} />
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <line x1="30" y1="35" x2="70" y2="35" stroke={dark(0.3)} strokeWidth="3" strokeLinecap="round" />
      <line x1="25" y1="50" x2="75" y2="50" stroke={dark(0.3)} strokeWidth="3" strokeLinecap="round" />
      <line x1="30" y1="65" x2="70" y2="65" stroke={dark(0.3)} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="36" cy="30" rx="10" ry="7" fill={light(0.2)} transform="rotate(-30 36 30)" />
    </g>
  ),
  'oval-ball': (color) => (
    <g>
      <ellipse cx="50" cy="85" rx="30" ry="5" fill={dark(0.1)} />
      <ellipse cx="50" cy="50" rx="38" ry="24" fill={color} {...OUTLINE_PROPS} transform="rotate(-20 50 50)" />
      <line x1="30" y1="42" x2="70" y2="58" stroke={dark(0.3)} strokeWidth="3" transform="rotate(-20 50 50)" strokeLinecap="round" />
      <ellipse cx="38" cy="38" rx="12" ry="6" fill={light(0.25)} transform="rotate(-30 38 38)" />
    </g>
  ),
  ring: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="28" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="18" fill="white" stroke={dark(0.2)} strokeWidth="2" />
      <path d="M25 30 Q50 18 75 30" stroke={light(0.25)} strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  ),
  disc: (color) => (
    <g>
      <ellipse cx="50" cy="80" rx="32" ry="5" fill={dark(0.1)} />
      <ellipse cx="50" cy="50" rx="38" ry="16" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="50" cy="46" rx="28" ry="10" fill={dark(0.15)} />
      <ellipse cx="50" cy="42" rx="20" ry="5" fill={light(0.25)} />
    </g>
  ),
  cone: (color) => (
    <g>
      <ellipse cx="50" cy="90" rx="32" ry="5" fill={dark(0.12)} />
      <rect x="15" y="82" width="70" height="8" rx="3" fill={dark(0.25)} {...OUTLINE_PROPS} />
      <path d="M50 12 L76 82 L24 82 Z" fill={color} {...OUTLINE_PROPS} />
      <path d="M38 48 L62 48 L66 62 L34 62 Z" fill={light(0.7)} />
      <path d="M48 18 L30 78" stroke={light(0.2)} strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  ),
  marker: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="22" ry="4" fill={dark(0.1)} />
      <rect x="42" y="15" width="16" height="30" rx="5" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <circle cx="50" cy="65" r="24" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="42" cy="56" rx="8" ry="5" fill={light(0.25)} transform="rotate(-30 42 56)" />
    </g>
  ),
  bag: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="24" ry="4" fill={dark(0.1)} />
      <path d="M28 30 Q50 20 72 30 L68 80 Q50 88 32 80 Z" fill={color} {...OUTLINE_PROPS} />
      <path d="M35 30 Q50 24 65 30" stroke={dark(0.3)} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M35 40 Q40 35 45 38" stroke={light(0.25)} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  blocks: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="30" ry="4" fill={dark(0.1)} />
      <rect x="15" y="52" width="30" height="30" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="18" y="55" width="24" height="5" rx="2" fill={light(0.2)} />
      <rect x="55" y="20" width="30" height="30" rx="4" fill={color} opacity="0.7" {...OUTLINE_PROPS} />
      <rect x="58" y="23" width="24" height="5" rx="2" fill={light(0.2)} />
    </g>
  ),
  juggle: (color) => (
    <g>
      <circle cx="28" cy="65" r="15" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="24" cy="60" rx="5" ry="3" fill={light(0.25)} />
      <circle cx="72" cy="65" r="15" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="68" cy="60" rx="5" ry="3" fill={light(0.25)} />
      <circle cx="50" cy="28" r="15" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="46" cy="23" rx="5" ry="3" fill={light(0.25)} />
      <path d="M35 45 Q42 35 48 32" stroke={dark(0.15)} strokeWidth="2" fill="none" strokeDasharray="3 3" />
      <path d="M65 45 Q58 35 52 32" stroke={dark(0.15)} strokeWidth="2" fill="none" strokeDasharray="3 3" />
    </g>
  ),
  bib: (color) => (
    <g>
      <path d="M32 15 L42 15 L42 25 L58 25 L58 15 L68 15 L65 85 L35 85 Z" fill={color} {...OUTLINE_PROPS} />
      <path d="M42 25 Q50 32 58 25" stroke={dark(0.25)} strokeWidth="3" fill="none" />
      <path d="M38 35 L38 75" stroke={light(0.2)} strokeWidth="3" strokeLinecap="round" fill="none" />
      <rect x="42" y="45" width="16" height="20" rx="2" fill={light(0.3)} />
    </g>
  ),
  base: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="28" ry="4" fill={dark(0.1)} />
      <polygon points="50,15 80,40 68,85 32,85 20,40" fill={color} {...OUTLINE_PROPS} />
      <polygon points="50,20 72,40 64,78 36,78 28,40" fill={light(0.15)} />
    </g>
  ),
  shuttle: (color) => (
    <g>
      <path d="M35 25 L50 55 L65 25 L58 15 L50 35 L42 15 Z" fill={light(0.5)} {...OUTLINE_PROPS} />
      <path d="M30 18 L50 50 L70 18" stroke={dark(0.15)} strokeWidth="2" fill="none" />
      <circle cx="50" cy="72" r="12" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="46" cy="68" rx="4" ry="3" fill={light(0.3)} />
    </g>
  ),
  timer: (color) => (
    <g>
      <rect x="42" y="12" width="16" height="8" rx="3" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <rect x="46" y="20" width="8" height="8" fill={dark(0.3)} />
      <circle cx="50" cy="58" r="30" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="58" r="22" fill={light(0.4)} />
      <line x1="50" y1="58" x2="50" y2="42" stroke={dark(0.4)} strokeWidth="3" strokeLinecap="round" />
      <line x1="50" y1="58" x2="62" y2="52" stroke={dark(0.4)} strokeWidth="2" strokeLinecap="round" />
      <circle cx="50" cy="58" r="3" fill={dark(0.4)} />
      <ellipse cx="40" cy="44" rx="8" ry="5" fill={light(0.2)} transform="rotate(-30 40 44)" />
    </g>
  ),
  pump: (color) => (
    <g>
      <rect x="38" y="78" width="24" height="10" rx="3" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <rect x="40" y="30" width="20" height="50" rx="5" fill={color} {...OUTLINE_PROPS} />
      <rect x="46" y="12" width="8" height="20" rx="2" fill={dark(0.3)} />
      <rect x="38" y="8" width="24" height="6" rx="3" fill={dark(0.35)} />
      <path d="M60 40 Q80 40 82 55" stroke={dark(0.3)} strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="43" y="34" width="5" height="42" rx="2" fill={light(0.2)} />
    </g>
  ),
  whistle: (color) => (
    <g>
      <path d="M20 58 Q20 40 38 40 L58 40 L58 70 L38 70 Q20 70 20 58 Z" fill={color} {...OUTLINE_PROPS} />
      <circle cx="72" cy="52" r="12" fill={color} {...OUTLINE_PROPS} />
      <circle cx="72" cy="52" r="6" fill={dark(0.3)} />
      <rect x="56" y="48" width="8" height="8" fill={color} />
      <path d="M26 48 Q30 44 36 44" stroke={light(0.3)} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M20 58 Q10 50 8 38" stroke={dark(0.2)} strokeWidth="2" fill="none" strokeDasharray="3 2" />
    </g>
  ),
  racket: (color) => (
    <g>
      <ellipse cx="58" cy="32" rx="24" ry="28" fill={light(0.3)} {...OUTLINE_PROPS} />
      <line x1="46" y1="14" x2="46" y2="50" stroke={dark(0.2)} strokeWidth="1.5" />
      <line x1="58" y1="8" x2="58" y2="56" stroke={dark(0.2)} strokeWidth="1.5" />
      <line x1="70" y1="14" x2="70" y2="50" stroke={dark(0.2)} strokeWidth="1.5" />
      <line x1="38" y1="32" x2="78" y2="32" stroke={dark(0.2)} strokeWidth="1.5" />
      <line x1="44" y1="54" x2="22" y2="88" stroke={color} strokeWidth="8" strokeLinecap="round" />
      <line x1="30" y1="72" x2="22" y2="88" stroke={dark(0.3)} strokeWidth="8" strokeLinecap="round" />
    </g>
  ),
  paddle: (color) => (
    <g>
      <circle cx="55" cy="32" r="22" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="48" cy="24" rx="8" ry="5" fill={light(0.25)} transform="rotate(-30 48 24)" />
      <line x1="42" y1="48" x2="22" y2="85" stroke={dark(0.35)} strokeWidth="9" strokeLinecap="round" />
      <line x1="40" y1="52" x2="26" y2="78" stroke={light(0.15)} strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  'table-tennis-ball': (color) => (
    <g>
      <ellipse cx="50" cy="82" rx="24" ry="4" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="30" fill={color} {...OUTLINE_PROPS} />
      <path d="M25 35 Q50 50 75 35" stroke={dark(0.15)} strokeWidth="2" fill="none" />
      <path d="M25 65 Q50 50 75 65" stroke={dark(0.15)} strokeWidth="2" fill="none" />
      <ellipse cx="40" cy="38" rx="10" ry="6" fill={light(0.3)} transform="rotate(-30 40 38)" />
    </g>
  ),
  softball: (color) => (
    <g>
      <ellipse cx="50" cy="86" rx="28" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="34" fill={color} {...OUTLINE_PROPS} />
      <path d="M30 30 L40 40 M40 30 L30 40" stroke={dark(0.3)} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M60 30 L70 40 M70 30 L60 40" stroke={dark(0.3)} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M30 60 L40 70 M40 60 L30 70" stroke={dark(0.3)} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M60 60 L70 70 M70 60 L60 70" stroke={dark(0.3)} strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="38" cy="32" rx="10" ry="7" fill={light(0.25)} transform="rotate(-30 38 32)" />
    </g>
  ),
  'foam-ball': (color) => (
    <g>
      <ellipse cx="50" cy="86" rx="28" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="34" fill={color} {...OUTLINE_PROPS} />
      <circle cx="38" cy="38" r="3" fill={dark(0.2)} />
      <circle cx="58" cy="34" r="3" fill={dark(0.2)} />
      <circle cx="66" cy="52" r="3" fill={dark(0.2)} />
      <circle cx="42" cy="62" r="3" fill={dark(0.2)} />
      <circle cx="56" cy="66" r="3" fill={dark(0.2)} />
      <circle cx="34" cy="52" r="3" fill={dark(0.2)} />
      <ellipse cx="38" cy="32" rx="10" ry="7" fill={light(0.25)} transform="rotate(-30 38 32)" />
    </g>
  ),
  'play-ball': (color) => (
    <g>
      <ellipse cx="50" cy="86" rx="28" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="34" fill={color} {...OUTLINE_PROPS} />
      <path d="M50 28 L54 42 L68 42 L57 51 L61 65 L50 56 L39 65 L43 51 L32 42 L46 42 Z" fill={light(0.35)} />
      <ellipse cx="36" cy="30" rx="8" ry="5" fill={light(0.2)} transform="rotate(-30 36 30)" />
    </g>
  ),
  'shot-put': (color) => (
    <g>
      <ellipse cx="50" cy="80" rx="28" ry="6" fill={dark(0.2)} />
      <circle cx="50" cy="48" r="30" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="38" cy="36" rx="12" ry="8" fill={light(0.4)} transform="rotate(-30 38 36)" />
      <ellipse cx="60" cy="60" rx="6" ry="4" fill={light(0.15)} transform="rotate(-30 60 60)" />
      <circle cx="50" cy="48" r="20" fill="none" stroke={dark(0.15)} strokeWidth="2" />
    </g>
  ),
  'bounce-ball': (color) => (
    <g>
      <circle cx="50" cy="40" r="26" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="42" cy="30" rx="8" ry="5" fill={light(0.25)} transform="rotate(-30 42 30)" />
      <path d="M20 78 Q35 68 50 78 Q65 88 80 78" stroke={dark(0.25)} strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="5 4" />
      <ellipse cx="50" cy="88" rx="8" ry="3" fill={dark(0.15)} />
    </g>
  ),
  'beach-ball': (color) => (
    <g>
      <ellipse cx="50" cy="86" rx="28" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="34" fill={color} {...OUTLINE_PROPS} />
      <path d="M50 16 Q30 50 50 84" stroke={light(0.35)} strokeWidth="6" fill="none" />
      <path d="M50 16 Q70 50 50 84" stroke={light(0.35)} strokeWidth="6" fill="none" />
      <path d="M20 35 Q50 42 80 35" stroke={light(0.35)} strokeWidth="6" fill="none" />
      <path d="M20 65 Q50 58 80 65" stroke={light(0.35)} strokeWidth="6" fill="none" />
      <ellipse cx="36" cy="30" rx="8" ry="5" fill={light(0.25)} transform="rotate(-30 36 30)" />
    </g>
  ),
  gatenbal: (color) => (
    <g>
      <ellipse cx="50" cy="88" rx="28" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="18" fill="white" stroke={dark(0.2)} strokeWidth="2" />
      <circle cx="50" cy="22" r="4" fill={dark(0.35)} />
      <circle cx="50" cy="78" r="4" fill={dark(0.35)} />
      <circle cx="22" cy="50" r="4" fill={dark(0.35)} />
      <circle cx="78" cy="50" r="4" fill={dark(0.35)} />
      <circle cx="30" cy="30" r="4" fill={dark(0.35)} />
      <circle cx="70" cy="70" r="4" fill={dark(0.35)} />
      <circle cx="70" cy="30" r="4" fill={dark(0.35)} />
      <circle cx="30" cy="70" r="4" fill={dark(0.35)} />
      <path d="M25 30 Q50 18 75 30" stroke={light(0.25)} strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  ),
  'hula-hoop': (color) => (
    <g>
      <ellipse cx="50" cy="90" rx="34" ry="4" fill={dark(0.08)} />
      <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="7" />
      <circle cx="50" cy="50" r="40" fill="none" stroke={light(0.2)} strokeWidth="2" strokeDasharray="30 220" strokeDashoffset="-20" />
      <circle cx="50" cy="50" r="33" fill="none" stroke={dark(0.1)} strokeWidth="1.5" />
    </g>
  ),
  'throwing-rings': (color) => (
    <g>
      <ellipse cx="50" cy="72" rx="30" ry="11" fill="none" stroke={color} strokeWidth="6" />
      <ellipse cx="50" cy="72" rx="30" ry="11" fill="none" stroke={light(0.15)} strokeWidth="2" />
      <ellipse cx="50" cy="50" rx="26" ry="9" fill="none" stroke={color} strokeWidth="6" />
      <ellipse cx="50" cy="50" rx="26" ry="9" fill="none" stroke={light(0.15)} strokeWidth="2" />
      <ellipse cx="50" cy="30" rx="22" ry="8" fill="none" stroke={color} strokeWidth="6" />
      <ellipse cx="50" cy="30" rx="22" ry="8" fill="none" stroke={light(0.15)} strokeWidth="2" />
    </g>
  ),
  'badminton-racket': (color) => (
    <g>
      <ellipse cx="58" cy="28" rx="20" ry="26" fill={light(0.3)} {...OUTLINE_PROPS} />
      <line x1="48" y1="10" x2="48" y2="46" stroke={dark(0.15)} strokeWidth="1" />
      <line x1="58" y1="4" x2="58" y2="52" stroke={dark(0.15)} strokeWidth="1" />
      <line x1="68" y1="10" x2="68" y2="46" stroke={dark(0.15)} strokeWidth="1" />
      <line x1="40" y1="28" x2="76" y2="28" stroke={dark(0.15)} strokeWidth="1" />
      <line x1="46" y1="50" x2="28" y2="90" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <line x1="34" y1="72" x2="28" y2="90" stroke={dark(0.3)} strokeWidth="6" strokeLinecap="round" />
    </g>
  ),
  'tennis-racket': (color) => (
    <g>
      <ellipse cx="56" cy="30" rx="26" ry="30" fill={light(0.3)} {...OUTLINE_PROPS} />
      <line x1="42" y1="10" x2="42" y2="50" stroke={dark(0.2)} strokeWidth="1.5" />
      <line x1="56" y1="2" x2="56" y2="58" stroke={dark(0.2)} strokeWidth="1.5" />
      <line x1="70" y1="10" x2="70" y2="50" stroke={dark(0.2)} strokeWidth="1.5" />
      <line x1="34" y1="30" x2="78" y2="30" stroke={dark(0.2)} strokeWidth="1.5" />
      <line x1="42" y1="56" x2="22" y2="88" stroke={color} strokeWidth="9" strokeLinecap="round" />
      <line x1="30" y1="72" x2="22" y2="88" stroke={dark(0.3)} strokeWidth="9" strokeLinecap="round" />
    </g>
  ),
  'squash-racket': (color) => (
    <g>
      <path d="M58 8 Q80 18 76 40 Q72 58 54 56 Q38 52 40 32 Q42 12 58 8 Z" fill={light(0.3)} {...OUTLINE_PROPS} />
      <line x1="50" y1="16" x2="50" y2="50" stroke={dark(0.15)} strokeWidth="1" />
      <line x1="64" y1="12" x2="64" y2="52" stroke={dark(0.15)} strokeWidth="1" />
      <line x1="44" y1="32" x2="72" y2="32" stroke={dark(0.15)} strokeWidth="1" />
      <line x1="48" y1="56" x2="34" y2="82" stroke={color} strokeWidth="7" strokeLinecap="round" />
      <line x1="40" y1="70" x2="34" y2="82" stroke={dark(0.3)} strokeWidth="7" strokeLinecap="round" />
    </g>
  ),
  basket: (color) => (
    <g>
      <rect x="15" y="8" width="70" height="42" rx="4" fill={light(0.4)} {...OUTLINE_PROPS} />
      <rect x="22" y="14" width="56" height="30" rx="2" fill="none" stroke={dark(0.2)} strokeWidth="2" />
      <ellipse cx="50" cy="58" rx="20" ry="7" fill="none" stroke={color} strokeWidth="5" />
      <path d="M32 58 L38 80 M50 65 L50 85 M68 58 L62 80" stroke={light(0.5)} strokeWidth="2" fill="none" />
      <path d="M36 68 L64 68 M38 78 L62 78" stroke={light(0.5)} strokeWidth="1.5" fill="none" />
      <rect x="5" y="26" width="12" height="6" rx="2" fill={dark(0.35)} />
    </g>
  ),
  korf: (color) => (
    <g>
      <rect x="46" y="38" width="8" height="57" rx="3" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <path d="M28 38 L34 12 L66 12 L72 38 Z" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="50" cy="12" rx="16" ry="5" fill={dark(0.3)} {...OUTLINE_PROPS} />
      <line x1="31" y1="28" x2="69" y2="28" stroke={dark(0.2)} strokeWidth="2" />
      <line x1="33" y1="20" x2="67" y2="20" stroke={dark(0.2)} strokeWidth="2" />
      <rect x="48" y="42" width="3" height="48" rx="1" fill={light(0.15)} />
    </g>
  ),
  leerling: (color) => (
    <g>
      <ellipse cx="50" cy="92" rx="18" ry="4" fill={dark(0.1)} />
      <circle cx="50" cy="20" r="13" fill={color} {...OUTLINE_PROPS} />
      <path d="M50 33 L50 62" stroke={color} strokeWidth="10" strokeLinecap="round" />
      <path d="M50 42 L30 55" stroke={color} strokeWidth="7" strokeLinecap="round" />
      <path d="M50 42 L70 55" stroke={color} strokeWidth="7" strokeLinecap="round" />
      <path d="M50 62 L35 88" stroke={color} strokeWidth="8" strokeLinecap="round" />
      <path d="M50 62 L65 88" stroke={color} strokeWidth="8" strokeLinecap="round" />
    </g>
  ),
  'leerling-groep': (color) => (
    <g>
      <circle cx="26" cy="26" r="10" fill={color} {...OUTLINE_PROPS} />
      <path d="M26 36 L26 58" stroke={color} strokeWidth="8" strokeLinecap="round" />
      <path d="M26 44 L14 52 M26 44 L38 52" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <path d="M26 58 L18 78 M26 58 L34 78" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <circle cx="74" cy="26" r="10" fill={color} {...OUTLINE_PROPS} />
      <path d="M74 36 L74 58" stroke={color} strokeWidth="8" strokeLinecap="round" />
      <path d="M74 44 L62 52 M74 44 L86 52" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <path d="M74 58 L66 78 M74 58 L82 78" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <circle cx="50" cy="50" r="10" fill={color} {...OUTLINE_PROPS} />
      <path d="M50 60 L50 80" stroke={color} strokeWidth="8" strokeLinecap="round" />
      <path d="M50 67 L40 74 M50 67 L60 74" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <path d="M50 80 L44 95 M50 80 L56 95" stroke={color} strokeWidth="6" strokeLinecap="round" />
    </g>
  ),
  docent: (color) => (
    <g>
      <ellipse cx="50" cy="92" rx="18" ry="4" fill={dark(0.1)} />
      <circle cx="50" cy="20" r="13" fill={color} {...OUTLINE_PROPS} />
      <path d="M37 16 Q50 8 63 16 L63 20 L37 20 Z" fill={dark(0.3)} />
      <rect x="55" y="16" width="12" height="4" rx="2" fill={dark(0.3)} />
      <path d="M50 33 L50 62" stroke={color} strokeWidth="10" strokeLinecap="round" />
      <path d="M50 42 L72 30" stroke={color} strokeWidth="7" strokeLinecap="round" />
      <circle cx="76" cy="26" r="5" fill={dark(0.4)} {...OUTLINE_PROPS} />
      <path d="M50 42 L30 55" stroke={color} strokeWidth="7" strokeLinecap="round" />
      <path d="M50 62 L35 88" stroke={color} strokeWidth="8" strokeLinecap="round" />
      <path d="M50 62 L65 88" stroke={color} strokeWidth="8" strokeLinecap="round" />
    </g>
  ),
  'pijl-rechts': (color) => (
    <g>
      <rect x="10" y="44" width="65" height="12" rx="6" fill={color} />
      <polygon points="65,30 92,50 65,70" fill={color} />
      <rect x="13" y="47" width="55" height="4" rx="2" fill={light(0.2)} />
    </g>
  ),
  'pijl-links': (color) => (
    <g>
      <rect x="25" y="44" width="65" height="12" rx="6" fill={color} />
      <polygon points="35,30 8,50 35,70" fill={color} />
      <rect x="32" y="47" width="55" height="4" rx="2" fill={light(0.2)} />
    </g>
  ),
  'pijl-omhoog': (color) => (
    <g>
      <rect x="44" y="25" width="12" height="65" rx="6" fill={color} />
      <polygon points="30,35 50,8 70,35" fill={color} />
      <rect x="47" y="28" width="4" height="55" rx="2" fill={light(0.2)} />
    </g>
  ),
  'pijl-omlaag': (color) => (
    <g>
      <rect x="44" y="10" width="12" height="65" rx="6" fill={color} />
      <polygon points="30,65 50,92 70,65" fill={color} />
      <rect x="47" y="17" width="4" height="55" rx="2" fill={light(0.2)} />
    </g>
  ),
  'pijl-bocht': (color) => (
    <g>
      <path d="M15 80 Q15 30 62 30" stroke={color} strokeWidth="10" strokeLinecap="round" fill="none" />
      <polygon points="48,14 75,30 48,46" fill={color} />
      <path d="M18 76 Q18 34 58 32" stroke={light(0.2)} strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  ),
  looplijn: (color) => (
    <g>
      <path d="M10 70 Q30 30 50 50 T88 30" stroke={color} strokeWidth="7" strokeDasharray="10 7" strokeLinecap="round" fill="none" />
      <polygon points="72,16 92,28 76,44" fill={color} />
    </g>
  ),
  dopje: (color) => (
    <g>
      <ellipse cx="50" cy="82" rx="26" ry="5" fill={dark(0.1)} />
      <circle cx="50" cy="50" r="32" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="20" fill={dark(0.15)} />
      <circle cx="50" cy="50" r="6" fill={dark(0.3)} />
      <path d="M28 34 Q50 22 72 34" stroke={light(0.25)} strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  ),
  dumbbell: (color) => (
    <g>
      <rect x="30" y="45" width="40" height="10" rx="5" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <rect x="10" y="28" width="16" height="44" rx="5" fill={color} {...OUTLINE_PROPS} />
      <rect x="13" y="32" width="10" height="6" rx="2" fill={light(0.2)} />
      <rect x="74" y="28" width="16" height="44" rx="5" fill={color} {...OUTLINE_PROPS} />
      <rect x="77" y="32" width="10" height="6" rx="2" fill={light(0.2)} />
      <rect x="33" y="47" width="34" height="3" rx="1" fill={light(0.15)} />
    </g>
  ),
  kettlebell: (color) => (
    <g>
      <ellipse cx="50" cy="90" rx="26" ry="5" fill={dark(0.12)} />
      <path d="M32 32 Q32 8 50 8 Q68 8 68 32" stroke={dark(0.35)} strokeWidth="8" strokeLinecap="round" fill="none" />
      <circle cx="50" cy="60" r="30" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="38" cy="48" rx="10" ry="7" fill={light(0.25)} transform="rotate(-30 38 48)" />
      <ellipse cx="50" cy="85" rx="20" ry="5" fill={dark(0.15)} />
    </g>
  ),
  balansboard: (color) => (
    <g>
      <ellipse cx="50" cy="85" rx="30" ry="5" fill={dark(0.1)} />
      <polygon points="50,48 32,82 68,82" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <rect x="8" y="34" width="84" height="14" rx="7" fill={color} {...OUTLINE_PROPS} />
      <rect x="12" y="37" width="76" height="4" rx="2" fill={light(0.25)} />
      <circle cx="25" cy="41" r="2" fill={dark(0.2)} />
      <circle cx="50" cy="41" r="2" fill={dark(0.2)} />
      <circle cx="75" cy="41" r="2" fill={dark(0.2)} />
    </g>
  ),
  ehbo: (color) => (
    <g>
      <path d="M35 25 L35 14 L65 14 L65 25" stroke={dark(0.35)} strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="15" y="25" width="70" height="58" rx="8" fill={color} {...OUTLINE_PROPS} />
      <rect x="44" y="38" width="12" height="32" rx="2" fill="white" />
      <rect x="34" y="48" width="32" height="12" rx="2" fill="white" />
      <rect x="19" y="29" width="62" height="5" rx="2" fill={light(0.15)} />
      <rect x="42" y="25" width="16" height="6" rx="2" fill={dark(0.25)} />
    </g>
  ),
  ballenrek: (color) => (
    <g>
      <rect x="12" y="18" width="6" height="72" rx="2" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <rect x="82" y="18" width="6" height="72" rx="2" fill={dark(0.35)} {...OUTLINE_PROPS} />
      <rect x="12" y="33" width="76" height="5" rx="2" fill={dark(0.3)} />
      <rect x="12" y="58" width="76" height="5" rx="2" fill={dark(0.3)} />
      <circle cx="32" cy="22" r="10" fill={color} {...OUTLINE_PROPS} />
      <circle cx="58" cy="22" r="10" fill={color} {...OUTLINE_PROPS} />
      <circle cx="38" cy="48" r="10" fill={color} {...OUTLINE_PROPS} />
      <circle cx="64" cy="48" r="10" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="29" cy="19" rx="3" ry="2" fill={light(0.3)} />
      <ellipse cx="55" cy="19" rx="3" ry="2" fill={light(0.3)} />
      <ellipse cx="35" cy="45" rx="3" ry="2" fill={light(0.3)} />
      <ellipse cx="61" cy="45" rx="3" ry="2" fill={light(0.3)} />
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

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
