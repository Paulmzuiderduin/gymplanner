import { getGlyphTransform, getGlyphViewBox } from './glyphMetadata.js';

/**
 * String-based SVG glyph generators for PDF/PNG export.
 *
 * BOVENAANZICHT (top-down view) — alle glyphs van bovenaf gezien,
 * alsof je recht naar beneden kijkt op de vloer.
 * GEEN schaduwen, GEEN 3D-effecten — puur flat design.
 *
 * Spiegelt de JSX glyphs in svgGlyphs.jsx maar retourneert ruwe SVG-strings.
 * All glyphs use a canonical 100x100 viewBox.
 */

// Dunne omtreklijn voor definitie
const OL = 'rgba(0,0,0,0.25)';
// Detaillijn binnen een glyph
const DT = 'rgba(0,0,0,0.25)';
// Lichte detaillijn op donkere kleuren
const DL = 'rgba(255,255,255,0.5)';

// ---------------------------------------------------------------------------
// Footprint glyphs — BOVENAANZICHT van echte afmetingen
// ---------------------------------------------------------------------------

const FootprintStrings = {
  bench: (c) => `
    <rect x="2" y="2" width="96" height="96" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="0" y="8" width="4" height="84" rx="1" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="96" y="8" width="4" height="84" rx="1" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="48" y="4" width="4" height="92" rx="1" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`,
  mat: (c) => `
    <rect x="4" y="4" width="92" height="92" rx="6" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="12" y="12" width="76" height="76" rx="4" fill="none" stroke="${DT}" stroke-width="1.5"/>`,
  box: (c) => `
    <rect x="8" y="8" width="84" height="84" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="8" y1="50" x2="92" y2="50" stroke="${DT}" stroke-width="2"/>
    <rect x="40" y="44" width="20" height="6" rx="2" fill="${DT}"/>`,
  vault: (c) => `
    <path d="M20 20 L80 20 Q92 20 92 35 L92 65 Q92 80 80 80 L20 80 Q8 80 8 65 L8 35 Q8 20 20 20 Z" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="30" y1="20" x2="30" y2="80" stroke="${DT}" stroke-width="1.5"/>
    <line x1="70" y1="20" x2="70" y2="80" stroke="${DT}" stroke-width="1.5"/>`,
  board: (c) => `
    <rect x="10" y="20" width="80" height="60" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="10" y1="36" x2="90" y2="36" stroke="${DT}" stroke-width="2"/>
    <line x1="25" y1="48" x2="75" y2="48" stroke="${DT}" stroke-width="1.5"/>
    <line x1="25" y1="60" x2="75" y2="60" stroke="${DT}" stroke-width="1.5"/>
    <line x1="25" y1="72" x2="75" y2="72" stroke="${DT}" stroke-width="1.5"/>`,
  trampoline: (c) => `
    <rect x="4" y="16" width="92" height="68" rx="8" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="16" y="28" width="68" height="44" rx="4" fill="none" stroke="${DT}" stroke-width="2"/>
    <line x1="16" y1="50" x2="84" y2="50" stroke="${DT}" stroke-width="1" stroke-dasharray="4 4"/>
    <line x1="50" y1="28" x2="50" y2="72" stroke="${DT}" stroke-width="1" stroke-dasharray="4 4"/>`,
  rope: (c) => `
    <circle cx="50" cy="50" r="20" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="10" fill="none" stroke="${DL}" stroke-width="2"/>
    <circle cx="50" cy="50" r="4" fill="${DT}"/>`,
  'jump-rope': (c) => `
    <path d="M25 15 Q25 85 50 85 Q75 85 75 15" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <rect x="18" y="5" width="14" height="16" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="68" y="5" width="14" height="16" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`,
  'tug-rope': (c) => `
    <rect x="0" y="0" width="100" height="100" rx="50" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`,
  'elastic-band': (c) => `
    <rect x="0" y="0" width="100" height="100" rx="50" fill="${c}" opacity="0.85" stroke="${OL}" stroke-width="1.5"/>`,
  rings: (c) => `
    <circle cx="28" cy="50" r="18" fill="none" stroke="${c}" stroke-width="7"/>
    <circle cx="28" cy="50" r="18" fill="none" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="72" cy="50" r="18" fill="none" stroke="${c}" stroke-width="7"/>
    <circle cx="72" cy="50" r="18" fill="none" stroke="${OL}" stroke-width="1.5"/>
    <line x1="28" y1="32" x2="50" y2="10" stroke="${DT}" stroke-width="2"/>
    <line x1="72" y1="32" x2="50" y2="10" stroke="${DT}" stroke-width="2"/>`,
  ladder: (c) => `
    <rect x="0" y="0" width="12" height="100" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="88" y="0" width="12" height="100" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="12" y="18" width="76" height="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="12" y="38" width="76" height="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="12" y="58" width="76" height="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="12" y="78" width="76" height="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`,
  bar: (c) => `
    <rect x="4" y="44" width="92" height="12" rx="6" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="10" y="30" width="10" height="40" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="80" y="30" width="10" height="40" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`,
  goal: (c) => `
    <path d="M12 88 L12 12 L88 12 L88 88" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 88 L12 12 L88 12 L88 88" fill="none" stroke="${OL}" stroke-width="1.5"/>
    <line x1="20" y1="80" x2="20" y2="20" stroke="${DT}" stroke-width="1" stroke-dasharray="3 3"/>
    <line x1="35" y1="80" x2="35" y2="20" stroke="${DT}" stroke-width="1" stroke-dasharray="3 3"/>
    <line x1="50" y1="80" x2="50" y2="20" stroke="${DT}" stroke-width="1" stroke-dasharray="3 3"/>
    <line x1="65" y1="80" x2="65" y2="20" stroke="${DT}" stroke-width="1" stroke-dasharray="3 3"/>
    <line x1="80" y1="80" x2="80" y2="20" stroke="${DT}" stroke-width="1" stroke-dasharray="3 3"/>`,
  net: (c) => `
    <rect x="2" y="44" width="96" height="12" rx="2" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="0" y="0" width="2" height="100" rx="1" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="98" y="0" width="2" height="100" rx="1" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="25" y1="44" x2="25" y2="56" stroke="${DL}" stroke-width="1"/>
    <line x1="40" y1="44" x2="40" y2="56" stroke="${DL}" stroke-width="1"/>
    <line x1="55" y1="44" x2="55" y2="56" stroke="${DL}" stroke-width="1"/>
    <line x1="70" y1="44" x2="70" y2="56" stroke="${DL}" stroke-width="1"/>`,
  stick: (c) => `
    <path d="M15 15 L15 70 Q15 85 30 85 L85 85" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M15 15 L15 70 Q15 85 30 85 L85 85" stroke="${OL}" stroke-width="1.5" fill="none"/>`,
  'floorball-stick': (c) => `
    <line x1="30" y1="8" x2="55" y2="65" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
    <path d="M55 65 Q58 82 75 88 Q88 92 92 82" stroke="${c}" stroke-width="9" stroke-linecap="round" fill="none"/>
    <line x1="30" y1="8" x2="55" y2="65" stroke="${OL}" stroke-width="1.5"/>`,
  'relay-baton': (c) => `
    <rect x="10" y="40" width="80" height="20" rx="10" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="30" y1="40" x2="30" y2="60" stroke="${DT}" stroke-width="2"/>
    <line x1="70" y1="40" x2="70" y2="60" stroke="${DT}" stroke-width="2"/>`,
  bat: (c) => `
    <path d="M8 42 Q8 38 14 36 L50 28 Q80 20 92 32 Q98 40 92 50 Q85 60 70 64 L20 72 Q10 74 8 66 Z" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="14" y1="44" x2="22" y2="42" stroke="${DT}" stroke-width="3"/>
    <line x1="18" y1="52" x2="26" y2="50" stroke="${DT}" stroke-width="3"/>
    <line x1="22" y1="60" x2="30" y2="58" stroke="${DT}" stroke-width="3"/>`,
  'measuring-stick': (c) => `
    <rect x="2" y="2" width="96" height="96" rx="2" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="20" y1="2" x2="20" y2="30" stroke="${DT}" stroke-width="1.5"/>
    <line x1="36" y1="2" x2="36" y2="40" stroke="${DT}" stroke-width="1.5"/>
    <line x1="52" y1="2" x2="52" y2="30" stroke="${DT}" stroke-width="1.5"/>
    <line x1="68" y1="2" x2="68" y2="40" stroke="${DT}" stroke-width="1.5"/>
    <line x1="84" y1="2" x2="84" y2="30" stroke="${DT}" stroke-width="1.5"/>`,
  tape: (c) => `
    <rect x="2" y="2" width="96" height="96" rx="3" fill="${c}" opacity="0.85"/>
    <rect x="2" y="2" width="96" height="96" rx="3" fill="none" stroke="${OL}" stroke-width="1" stroke-dasharray="8 6"/>`,
  cart: (c) => `
    <rect x="12" y="16" width="76" height="68" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="12" cy="16" r="7" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="88" cy="16" r="7" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="12" cy="84" r="7" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="88" cy="84" r="7" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="50" y1="16" x2="50" y2="84" stroke="${DT}" stroke-width="1.5"/>`,
  cabinet: (c) => `
    <rect x="14" y="6" width="72" height="88" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="50" y1="6" x2="50" y2="94" stroke="${DT}" stroke-width="2"/>
    <circle cx="42" cy="50" r="3" fill="${DT}"/>
    <circle cx="58" cy="50" r="3" fill="${DT}"/>`,
  rack: (c) => `
    <rect x="14" y="10" width="72" height="80" rx="3" fill="none" stroke="${c}" stroke-width="7"/>
    <rect x="14" y="10" width="72" height="80" rx="3" fill="none" stroke="${OL}" stroke-width="1.5"/>
    <line x1="14" y1="50" x2="86" y2="50" stroke="${c}" stroke-width="5"/>`,
  whiteboard: (c) => `
    <rect x="6" y="42" width="88" height="16" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="20" cy="66" r="6" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="80" cy="66" r="6" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="20" y1="58" x2="20" y2="42" stroke="${DT}" stroke-width="2"/>
    <line x1="80" y1="58" x2="80" y2="42" stroke="${DT}" stroke-width="2"/>`,
  tray: (c) => `
    <rect x="10" y="20" width="80" height="60" rx="6" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="20" y="30" width="60" height="40" rx="4" fill="none" stroke="${DT}" stroke-width="1.5"/>`,
  scoreboard: (c) => `
    <circle cx="50" cy="80" r="10" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="14" y="8" width="72" height="52" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="22" y="16" width="24" height="36" rx="2" fill="${DT}"/>
    <rect x="54" y="16" width="24" height="36" rx="2" fill="${DT}"/>
    <line x1="50" y1="60" x2="50" y2="72" stroke="${DT}" stroke-width="3"/>`,
  airtrack: (c) => `
    <rect x="4" y="28" width="92" height="44" rx="8" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="27" y1="28" x2="27" y2="72" stroke="${DT}" stroke-width="2"/>
    <line x1="50" y1="28" x2="50" y2="72" stroke="${DT}" stroke-width="2"/>
    <line x1="73" y1="28" x2="73" y2="72" stroke="${DT}" stroke-width="2"/>
    <circle cx="92" cy="50" r="4" fill="${DT}"/>`,
  brug: (c) => `
    <path d="M8 30 Q50 20 92 30 L92 70 Q50 80 8 70 Z" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="30" y1="26" x2="30" y2="74" stroke="${DT}" stroke-width="1.5"/>
    <line x1="50" y1="24" x2="50" y2="76" stroke="${DT}" stroke-width="1.5"/>
    <line x1="70" y1="26" x2="70" y2="74" stroke="${DT}" stroke-width="1.5"/>`,
  balansbalk: (c) => `
    <rect x="4" y="40" width="92" height="20" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="14" y="30" width="10" height="40" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="76" y="30" width="10" height="40" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="4" y1="50" x2="96" y2="50" stroke="${DT}" stroke-width="1"/>`,
  korfpaal: (c) => `
    <circle cx="30" cy="50" r="10" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="38" y="34" width="52" height="32" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <ellipse cx="64" cy="50" rx="18" ry="12" fill="none" stroke="${DL}" stroke-width="2"/>
    <line x1="50" y1="34" x2="50" y2="66" stroke="${DT}" stroke-width="1"/>
    <line x1="64" y1="34" x2="64" y2="66" stroke="${DT}" stroke-width="1"/>
    <line x1="78" y1="34" x2="78" y2="66" stroke="${DT}" stroke-width="1"/>`,
  plinth: (c) => `
    <rect x="6" y="30" width="88" height="40" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="6" y1="50" x2="94" y2="50" stroke="${DT}" stroke-width="2"/>`,
  'box-part': (c) => `
    <rect x="18" y="22" width="64" height="56" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="42" y="46" width="16" height="8" rx="2" fill="${DT}"/>`,
  'lijn-recht': (c) => `
    <rect x="4" y="45" width="92" height="10" rx="5" fill="${c}"/>`,
  'lijn-gestippeld': (c) => `
    <rect x="4" y="45" width="92" height="10" rx="5" fill="${c}" opacity="0.9"/>
    <rect x="4" y="45" width="92" height="10" rx="5" fill="none" stroke="${OL}" stroke-width="1.5" stroke-dasharray="10 8"/>`,
  'lijn-pijl': (c) => `
    <rect x="4" y="45" width="70" height="10" rx="5" fill="${c}"/>
    <polygon points="68,35 96,50 68,65" fill="${c}"/>`,
};

// ---------------------------------------------------------------------------
// Symbol glyphs — BOVENAANZICHT iconen op vast formaat
// ---------------------------------------------------------------------------

const SymbolStrings = {
  ball: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <path d="M20 35 Q50 45 80 35" stroke="${DT}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M25 68 Q50 58 75 68" stroke="${DT}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  basketball: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="14" y1="50" x2="86" y2="50" stroke="${DT}" stroke-width="3"/>
    <line x1="50" y1="14" x2="50" y2="86" stroke="${DT}" stroke-width="3"/>
    <path d="M28 22 Q38 50 28 78" stroke="${DT}" stroke-width="3" fill="none"/>
    <path d="M72 22 Q62 50 72 78" stroke="${DT}" stroke-width="3" fill="none"/>`,
  soccerball: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <polygon points="50,38 60,45 56,58 44,58 40,45" fill="${DT}"/>
    <line x1="50" y1="38" x2="50" y2="16" stroke="${DT}" stroke-width="2.5"/>
    <line x1="60" y1="45" x2="80" y2="36" stroke="${DT}" stroke-width="2.5"/>
    <line x1="56" y1="58" x2="68" y2="78" stroke="${DT}" stroke-width="2.5"/>
    <line x1="44" y1="58" x2="32" y2="78" stroke="${DT}" stroke-width="2.5"/>
    <line x1="40" y1="45" x2="20" y2="36" stroke="${DT}" stroke-width="2.5"/>`,
  volleyball: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <path d="M32 18 Q45 50 35 82" stroke="${DT}" stroke-width="3" fill="none"/>
    <path d="M68 22 Q50 45 65 78" stroke="${DT}" stroke-width="3" fill="none"/>
    <path d="M18 50 Q50 42 82 55" stroke="${DT}" stroke-width="3" fill="none"/>`,
  handball: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <path d="M28 32 Q50 38 72 32" stroke="${DT}" stroke-width="3" fill="none"/>
    <path d="M30 68 Q50 60 70 68" stroke="${DT}" stroke-width="3" fill="none"/>
    <path d="M50 18 Q55 50 50 82" stroke="${DT}" stroke-width="3" fill="none"/>`,
  korfball: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="22" y1="40" x2="78" y2="40" stroke="${DT}" stroke-width="3"/>
    <path d="M28 65 Q50 55 72 65" stroke="${DT}" stroke-width="3" fill="none"/>
    <path d="M50 14 Q42 50 50 86" stroke="${DT}" stroke-width="2.5" fill="none"/>`,
  hockeyball: (c) => `
    <circle cx="50" cy="50" r="30" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="42" cy="42" r="3" fill="${DT}"/>
    <circle cx="58" cy="42" r="3" fill="${DT}"/>
    <circle cx="50" cy="58" r="3" fill="${DT}"/>
    <circle cx="38" cy="55" r="2.5" fill="${DT}"/>
    <circle cx="62" cy="55" r="2.5" fill="${DT}"/>`,
  tennisball: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <path d="M28 18 Q18 50 28 82" stroke="${DL}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M72 18 Q82 50 72 82" stroke="${DL}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  medicineball: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="30" y1="35" x2="70" y2="35" stroke="${DT}" stroke-width="3" stroke-linecap="round"/>
    <line x1="25" y1="50" x2="75" y2="50" stroke="${DT}" stroke-width="3" stroke-linecap="round"/>
    <line x1="30" y1="65" x2="70" y2="65" stroke="${DT}" stroke-width="3" stroke-linecap="round"/>`,
  'oval-ball': (c) => `
    <ellipse cx="50" cy="50" rx="40" ry="24" fill="${c}" stroke="${OL}" stroke-width="1.5" transform="rotate(-20 50 50)"/>
    <line x1="28" y1="42" x2="72" y2="58" stroke="${DT}" stroke-width="3" transform="rotate(-20 50 50)" stroke-linecap="round"/>`,
  ring: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="18" fill="white" stroke="${OL}" stroke-width="1.5"/>`,
  disc: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="24" fill="none" stroke="${DT}" stroke-width="2"/>
    <circle cx="50" cy="50" r="12" fill="none" stroke="${DT}" stroke-width="1.5"/>`,
  cone: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="20" fill="${c}" stroke="${DT}" stroke-width="2"/>
    <circle cx="50" cy="50" r="8" fill="${DT}"/>
    <circle cx="50" cy="50" r="28" fill="none" stroke="${DL}" stroke-width="4" stroke-dasharray="20 156"/>`,
  marker: (c) => `
    <circle cx="50" cy="50" r="24" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="12" fill="none" stroke="${DL}" stroke-width="2"/>`,
  bag: (c) => `
    <rect x="18" y="18" width="64" height="64" rx="16" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <path d="M35 30 Q50 22 65 30" stroke="${DT}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <line x1="50" y1="30" x2="50" y2="70" stroke="${DT}" stroke-width="1.5" stroke-dasharray="4 4"/>`,
  blocks: (c) => `
    <rect x="10" y="52" width="34" height="34" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="56" y="14" width="34" height="34" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`,
  juggle: (c) => `
    <circle cx="50" cy="25" r="16" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="28" cy="68" r="16" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="72" cy="68" r="16" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`,
  bib: (c) => `
    <path d="M30 12 L42 12 L42 22 L58 22 L58 12 L70 12 L66 88 L34 88 Z" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <path d="M42 22 Q50 30 58 22" stroke="${DT}" stroke-width="2.5" fill="none"/>
    <rect x="42" y="45" width="16" height="20" rx="2" fill="${DL}"/>`,
  base: (c) => `
    <polygon points="50,10 85,35 70,88 30,88 15,35" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <polygon points="50,20 75,38 64,78 36,78 25,38" fill="none" stroke="${DT}" stroke-width="1.5"/>`,
  shuttle: (c) => `
    <circle cx="50" cy="50" r="38" fill="${c}" opacity="0.35" stroke="${OL}" stroke-width="1.5"/>
    <line x1="50" y1="12" x2="50" y2="30" stroke="${DT}" stroke-width="1.5"/>
    <line x1="50" y1="70" x2="50" y2="88" stroke="${DT}" stroke-width="1.5"/>
    <line x1="12" y1="50" x2="30" y2="50" stroke="${DT}" stroke-width="1.5"/>
    <line x1="70" y1="50" x2="88" y2="50" stroke="${DT}" stroke-width="1.5"/>
    <line x1="23" y1="23" x2="36" y2="36" stroke="${DT}" stroke-width="1.5"/>
    <line x1="64" y1="64" x2="77" y2="77" stroke="${DT}" stroke-width="1.5"/>
    <line x1="77" y1="23" x2="64" y2="36" stroke="${DT}" stroke-width="1.5"/>
    <line x1="36" y1="64" x2="23" y2="77" stroke="${DT}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="16" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`,
  timer: (c) => `
    <rect x="42" y="6" width="16" height="10" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="56" r="32" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="56" r="24" fill="none" stroke="${DL}" stroke-width="2"/>
    <line x1="50" y1="56" x2="50" y2="38" stroke="${DT}" stroke-width="3" stroke-linecap="round"/>
    <line x1="50" y1="56" x2="62" y2="50" stroke="${DT}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="50" cy="56" r="3" fill="${DT}"/>`,
  pump: (c) => `
    <rect x="30" y="8" width="40" height="10" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="42" y="18" width="16" height="60" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="34" y="78" width="32" height="12" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="50" y1="18" x2="50" y2="78" stroke="${DT}" stroke-width="1.5"/>`,
  whistle: (c) => `
    <rect x="14" y="38" width="50" height="24" rx="10" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="72" cy="50" r="14" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="72" cy="50" r="6" fill="${DT}"/>
    <rect x="58" y="44" width="10" height="12" fill="${c}"/>`,
  racket: (c) => `
    <ellipse cx="58" cy="30" rx="24" ry="28" fill="${c}" opacity="0.3" stroke="${OL}" stroke-width="1.5"/>
    <line x1="46" y1="12" x2="46" y2="48" stroke="${DT}" stroke-width="1.5"/>
    <line x1="58" y1="6" x2="58" y2="54" stroke="${DT}" stroke-width="1.5"/>
    <line x1="70" y1="12" x2="70" y2="48" stroke="${DT}" stroke-width="1.5"/>
    <line x1="36" y1="30" x2="80" y2="30" stroke="${DT}" stroke-width="1.5"/>
    <line x1="44" y1="54" x2="24" y2="88" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`,
  paddle: (c) => `
    <circle cx="55" cy="32" r="24" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <line x1="40" y1="50" x2="22" y2="86" stroke="${c}" stroke-width="9" stroke-linecap="round"/>
    <line x1="40" y1="50" x2="22" y2="86" stroke="${OL}" stroke-width="1.5"/>`,
  'table-tennis-ball': (c) => `
    <circle cx="50" cy="50" r="30" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <path d="M25 35 Q50 50 75 35" stroke="${DT}" stroke-width="2" fill="none"/>
    <path d="M25 65 Q50 50 75 65" stroke="${DT}" stroke-width="2" fill="none"/>`,
  softball: (c) => `
    <circle cx="50" cy="50" r="34" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <path d="M30 30 Q50 38 70 30" stroke="${DT}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M30 70 Q50 62 70 70" stroke="${DT}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M35 25 Q28 50 35 75" stroke="${DT}" stroke-width="2" fill="none"/>
    <path d="M65 25 Q72 50 65 75" stroke="${DT}" stroke-width="2" fill="none"/>`,
  'foam-ball': (c) => `
    <circle cx="50" cy="50" r="34" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="38" cy="38" r="3" fill="${DT}"/>
    <circle cx="58" cy="34" r="3" fill="${DT}"/>
    <circle cx="66" cy="52" r="3" fill="${DT}"/>
    <circle cx="42" cy="62" r="3" fill="${DT}"/>
    <circle cx="56" cy="66" r="3" fill="${DT}"/>
    <circle cx="34" cy="52" r="3" fill="${DT}"/>`,
  'play-ball': (c) => `
    <circle cx="50" cy="50" r="34" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <polygon points="50,28 54,42 68,42 57,51 61,65 50,56 39,65 43,51 32,42 46,42" fill="${DL}"/>`,
  'shot-put': (c) => `
    <circle cx="50" cy="50" r="32" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="22" fill="none" stroke="${DT}" stroke-width="1.5"/>`,
  'bounce-ball': (c) => `
    <circle cx="50" cy="50" r="30" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <path d="M28 38 Q50 48 72 38" stroke="${DT}" stroke-width="2.5" fill="none"/>`,
  'beach-ball': (c) => `
    <circle cx="50" cy="50" r="34" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <path d="M50 16 Q30 50 50 84" stroke="${DL}" stroke-width="5" fill="none"/>
    <path d="M50 16 Q70 50 50 84" stroke="${DL}" stroke-width="5" fill="none"/>
    <path d="M20 35 Q50 42 80 35" stroke="${DL}" stroke-width="5" fill="none"/>
    <path d="M20 65 Q50 58 80 65" stroke="${DL}" stroke-width="5" fill="none"/>`,
  gatenbal: (c) => `
    <circle cx="50" cy="50" r="36" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="18" fill="white" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="22" r="4" fill="${DT}"/>
    <circle cx="50" cy="78" r="4" fill="${DT}"/>
    <circle cx="22" cy="50" r="4" fill="${DT}"/>
    <circle cx="78" cy="50" r="4" fill="${DT}"/>
    <circle cx="30" cy="30" r="4" fill="${DT}"/>
    <circle cx="70" cy="70" r="4" fill="${DT}"/>
    <circle cx="70" cy="30" r="4" fill="${DT}"/>
    <circle cx="30" cy="70" r="4" fill="${DT}"/>`,
  'hula-hoop': (c) => `
    <circle cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-width="8"/>
    <circle cx="50" cy="50" r="40" fill="none" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="33" fill="none" stroke="${DT}" stroke-width="1"/>`,
  'throwing-rings': (c) => `
    <circle cx="50" cy="50" r="38" fill="none" stroke="${c}" stroke-width="6"/>
    <circle cx="50" cy="50" r="38" fill="none" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="26" fill="none" stroke="${c}" stroke-width="6"/>
    <circle cx="50" cy="50" r="26" fill="none" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="14" fill="none" stroke="${c}" stroke-width="6"/>
    <circle cx="50" cy="50" r="14" fill="none" stroke="${OL}" stroke-width="1.5"/>`,
  'badminton-racket': (c) => `
    <ellipse cx="58" cy="28" rx="20" ry="26" fill="${c}" opacity="0.3" stroke="${OL}" stroke-width="1.5"/>
    <line x1="48" y1="10" x2="48" y2="46" stroke="${DT}" stroke-width="1"/>
    <line x1="58" y1="4" x2="58" y2="52" stroke="${DT}" stroke-width="1"/>
    <line x1="68" y1="10" x2="68" y2="46" stroke="${DT}" stroke-width="1"/>
    <line x1="40" y1="28" x2="76" y2="28" stroke="${DT}" stroke-width="1"/>
    <line x1="46" y1="50" x2="30" y2="90" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
  'tennis-racket': (c) => `
    <ellipse cx="56" cy="30" rx="26" ry="30" fill="${c}" opacity="0.3" stroke="${OL}" stroke-width="1.5"/>
    <line x1="42" y1="10" x2="42" y2="50" stroke="${DT}" stroke-width="1.5"/>
    <line x1="56" y1="2" x2="56" y2="58" stroke="${DT}" stroke-width="1.5"/>
    <line x1="70" y1="10" x2="70" y2="50" stroke="${DT}" stroke-width="1.5"/>
    <line x1="34" y1="30" x2="78" y2="30" stroke="${DT}" stroke-width="1.5"/>
    <line x1="42" y1="56" x2="24" y2="88" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`,
  'squash-racket': (c) => `
    <path d="M58 8 Q80 18 76 40 Q72 58 54 56 Q38 52 40 32 Q42 12 58 8 Z" fill="${c}" opacity="0.3" stroke="${OL}" stroke-width="1.5"/>
    <line x1="50" y1="16" x2="50" y2="50" stroke="${DT}" stroke-width="1"/>
    <line x1="64" y1="12" x2="64" y2="52" stroke="${DT}" stroke-width="1"/>
    <line x1="44" y1="32" x2="72" y2="32" stroke="${DT}" stroke-width="1"/>
    <line x1="48" y1="56" x2="34" y2="84" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`,
  basket: (c) => `
    <rect x="10" y="6" width="80" height="24" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="20" y="12" width="60" height="12" rx="2" fill="none" stroke="${DL}" stroke-width="1.5"/>
    <circle cx="50" cy="62" r="22" fill="none" stroke="${c}" stroke-width="6"/>
    <circle cx="50" cy="62" r="22" fill="none" stroke="${OL}" stroke-width="1.5"/>
    <line x1="35" y1="75" x2="42" y2="92" stroke="${DT}" stroke-width="1.5"/>
    <line x1="50" y1="84" x2="50" y2="95" stroke="${DT}" stroke-width="1.5"/>
    <line x1="65" y1="75" x2="58" y2="92" stroke="${DT}" stroke-width="1.5"/>
    <line x1="28" y1="62" x2="38" y2="62" stroke="${DT}" stroke-width="1.5"/>
    <line x1="62" y1="62" x2="72" y2="62" stroke="${DT}" stroke-width="1.5"/>`,
  korf: (c) => `
    <rect x="6" y="44" width="20" height="12" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="58" cy="50" r="30" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="58" cy="50" r="20" fill="none" stroke="${DL}" stroke-width="2"/>
    <line x1="58" y1="20" x2="58" y2="80" stroke="${DT}" stroke-width="1"/>
    <line x1="28" y1="50" x2="88" y2="50" stroke="${DT}" stroke-width="1"/>
    <line x1="37" y1="29" x2="79" y2="71" stroke="${DT}" stroke-width="1"/>
    <line x1="79" y1="29" x2="37" y2="71" stroke="${DT}" stroke-width="1"/>`,
  leerling: (c) => `
    <ellipse cx="50" cy="62" rx="22" ry="28" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="32" r="16" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="32" r="8" fill="${DT}" opacity="0.3"/>`,
  'leerling-groep': (c) => `
    <ellipse cx="50" cy="58" rx="14" ry="18" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="36" r="10" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <ellipse cx="24" cy="78" rx="12" ry="15" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="24" cy="60" r="8" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <ellipse cx="76" cy="78" rx="12" ry="15" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="76" cy="60" r="8" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`,
  docent: (c) => `
    <ellipse cx="50" cy="62" rx="22" ry="28" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="32" r="16" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="38" y="14" width="24" height="8" rx="3" fill="${DT}"/>
    <rect x="58" y="16" width="10" height="4" rx="2" fill="${DT}"/>
    <circle cx="50" cy="52" r="4" fill="${DL}" stroke="${OL}" stroke-width="1.5"/>`,
  'pijl-rechts': (c) => `
    <rect x="8" y="42" width="64" height="16" rx="8" fill="${c}"/>
    <polygon points="64,28 94,50 64,72" fill="${c}"/>`,
  'pijl-links': (c) => `
    <rect x="28" y="42" width="64" height="16" rx="8" fill="${c}"/>
    <polygon points="36,28 6,50 36,72" fill="${c}"/>`,
  'pijl-omhoog': (c) => `
    <rect x="42" y="28" width="16" height="64" rx="8" fill="${c}"/>
    <polygon points="28,36 50,6 72,36" fill="${c}"/>`,
  'pijl-omlaag': (c) => `
    <rect x="42" y="8" width="16" height="64" rx="8" fill="${c}"/>
    <polygon points="28,64 50,94 72,64" fill="${c}"/>`,
  'pijl-bocht': (c) => `
    <path d="M15 80 Q15 30 62 30" stroke="${c}" stroke-width="12" stroke-linecap="round" fill="none"/>
    <polygon points="48,12 78,30 48,48" fill="${c}"/>`,
  looplijn: (c) => `
    <path d="M10 70 Q30 30 50 50 T88 30" stroke="${c}" stroke-width="7" stroke-dasharray="10 7" stroke-linecap="round" fill="none"/>
    <polygon points="72,16 94,28 76,44" fill="${c}"/>`,
  dopje: (c) => `
    <circle cx="50" cy="50" r="32" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="22" fill="none" stroke="${DT}" stroke-width="2" stroke-dasharray="4 3"/>
    <circle cx="50" cy="50" r="10" fill="${DT}" opacity="0.4"/>`,
  dumbbell: (c) => `
    <rect x="30" y="44" width="40" height="12" rx="6" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="20" cy="50" r="18" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="80" cy="50" r="18" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="20" cy="50" r="8" fill="${DT}" opacity="0.3"/>
    <circle cx="80" cy="50" r="8" fill="${DT}" opacity="0.3"/>`,
  kettlebell: (c) => `
    <circle cx="50" cy="58" r="30" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <path d="M32 36 Q32 10 50 10 Q68 10 68 36" stroke="${c}" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M32 36 Q32 10 50 10 Q68 10 68 36" stroke="${OL}" stroke-width="1.5" fill="none"/>
    <circle cx="50" cy="58" r="18" fill="none" stroke="${DT}" stroke-width="1.5"/>`,
  balansboard: (c) => `
    <circle cx="50" cy="50" r="38" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="28" fill="none" stroke="${DT}" stroke-width="1.5" stroke-dasharray="6 4"/>
    <circle cx="50" cy="50" r="6" fill="${DT}" opacity="0.4"/>`,
  ehbo: (c) => `
    <rect x="12" y="20" width="76" height="60" rx="8" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <rect x="43" y="32" width="14" height="36" rx="2" fill="white"/>
    <rect x="32" y="43" width="36" height="14" rx="2" fill="white"/>
    <rect x="40" y="12" width="20" height="10" rx="3" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`,
  ballenrek: (c) => `
    <rect x="8" y="14" width="84" height="72" rx="4" fill="none" stroke="${c}" stroke-width="6"/>
    <rect x="8" y="14" width="84" height="72" rx="4" fill="none" stroke="${OL}" stroke-width="1.5"/>
    <line x1="8" y1="50" x2="92" y2="50" stroke="${c}" stroke-width="4"/>
    <circle cx="30" cy="32" r="12" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="62" cy="32" r="12" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="30" cy="68" r="12" fill="${c}" stroke="${OL}" stroke-width="1.5"/>
    <circle cx="62" cy="68" r="12" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`,
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

// Keep lookup identical to the React renderer. renderMode controls scaling,
// not which artwork registry may be used.
const AllGlyphs = { ...FootprintStrings, ...SymbolStrings };

const MissingGlyph = () => `
  <g data-glyph-error="true">
    <rect x="0" y="0" width="100" height="100" fill="#fee2e2" stroke="#b91c1c" stroke-width="4"/>
    <text x="50" y="68" text-anchor="middle" font-size="64" font-family="Arial, sans-serif" fill="#b91c1c">?</text>
  </g>`;

const resolveGlyph = (key) => AllGlyphs[key] || MissingGlyph;

export const itemGlyphToSvgString = (item, options = {}) => {
  if (!item) return '';

  const color = item.color || '#64748b';
  const key = item.imageKey || 'ball';
  const renderGlyph = resolveGlyph(key);
  const inner = renderGlyph(color);

  const { x = 0, y = 0, width = 100, height = 100, rotation = 0 } = options;

  // Zonder positioneering: return raw inner SVG (backward compatible)
  if (x === 0 && y === 0 && width === 100 && height === 100 && rotation === 0) {
    return inner;
  }

  const viewBox = getGlyphViewBox(item, key);
  return `<g transform="${getGlyphTransform({ x, y, width, height, rotation }, viewBox)}">${inner}</g>`;
};
