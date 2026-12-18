import React from 'react';

/**
 * SVG glyph system for plattegrond materials.
 *
 * Two rendering modes:
 * - 'footprint': drawn to scale in meters (banken, kasten, matten)
 * - 'symbol': drawn as a cartographic symbol at a fixed visual size (pionnen, ballen, shuttles)
 *
 * All glyphs are drawn in a canonical 100x100 viewBox and scaled by the caller.
 * Footprint glyphs fill the entire 100x100 box (representing the item's real dimensions).
 * Symbol glyphs draw within the box with padding for visual clarity.
 */

const GLYPH_STROKE = 'rgba(24, 53, 47, 0.85)';
const GLYPH_STROKE_WIDTH = 2.5;

// ---------------------------------------------------------------------------
// Footprint glyphs — drawn to fill the 100x100 box (real-world scale)
// ---------------------------------------------------------------------------

const FootprintGlyphs = {
  bench: (color) => (
    <>
      <rect x="2" y="30" width="96" height="22" rx="4" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <rect x="6" y="56" width="88" height="8" rx="2" fill="rgba(255,255,255,0.35)" />
      <rect x="10" y="68" width="6" height="28" rx="2" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <rect x="84" y="68" width="6" height="28" rx="2" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <rect x="35" y="68" width="6" height="28" rx="2" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <rect x="59" y="68" width="6" height="28" rx="2" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
    </>
  ),
  mat: (color) => (
    <>
      <rect x="2" y="2" width="96" height="96" rx="6" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="10" y1="35" x2="90" y2="35" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" />
      <line x1="10" y1="65" x2="90" y2="65" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  box: (color) => (
    <>
      <rect x="5" y="5" width="90" height="90" rx="4" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="5" y1="35" x2="95" y2="35" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="5" y1="65" x2="95" y2="65" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <rect x="20" y="12" width="60" height="8" rx="2" fill="rgba(255,255,255,0.3)" />
    </>
  ),
  vault: (color) => (
    <>
      <path d="M10 40 Q50 10 90 40 L85 70 L15 70 Z" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinejoin="round" />
      <rect x="20" y="70" width="8" height="25" rx="2" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <rect x="72" y="70" width="8" height="25" rx="2" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="20" y1="50" x2="80" y2="50" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
    </>
  ),
  board: (color) => (
    <>
      <path d="M10 90 Q40 40 90 10 L95 25 Q50 55 25 95 Z" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinejoin="round" />
      <line x1="30" y1="70" x2="70" y2="30" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  trampoline: (color) => (
    <>
      <rect x="5" y="20" width="90" height="50" rx="12" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <rect x="15" y="28" width="70" height="34" rx="8" fill="rgba(255,255,255,0.3)" stroke="rgba(24,53,47,0.4)" strokeWidth="1.5" />
      <line x1="15" y1="75" x2="15" y2="95" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="85" y1="75" x2="85" y2="95" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="35" y1="72" x2="35" y2="92" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="65" y1="72" x2="65" y2="92" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
    </>
  ),
  rope: (color) => (
    <>
      <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="8" />
      <circle cx="50" cy="50" r="40" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" strokeDasharray="4 4" />
    </>
  ),
  rings: (color) => (
    <>
      <line x1="30" y1="5" x2="30" y2="35" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="70" y1="5" x2="70" y2="35" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <circle cx="30" cy="55" r="18" fill="none" stroke={color} strokeWidth="6" />
      <circle cx="30" cy="55" r="18" fill="none" stroke={GLYPH_STROKE} strokeWidth="1.5" />
      <circle cx="70" cy="55" r="18" fill="none" stroke={color} strokeWidth="6" />
      <circle cx="70" cy="55" r="18" fill="none" stroke={GLYPH_STROKE} strokeWidth="1.5" />
    </>
  ),
  ladder: (color) => (
    <>
      <line x1="25" y1="5" x2="25" y2="95" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <line x1="75" y1="5" x2="75" y2="95" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <line x1="25" y1="20" x2="75" y2="20" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <line x1="25" y1="40" x2="75" y2="40" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <line x1="25" y1="60" x2="75" y2="60" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <line x1="25" y1="80" x2="75" y2="80" stroke={color} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  bar: (color) => (
    <>
      <line x1="5" y1="30" x2="95" y2="30" stroke={color} strokeWidth="8" strokeLinecap="round" />
      <line x1="20" y1="30" x2="20" y2="90" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="80" y1="30" x2="80" y2="90" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
    </>
  ),
  goal: (color) => (
    <>
      <path d="M10 90 L10 20 L90 20 L90 90" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="10" y1="90" x2="90" y2="90" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <line x1="30" y1="20" x2="30" y2="90" stroke="rgba(24,53,47,0.3)" strokeWidth="1.5" />
      <line x1="50" y1="20" x2="50" y2="90" stroke="rgba(24,53,47,0.3)" strokeWidth="1.5" />
      <line x1="70" y1="20" x2="70" y2="90" stroke="rgba(24,53,47,0.3)" strokeWidth="1.5" />
      <line x1="10" y1="45" x2="90" y2="45" stroke="rgba(24,53,47,0.3)" strokeWidth="1.5" />
      <line x1="10" y1="70" x2="90" y2="70" stroke="rgba(24,53,47,0.3)" strokeWidth="1.5" />
    </>
  ),
  net: (color) => (
    <>
      <line x1="5" y1="50" x2="95" y2="50" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <line x1="15" y1="10" x2="15" y2="90" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="85" y1="10" x2="85" y2="90" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="15" y1="25" x2="85" y2="25" stroke="rgba(24,53,47,0.3)" strokeWidth="1.5" />
      <line x1="15" y1="75" x2="85" y2="75" stroke="rgba(24,53,47,0.3)" strokeWidth="1.5" />
      <line x1="35" y1="10" x2="35" y2="90" stroke="rgba(24,53,47,0.2)" strokeWidth="1" />
      <line x1="50" y1="10" x2="50" y2="90" stroke="rgba(24,53,47,0.2)" strokeWidth="1" />
      <line x1="65" y1="10" x2="65" y2="90" stroke="rgba(24,53,47,0.2)" strokeWidth="1" />
    </>
  ),
  stick: (color) => (
    <>
      <line x1="10" y1="90" x2="85" y2="15" stroke={color} strokeWidth="8" strokeLinecap="round" />
      <path d="M5 95 L15 85 L25 95" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  tape: (color) => (
    <>
      <line x1="5" y1="50" x2="95" y2="50" stroke={color} strokeWidth="6" strokeLinecap="round" strokeDasharray="10 6" />
    </>
  ),
  cart: (color) => (
    <>
      <rect x="10" y="15" width="80" height="50" rx="4" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <circle cx="30" cy="80" r="10" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <circle cx="70" cy="80" r="10" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="20" y1="30" x2="80" y2="30" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
      <line x1="20" y1="45" x2="80" y2="45" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
    </>
  ),
  cabinet: (color) => (
    <>
      <rect x="10" y="5" width="80" height="90" rx="4" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="50" y1="5" x2="50" y2="95" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <circle cx="42" cy="50" r="3" fill={GLYPH_STROKE} />
      <circle cx="58" cy="50" r="3" fill={GLYPH_STROKE} />
    </>
  ),
  rack: (color) => (
    <>
      <line x1="20" y1="90" x2="20" y2="20" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="80" y1="90" x2="80" y2="20" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="20" y1="90" x2="80" y2="90" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <circle cx="50" cy="30" r="15" fill="none" stroke={color} strokeWidth="6" />
      <circle cx="50" cy="60" r="15" fill="none" stroke={color} strokeWidth="6" />
    </>
  ),
  whiteboard: (color) => (
    <>
      <rect x="5" y="10" width="90" height="60" rx="4" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="25" y1="70" x2="25" y2="95" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="75" y1="70" x2="75" y2="95" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="15" y1="25" x2="60" y2="25" stroke="rgba(24,53,47,0.3)" strokeWidth="2" strokeLinecap="round" />
      <line x1="15" y1="40" x2="70" y2="40" stroke="rgba(24,53,47,0.3)" strokeWidth="2" strokeLinecap="round" />
      <line x1="15" y1="55" x2="50" y2="55" stroke="rgba(24,53,47,0.3)" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  tray: (color) => (
    <>
      <rect x="5" y="25" width="90" height="50" rx="6" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <ellipse cx="50" cy="50" rx="30" ry="15" fill="rgba(255,255,255,0.3)" />
    </>
  ),
  scoreboard: (color) => (
    <>
      <rect x="5" y="10" width="90" height="55" rx="4" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <rect x="15" y="20" width="30" height="20" rx="2" fill="rgba(255,255,255,0.2)" />
      <rect x="55" y="20" width="30" height="20" rx="2" fill="rgba(255,255,255,0.2)" />
      <line x1="30" y1="65" x2="30" y2="95" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
      <line x1="70" y1="65" x2="70" y2="95" stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinecap="round" />
    </>
  ),
};

// ---------------------------------------------------------------------------
// Symbol glyphs — drawn within 100x100 box with padding, fixed visual size
// ---------------------------------------------------------------------------

const SymbolGlyphs = {
  ball: (color) => (
    <>
      <circle cx="50" cy="50" r="38" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <path d="M18 38 Q50 50 82 38" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" strokeLinecap="round" />
      <path d="M25 70 Q50 55 75 70" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  basketball: (color) => (
    <>
      <circle cx="50" cy="50" r="38" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="12" y1="50" x2="88" y2="50" stroke={GLYPH_STROKE} strokeWidth="2" />
      <line x1="50" y1="12" x2="50" y2="88" stroke={GLYPH_STROKE} strokeWidth="2" />
      <path d="M25 20 Q35 50 25 80" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" />
      <path d="M75 20 Q65 50 75 80" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" />
    </>
  ),
  soccerball: (color) => (
    <>
      <circle cx="50" cy="50" r="38" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <polygon points="50,35 60,42 56,55 44,55 40,42" fill="rgba(255,255,255,0.5)" stroke={GLYPH_STROKE} strokeWidth="1.5" />
      <line x1="50" y1="35" x2="50" y2="15" stroke={GLYPH_STROKE} strokeWidth="1.5" />
      <line x1="60" y1="42" x2="80" y2="35" stroke={GLYPH_STROKE} strokeWidth="1.5" />
      <line x1="56" y1="55" x2="70" y2="75" stroke={GLYPH_STROKE} strokeWidth="1.5" />
      <line x1="44" y1="55" x2="30" y2="75" stroke={GLYPH_STROKE} strokeWidth="1.5" />
      <line x1="40" y1="42" x2="20" y2="35" stroke={GLYPH_STROKE} strokeWidth="1.5" />
    </>
  ),
  volleyball: (color) => (
    <>
      <circle cx="50" cy="50" r="38" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <path d="M30 15 Q45 50 35 85" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="3" strokeLinecap="round" />
      <path d="M70 20 Q50 45 65 80" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="3" strokeLinecap="round" />
      <path d="M15 50 Q50 40 85 55" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  handball: (color) => (
    <>
      <circle cx="50" cy="50" r="38" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <path d="M25 30 Q50 35 75 30" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" strokeLinecap="round" />
      <path d="M28 70 Q50 62 72 70" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" strokeLinecap="round" />
      <path d="M50 15 Q55 50 50 85" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  korfball: (color) => (
    <>
      <circle cx="50" cy="50" r="38" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="20" y1="38" x2="80" y2="38" stroke={GLYPH_STROKE} strokeWidth="2" />
      <path d="M25 68 Q50 58 75 68" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" strokeLinecap="round" />
      <path d="M30 20 Q50 30 70 20" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  hockeyball: (color) => (
    <>
      <circle cx="50" cy="50" r="32" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <circle cx="42" cy="42" r="5" fill="rgba(255,255,255,0.6)" />
      <circle cx="58" cy="58" r="3" fill="rgba(255,255,255,0.4)" />
    </>
  ),
  tennisball: (color) => (
    <>
      <circle cx="50" cy="50" r="38" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <path d="M25 15 Q15 50 25 85" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="4" strokeLinecap="round" />
      <path d="M75 15 Q85 50 75 85" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  medicineball: (color) => (
    <>
      <circle cx="50" cy="50" r="38" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <rect x="30" y="30" width="40" height="40" rx="4" fill="rgba(255,255,255,0.15)" stroke={GLYPH_STROKE} strokeWidth="1.5" />
      <line x1="30" y1="50" x2="70" y2="50" stroke={GLYPH_STROKE} strokeWidth="1.5" />
      <line x1="50" y1="30" x2="50" y2="70" stroke={GLYPH_STROKE} strokeWidth="1.5" />
    </>
  ),
  'oval-ball': (color) => (
    <ellipse cx="50" cy="50" rx="40" ry="25" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} transform="rotate(-20 50 50)" />
  ),
  ring: (color) => (
    <>
      <circle cx="50" cy="50" r="35" fill="none" stroke={color} strokeWidth="12" />
      <circle cx="50" cy="50" r="35" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" />
      <circle cx="50" cy="50" r="18" fill="rgba(255,255,255,0.9)" stroke={GLYPH_STROKE} strokeWidth="1.5" />
    </>
  ),
  disc: (color) => (
    <ellipse cx="50" cy="50" rx="40" ry="18" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
  ),
  cone: (color) => (
    <>
      <path d="M50 10 L80 85 L20 85 Z" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinejoin="round" />
      <rect x="15" y="85" width="70" height="8" rx="2" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="35" y1="50" x2="65" y2="50" stroke="rgba(255,255,255,0.5)" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  marker: (color) => (
    <>
      <circle cx="50" cy="65" r="25" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <rect x="40" y="15" width="20" height="30" rx="4" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
    </>
  ),
  bag: (color) => (
    <rect x="25" y="25" width="50" height="55" rx="8" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
  ),
  blocks: (color) => (
    <>
      <rect x="15" y="50" width="30" height="30" rx="4" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <rect x="55" y="20" width="30" height="30" rx="4" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
    </>
  ),
  juggle: (color) => (
    <>
      <circle cx="30" cy="65" r="15" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <circle cx="70" cy="65" r="15" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <circle cx="50" cy="30" r="15" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
    </>
  ),
  bib: (color) => (
    <path d="M30 15 L70 15 L65 85 L35 85 Z" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinejoin="round" />
  ),
  base: (color) => (
    <rect x="20" y="20" width="60" height="60" rx="4" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} transform="rotate(45 50 50)" />
  ),
  shuttle: (color) => (
    <>
      <circle cx="50" cy="75" r="12" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <path d="M50 15 L50 63 M35 25 L50 45 L65 25" fill="none" stroke={GLYPH_STROKE} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M38 20 L50 35 L62 20" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  timer: (color) => (
    <>
      <circle cx="50" cy="60" r="30" fill="none" stroke={color} strokeWidth="6" />
      <circle cx="50" cy="60" r="30" fill="none" stroke={GLYPH_STROKE} strokeWidth="2" />
      <line x1="50" y1="30" x2="50" y2="15" stroke={GLYPH_STROKE} strokeWidth="4" strokeLinecap="round" />
      <line x1="50" y1="60" x2="65" y2="45" stroke={GLYPH_STROKE} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  pump: (color) => (
    <>
      <rect x="35" y="25" width="30" height="50" rx="6" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="50" y1="25" x2="50" y2="10" stroke={GLYPH_STROKE} strokeWidth="4" strokeLinecap="round" />
      <line x1="65" y1="35" x2="85" y2="35" stroke={GLYPH_STROKE} strokeWidth="4" strokeLinecap="round" />
      <rect x="40" y="80" width="20" height="10" rx="2" fill={GLYPH_STROKE} />
    </>
  ),
  whistle: (color) => (
    <>
      <path d="M20 60 Q20 40 40 40 L60 40 L60 70 L40 70 Q20 70 20 60 Z" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} strokeLinejoin="round" />
      <circle cx="75" cy="50" r="12" fill="none" stroke={GLYPH_STROKE} strokeWidth="4" />
      <circle cx="75" cy="50" r="12" fill="none" stroke={color} strokeWidth="2" />
    </>
  ),
  racket: (color) => (
    <>
      <ellipse cx="60" cy="35" rx="25" ry="30" fill="none" stroke={color} strokeWidth="5" />
      <ellipse cx="60" cy="35" rx="25" ry="30" fill="none" stroke={GLYPH_STROKE} strokeWidth="1.5" />
      <line x1="45" y1="55" x2="20" y2="90" stroke={GLYPH_STROKE} strokeWidth="6" strokeLinecap="round" />
      <line x1="45" y1="20" x2="45" y2="50" stroke="rgba(24,53,47,0.3)" strokeWidth="1" />
      <line x1="60" y1="10" x2="60" y2="60" stroke="rgba(24,53,47,0.3)" strokeWidth="1" />
      <line x1="75" y1="20" x2="75" y2="50" stroke="rgba(24,53,47,0.3)" strokeWidth="1" />
      <line x1="38" y1="35" x2="82" y2="35" stroke="rgba(24,53,47,0.3)" strokeWidth="1" />
    </>
  ),
  paddle: (color) => (
    <>
      <circle cx="55" cy="35" r="22" fill={color} stroke={GLYPH_STROKE} strokeWidth={GLYPH_STROKE_WIDTH} />
      <line x1="42" y1="52" x2="20" y2="90" stroke={GLYPH_STROKE} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Renders an SVG glyph for an inventory item.
 *
 * @param {object} item - Inventory item with imageKey, color, renderMode
 * @param {object} props - { x, y, width, height, rotation } in SVG units (meters)
 */
export const ItemGlyphSVG = ({ item, x = 0, y = 0, width = 1, height = 1, rotation = 0 }) => {
  if (!item) return null;

  const color = item.color || '#9ca3af';
  const key = item.imageKey || 'ball';
  const isFootprint = item.renderMode === 'footprint';

  const glyphs = isFootprint ? FootprintGlyphs : SymbolGlyphs;
  const renderGlyph = glyphs[key] || glyphs.ball || SymbolGlyphs.ball;

  // For footprints: scale the 100x100 glyph to the actual meter dimensions
  // For symbols: the caller passes the desired symbol size as width/height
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

  const color = item.color || '#9ca3af';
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
