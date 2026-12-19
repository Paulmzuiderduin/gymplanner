/**
 * String-based SVG glyph generators for PDF export.
 *
 * These mirror the JSX glyphs in svgGlyphs.jsx but return raw SVG strings
 * instead of React elements. This avoids the react-dom/server dependency
 * in the browser bundle.
 *
 * All glyphs use a canonical 100x100 viewBox.
 * Stroke-based line icon style (Lucide-inspired).
 */

const SW = 5; // stroke width
const STROKE = `stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;

// ---------------------------------------------------------------------------
// Footprint glyphs — string versions
// ---------------------------------------------------------------------------

const FootprintStrings = {
  bench: (c) => `
    <rect x="4" y="30" width="92" height="20" rx="3" stroke="${c}" ${STROKE}/>
    <line x1="14" y1="50" x2="14" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="86" y1="50" x2="86" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="38" y1="50" x2="38" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="62" y1="50" x2="62" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="14" y1="72" x2="86" y2="72" stroke="${c}" ${STROKE}/>`,
  mat: (c) => `
    <rect x="4" y="4" width="92" height="92" rx="8" stroke="${c}" ${STROKE}/>
    <path d="M20 20 L30 20 M20 20 L20 30" stroke="${c}" ${STROKE}/>
    <path d="M80 80 L70 80 M80 80 L80 70" stroke="${c}" ${STROKE}/>`,
  box: (c) => `
    <rect x="10" y="20" width="80" height="70" rx="3" stroke="${c}" ${STROKE}/>
    <line x1="10" y1="40" x2="90" y2="40" stroke="${c}" ${STROKE}/>
    <line x1="10" y1="60" x2="90" y2="60" stroke="${c}" ${STROKE}/>
    <line x1="35" y1="30" x2="65" y2="30" stroke="${c}" ${STROKE}/>`,
  vault: (c) => `
    <path d="M15 45 Q50 20 85 45 L80 65 L20 65 Z" stroke="${c}" ${STROKE}/>
    <line x1="25" y1="65" x2="25" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="75" y1="65" x2="75" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="30" y1="40" x2="30" y2="30" stroke="${c}" ${STROKE}/>
    <line x1="70" y1="40" x2="70" y2="30" stroke="${c}" ${STROKE}/>`,
  board: (c) => `
    <path d="M10 85 L85 15 L95 30 L25 95 Z" stroke="${c}" ${STROKE}/>
    <line x1="25" y1="95" x2="15" y2="95" stroke="${c}" ${STROKE}/>
    <line x1="85" y1="15" x2="95" y2="15" stroke="${c}" ${STROKE}/>`,
  trampoline: (c) => `
    <rect x="8" y="25" width="84" height="40" rx="10" stroke="${c}" ${STROKE}/>
    <rect x="20" y="33" width="60" height="24" rx="6" stroke="${c}" ${STROKE}/>
    <line x1="18" y1="65" x2="18" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="82" y1="65" x2="82" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="38" y1="65" x2="38" y2="88" stroke="${c}" ${STROKE}/>
    <line x1="62" y1="65" x2="62" y2="88" stroke="${c}" ${STROKE}/>`,
  rope: (c) => `
    <line x1="50" y1="5" x2="50" y2="95" stroke="${c}" ${STROKE}/>
    <circle cx="50" cy="25" r="4" fill="${c}"/>
    <circle cx="50" cy="50" r="4" fill="${c}"/>
    <circle cx="50" cy="75" r="4" fill="${c}"/>`,
  rings: (c) => `
    <line x1="30" y1="5" x2="30" y2="30" stroke="${c}" ${STROKE}/>
    <line x1="70" y1="5" x2="70" y2="30" stroke="${c}" ${STROKE}/>
    <circle cx="30" cy="55" r="20" stroke="${c}" ${STROKE}/>
    <circle cx="70" cy="55" r="20" stroke="${c}" ${STROKE}/>`,
  ladder: (c) => `
    <line x1="25" y1="5" x2="25" y2="95" stroke="${c}" ${STROKE}/>
    <line x1="75" y1="5" x2="75" y2="95" stroke="${c}" ${STROKE}/>
    <line x1="25" y1="20" x2="75" y2="20" stroke="${c}" ${STROKE}/>
    <line x1="25" y1="40" x2="75" y2="40" stroke="${c}" ${STROKE}/>
    <line x1="25" y1="60" x2="75" y2="60" stroke="${c}" ${STROKE}/>
    <line x1="25" y1="80" x2="75" y2="80" stroke="${c}" ${STROKE}/>`,
  bar: (c) => `
    <line x1="5" y1="30" x2="95" y2="30" stroke="${c}" ${STROKE}/>
    <line x1="20" y1="30" x2="20" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="80" y1="30" x2="80" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="10" y1="92" x2="30" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="70" y1="92" x2="90" y2="92" stroke="${c}" ${STROKE}/>`,
  goal: (c) => `
    <path d="M10 90 L10 15 L90 15 L90 90" stroke="${c}" ${STROKE}/>
    <line x1="10" y1="90" x2="90" y2="90" stroke="${c}" ${STROKE}/>
    <line x1="10" y1="15" x2="90" y2="90" stroke="${c}" stroke-width="${SW * 0.5}" opacity="0.4" fill="none"/>
    <line x1="90" y1="15" x2="10" y2="90" stroke="${c}" stroke-width="${SW * 0.5}" opacity="0.4" fill="none"/>`,
  net: (c) => `
    <line x1="15" y1="10" x2="15" y2="90" stroke="${c}" ${STROKE}/>
    <line x1="85" y1="10" x2="85" y2="90" stroke="${c}" ${STROKE}/>
    <line x1="15" y1="30" x2="85" y2="30" stroke="${c}" ${STROKE}/>
    <line x1="15" y1="50" x2="85" y2="50" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.4" fill="none"/>
    <line x1="15" y1="70" x2="85" y2="70" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.4" fill="none"/>
    <line x1="40" y1="30" x2="40" y2="90" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.4" fill="none"/>
    <line x1="60" y1="30" x2="60" y2="90" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.4" fill="none"/>`,
  stick: (c) => `
    <line x1="15" y1="85" x2="80" y2="20" stroke="${c}" ${STROKE}/>
    <path d="M80 20 Q90 15 85 30" stroke="${c}" ${STROKE}/>`,
  'floorball-stick': (c) => `
    <line x1="30" y1="10" x2="55" y2="70" stroke="${c}" stroke-width="${SW * 1.1}" fill="none" stroke-linecap="round"/>
    <line x1="26" y1="14" x2="34" y2="6" stroke="${c}" stroke-width="${SW * 1.4}" fill="none" stroke-linecap="round"/>
    <path d="M55 70 Q58 85 75 88 Q85 89 88 82" stroke="${c}" stroke-width="${SW * 1.3}" fill="none" stroke-linecap="round"/>`,
  'relay-baton': (c) => `
    <rect x="15" y="40" width="70" height="20" rx="10" stroke="${c}" ${STROKE}/>
    <line x1="30" y1="40" x2="30" y2="60" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="70" y1="40" x2="70" y2="60" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>`,
  bat: (c) => `
    <path d="M10 62 Q10 58 18 55 L55 38 Q75 28 88 35 Q95 40 90 50 Q85 58 70 62 L25 72 Q12 74 10 68 Z" stroke="${c}" ${STROKE} stroke-linejoin="round"/>
    <line x1="18" y1="60" x2="22" y2="66" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="26" y1="56" x2="30" y2="62" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>`,
  'measuring-stick': (c) => `
    <rect x="10" y="42" width="80" height="16" rx="2" stroke="${c}" ${STROKE}/>
    <line x1="30" y1="42" x2="30" y2="50" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="50" y1="42" x2="50" y2="54" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="70" y1="42" x2="70" y2="50" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>`,
  'jump-rope': (c) => `
    <path d="M25 20 Q25 80 50 85 Q75 80 75 20" stroke="${c}" stroke-width="${SW * 0.8}" fill="none" stroke-linecap="round"/>
    <rect x="20" y="10" width="10" height="18" rx="3" stroke="${c}" stroke-width="${SW * 0.8}" fill="none"/>
    <rect x="70" y="10" width="10" height="18" rx="3" stroke="${c}" stroke-width="${SW * 0.8}" fill="none"/>`,
  'tug-rope': (c) => `
    <line x1="5" y1="50" x2="95" y2="50" stroke="${c}" stroke-width="${SW * 0.8}" fill="none" stroke-linecap="round"/>
    <rect x="45" y="42" width="10" height="16" rx="2" stroke="${c}" stroke-width="${SW * 0.6}" fill="${c}" fill-opacity="0.3"/>
    <circle cx="38" cy="50" r="3" fill="${c}"/>
    <circle cx="62" cy="50" r="3" fill="${c}"/>`,
  'elastic-band': (c) => `
    <ellipse cx="50" cy="50" rx="35" ry="20" stroke="${c}" stroke-width="${SW * 0.8}" fill="none" stroke-dasharray="6 4"/>
    <ellipse cx="50" cy="50" rx="25" ry="12" stroke="${c}" stroke-width="${SW * 0.6}" fill="none" stroke-dasharray="6 4" opacity="0.6"/>`,
  tape: (c) => `<line x1="5" y1="50" x2="95" y2="50" stroke="${c}" ${STROKE} stroke-dasharray="12 8"/>`,
  cart: (c) => `
    <rect x="12" y="20" width="76" height="45" rx="4" stroke="${c}" ${STROKE}/>
    <circle cx="30" cy="80" r="8" stroke="${c}" ${STROKE}/>
    <circle cx="70" cy="80" r="8" stroke="${c}" ${STROKE}/>
    <line x1="88" y1="30" x2="98" y2="30" stroke="${c}" ${STROKE}/>`,
  cabinet: (c) => `
    <rect x="15" y="8" width="70" height="84" rx="3" stroke="${c}" ${STROKE}/>
    <line x1="50" y1="8" x2="50" y2="92" stroke="${c}" ${STROKE}/>
    <circle cx="42" cy="50" r="2" fill="${c}"/>
    <circle cx="58" cy="50" r="2" fill="${c}"/>`,
  rack: (c) => `
    <line x1="20" y1="92" x2="20" y2="15" stroke="${c}" ${STROKE}/>
    <line x1="80" y1="92" x2="80" y2="15" stroke="${c}" ${STROKE}/>
    <line x1="20" y1="92" x2="80" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="20" y1="15" x2="80" y2="15" stroke="${c}" ${STROKE}/>
    <circle cx="50" cy="35" r="12" stroke="${c}" ${STROKE}/>
    <circle cx="50" cy="65" r="12" stroke="${c}" ${STROKE}/>`,
  whiteboard: (c) => `
    <rect x="8" y="12" width="84" height="55" rx="3" stroke="${c}" ${STROKE}/>
    <line x1="25" y1="67" x2="25" y2="88" stroke="${c}" ${STROKE}/>
    <line x1="75" y1="67" x2="75" y2="88" stroke="${c}" ${STROKE}/>
    <circle cx="25" cy="92" r="4" stroke="${c}" ${STROKE}/>
    <circle cx="75" cy="92" r="4" stroke="${c}" ${STROKE}/>`,
  tray: (c) => `
    <path d="M10 35 L90 35 L80 75 L20 75 Z" stroke="${c}" ${STROKE}/>
    <ellipse cx="50" cy="35" rx="40" ry="8" stroke="${c}" ${STROKE}/>`,
  scoreboard: (c) => `
    <rect x="10" y="10" width="80" height="50" rx="3" stroke="${c}" ${STROKE}/>
    <line x1="50" y1="10" x2="50" y2="60" stroke="${c}" ${STROKE}/>
    <line x1="10" y1="35" x2="90" y2="35" stroke="${c}" ${STROKE}/>
    <line x1="50" y1="60" x2="50" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="30" y1="92" x2="70" y2="92" stroke="${c}" ${STROKE}/>`,
};

// ---------------------------------------------------------------------------
// Symbol glyphs — string versions
// ---------------------------------------------------------------------------

const SymbolStrings = {
  ball: (c) => `
    <circle cx="50" cy="50" r="36" stroke="${c}" ${STROKE}/>
    <path d="M20 35 Q50 45 80 35" stroke="${c}" stroke-width="${SW * 0.6}" fill="none" stroke-linecap="round"/>
    <path d="M25 70 Q50 60 75 70" stroke="${c}" stroke-width="${SW * 0.6}" fill="none" stroke-linecap="round"/>`,
  basketball: (c) => `
    <circle cx="50" cy="50" r="36" stroke="${c}" ${STROKE}/>
    <line x1="14" y1="50" x2="86" y2="50" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <line x1="50" y1="14" x2="50" y2="86" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <path d="M28 22 Q38 50 28 78" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <path d="M72 22 Q62 50 72 78" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>`,
  soccerball: (c) => `
    <circle cx="50" cy="50" r="36" stroke="${c}" ${STROKE}/>
    <polygon points="50,38 60,45 56,58 44,58 40,45" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <line x1="50" y1="38" x2="50" y2="18" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="60" y1="45" x2="78" y2="38" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="56" y1="58" x2="68" y2="76" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="44" y1="58" x2="32" y2="76" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="40" y1="45" x2="22" y2="38" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>`,
  volleyball: (c) => `
    <circle cx="50" cy="50" r="36" stroke="${c}" ${STROKE}/>
    <path d="M32 18 Q45 50 35 82" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <path d="M68 22 Q50 45 65 78" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <path d="M18 50 Q50 42 82 55" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>`,
  handball: (c) => `
    <circle cx="50" cy="50" r="36" stroke="${c}" ${STROKE}/>
    <path d="M28 32 Q50 38 72 32" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <path d="M30 68 Q50 60 70 68" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <path d="M50 18 Q55 50 50 82" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>`,
  korfball: (c) => `
    <circle cx="50" cy="50" r="36" stroke="${c}" ${STROKE}/>
    <line x1="22" y1="40" x2="78" y2="40" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <path d="M28 65 Q50 55 72 65" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>`,
  hockeyball: (c) => `
    <circle cx="50" cy="50" r="30" stroke="${c}" ${STROKE}/>
    <circle cx="42" cy="42" r="3" fill="${c}"/>
    <circle cx="58" cy="42" r="3" fill="${c}"/>
    <circle cx="50" cy="58" r="3" fill="${c}"/>`,
  tennisball: (c) => `
    <circle cx="50" cy="50" r="36" stroke="${c}" ${STROKE}/>
    <path d="M28 18 Q18 50 28 82" stroke="${c}" stroke-width="${SW * 0.8}" fill="none"/>
    <path d="M72 18 Q82 50 72 82" stroke="${c}" stroke-width="${SW * 0.8}" fill="none"/>`,
  medicineball: (c) => `
    <circle cx="50" cy="50" r="36" stroke="${c}" ${STROKE}/>
    <line x1="30" y1="35" x2="70" y2="35" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="25" y1="50" x2="75" y2="50" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="30" y1="65" x2="70" y2="65" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>`,
  'oval-ball': (c) => `
    <ellipse cx="50" cy="50" rx="38" ry="24" transform="rotate(-20 50 50)" stroke="${c}" ${STROKE}/>
    <line x1="30" y1="42" x2="70" y2="58" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" transform="rotate(-20 50 50)"/>`,
  ring: (c) => `
    <circle cx="50" cy="50" r="34" stroke="${c}" stroke-width="${SW * 1.5}" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="18" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>`,
  disc: (c) => `
    <ellipse cx="50" cy="50" rx="38" ry="16" stroke="${c}" ${STROKE}/>
    <ellipse cx="50" cy="46" rx="30" ry="10" stroke="${c}" stroke-width="${SW * 0.5}" opacity="0.5" fill="none"/>`,
  cone: (c) => `
    <path d="M50 12 L78 82 L22 82 Z" stroke="${c}" ${STROKE}/>
    <line x1="15" y1="90" x2="85" y2="90" stroke="${c}" ${STROKE}/>
    <line x1="36" y1="52" x2="64" y2="52" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>`,
  marker: (c) => `
    <circle cx="50" cy="65" r="22" stroke="${c}" ${STROKE}/>
    <rect x="42" y="18" width="16" height="28" rx="3" stroke="${c}" ${STROKE}/>`,
  bag: (c) => `
    <path d="M28 30 Q50 20 72 30 L68 80 Q50 88 32 80 Z" stroke="${c}" ${STROKE}/>
    <path d="M35 30 Q50 25 65 30" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>`,
  blocks: (c) => `
    <rect x="15" y="52" width="28" height="28" rx="3" stroke="${c}" ${STROKE}/>
    <rect x="57" y="20" width="28" height="28" rx="3" stroke="${c}" ${STROKE}/>`,
  juggle: (c) => `
    <circle cx="30" cy="65" r="14" stroke="${c}" ${STROKE}/>
    <circle cx="70" cy="65" r="14" stroke="${c}" ${STROKE}/>
    <circle cx="50" cy="30" r="14" stroke="${c}" ${STROKE}/>`,
  bib: (c) => `
    <path d="M32 15 L42 15 L42 25 L58 25 L58 15 L68 15 L65 85 L35 85 Z" stroke="${c}" ${STROKE}/>
    <path d="M42 25 Q50 32 58 25" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>`,
  base: (c) => `<polygon points="50,15 80,40 68,85 32,85 20,40" stroke="${c}" ${STROKE}/>`,
  shuttle: (c) => `
    <circle cx="50" cy="75" r="10" stroke="${c}" ${STROKE}/>
    <path d="M50 65 L50 20" stroke="${c}" ${STROKE}/>
    <path d="M38 30 L50 50 L62 30" stroke="${c}" ${STROKE}/>
    <path d="M32 20 L50 45 L68 20" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>`,
  timer: (c) => `
    <circle cx="50" cy="58" r="28" stroke="${c}" ${STROKE}/>
    <line x1="50" y1="30" x2="50" y2="18" stroke="${c}" ${STROKE}/>
    <line x1="40" y1="18" x2="60" y2="18" stroke="${c}" ${STROKE}/>
    <line x1="50" y1="58" x2="62" y2="46" stroke="${c}" ${STROKE}/>
    <circle cx="50" cy="58" r="2" fill="${c}"/>`,
  pump: (c) => `
    <rect x="38" y="30" width="24" height="45" rx="4" stroke="${c}" ${STROKE}/>
    <line x1="50" y1="30" x2="50" y2="12" stroke="${c}" ${STROKE}/>
    <line x1="42" y1="12" x2="58" y2="12" stroke="${c}" ${STROKE}/>
    <line x1="62" y1="40" x2="82" y2="40" stroke="${c}" ${STROKE}/>
    <rect x="42" y="78" width="16" height="8" rx="2" stroke="${c}" ${STROKE}/>`,
  whistle: (c) => `
    <path d="M22 58 Q22 42 38 42 L58 42 L58 68 L38 68 Q22 68 22 58 Z" stroke="${c}" ${STROKE}/>
    <circle cx="72" cy="50" r="10" stroke="${c}" ${STROKE}/>
    <line x1="58" y1="50" x2="62" y2="50" stroke="${c}" ${STROKE}/>`,
  racket: (c) => `
    <ellipse cx="58" cy="32" rx="22" ry="26" stroke="${c}" ${STROKE}/>
    <line x1="46" y1="18" x2="46" y2="46" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.5" fill="none"/>
    <line x1="58" y1="10" x2="58" y2="54" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.5" fill="none"/>
    <line x1="70" y1="18" x2="70" y2="46" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.5" fill="none"/>
    <line x1="40" y1="32" x2="76" y2="32" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.5" fill="none"/>
    <line x1="44" y1="52" x2="22" y2="88" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>`,
  paddle: (c) => `
    <circle cx="55" cy="32" r="20" stroke="${c}" ${STROKE}/>
    <line x1="42" y1="48" x2="22" y2="85" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>`,

  // --- Gesplitste bal-glyphs (was: allemaal 'ball') ---
  'table-tennis-ball': (c) => `
    <circle cx="50" cy="50" r="30" stroke="${c}" ${STROKE}/>
    <path d="M25 35 Q50 50 75 35" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linecap="round"/>
    <path d="M25 65 Q50 50 75 65" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linecap="round"/>`,
  softball: (c) => `
    <circle cx="50" cy="50" r="34" stroke="${c}" ${STROKE}/>
    <path d="M30 30 L40 40 M40 30 L30 40" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linecap="round"/>
    <path d="M60 30 L70 40 M70 30 L60 40" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linecap="round"/>
    <path d="M30 60 L40 70 M40 60 L30 70" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linecap="round"/>
    <path d="M60 60 L70 70 M70 60 L60 70" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linecap="round"/>`,
  'foam-ball': (c) => `
    <circle cx="50" cy="50" r="34" stroke="${c}" ${STROKE}/>
    <circle cx="38" cy="38" r="2" fill="${c}" stroke="none"/>
    <circle cx="58" cy="34" r="2" fill="${c}" stroke="none"/>
    <circle cx="66" cy="52" r="2" fill="${c}" stroke="none"/>
    <circle cx="42" cy="62" r="2" fill="${c}" stroke="none"/>
    <circle cx="56" cy="66" r="2" fill="${c}" stroke="none"/>
    <circle cx="34" cy="52" r="2" fill="${c}" stroke="none"/>`,
  'play-ball': (c) => `
    <circle cx="50" cy="50" r="34" stroke="${c}" ${STROKE}/>
    <path d="M50 30 L54 44 L68 44 L57 53 L61 67 L50 58 L39 67 L43 53 L32 44 L46 44 Z" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linejoin="round"/>`,
  'shot-put': (c) => `
    <circle cx="50" cy="46" r="30" stroke="${c}" ${STROKE} fill="${c}" fill-opacity="0.15"/>
    <line x1="22" y1="76" x2="78" y2="76" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="46" r="20" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>`,
  'bounce-ball': (c) => `
    <circle cx="50" cy="42" r="26" stroke="${c}" ${STROKE}/>
    <path d="M20 80 Q35 70 50 80 Q65 90 80 80" stroke="${c}" stroke-width="${SW * 0.6}" fill="none" stroke-linecap="round"/>
    <path d="M28 90 Q40 82 50 88" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.6" fill="none" stroke-linecap="round"/>`,
  'beach-ball': (c) => `
    <circle cx="50" cy="50" r="34" stroke="${c}" ${STROKE}/>
    <path d="M50 16 Q30 50 50 84" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linecap="round"/>
    <path d="M50 16 Q70 50 50 84" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linecap="round"/>
    <path d="M20 35 Q50 42 80 35" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linecap="round"/>
    <path d="M20 65 Q50 58 80 65" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linecap="round"/>`,

  // --- Gesplitste ring-glyphs (was: allemaal 'ring') ---
  gatenbal: (c) => `
    <circle cx="50" cy="50" r="34" stroke="${c}" stroke-width="${SW * 1.5}" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="18" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <circle cx="50" cy="20" r="3" fill="${c}" stroke="none"/>
    <circle cx="50" cy="80" r="3" fill="${c}" stroke="none"/>
    <circle cx="20" cy="50" r="3" fill="${c}" stroke="none"/>
    <circle cx="80" cy="50" r="3" fill="${c}" stroke="none"/>
    <circle cx="29" cy="29" r="3" fill="${c}" stroke="none"/>
    <circle cx="71" cy="71" r="3" fill="${c}" stroke="none"/>
    <circle cx="71" cy="29" r="3" fill="${c}" stroke="none"/>
    <circle cx="29" cy="71" r="3" fill="${c}" stroke="none"/>`,
  'hula-hoop': (c) => `
    <circle cx="50" cy="50" r="38" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="30" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.4" fill="none"/>`,
  'throwing-rings': (c) => `
    <ellipse cx="50" cy="70" rx="28" ry="10" stroke="${c}" ${STROKE}/>
    <ellipse cx="50" cy="50" rx="24" ry="8" stroke="${c}" ${STROKE}/>
    <ellipse cx="50" cy="32" rx="20" ry="7" stroke="${c}" ${STROKE}/>`,

  // --- Gesplitste racket-glyphs (was: allemaal 'racket') ---
  'badminton-racket': (c) => `
    <ellipse cx="58" cy="30" rx="18" ry="24" stroke="${c}" ${STROKE}/>
    <line x1="48" y1="14" x2="48" y2="46" stroke="${c}" stroke-width="${SW * 0.3}" opacity="0.5" fill="none"/>
    <line x1="58" y1="8" x2="58" y2="52" stroke="${c}" stroke-width="${SW * 0.3}" opacity="0.5" fill="none"/>
    <line x1="68" y1="14" x2="68" y2="46" stroke="${c}" stroke-width="${SW * 0.3}" opacity="0.5" fill="none"/>
    <line x1="42" y1="30" x2="74" y2="30" stroke="${c}" stroke-width="${SW * 0.3}" opacity="0.5" fill="none"/>
    <line x1="46" y1="50" x2="28" y2="90" stroke="${c}" stroke-width="${SW * 0.8}" fill="none" stroke-linecap="round"/>`,
  'tennis-racket': (c) => `
    <ellipse cx="56" cy="32" rx="24" ry="28" stroke="${c}" ${STROKE}/>
    <line x1="42" y1="14" x2="42" y2="50" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.5" fill="none"/>
    <line x1="56" y1="6" x2="56" y2="58" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.5" fill="none"/>
    <line x1="70" y1="14" x2="70" y2="50" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.5" fill="none"/>
    <line x1="36" y1="32" x2="76" y2="32" stroke="${c}" stroke-width="${SW * 0.4}" opacity="0.5" fill="none"/>
    <line x1="42" y1="56" x2="22" y2="88" stroke="${c}" stroke-width="${SW * 1.4}" fill="none" stroke-linecap="round"/>`,
  'squash-racket': (c) => `
    <path d="M58 10 Q78 20 74 40 Q70 56 54 54 Q40 50 42 32 Q44 14 58 10 Z" stroke="${c}" ${STROKE}/>
    <line x1="50" y1="18" x2="50" y2="48" stroke="${c}" stroke-width="${SW * 0.3}" opacity="0.5" fill="none"/>
    <line x1="62" y1="14" x2="62" y2="50" stroke="${c}" stroke-width="${SW * 0.3}" opacity="0.5" fill="none"/>
    <line x1="44" y1="32" x2="70" y2="32" stroke="${c}" stroke-width="${SW * 0.3}" opacity="0.5" fill="none"/>
    <line x1="48" y1="54" x2="34" y2="82" stroke="${c}" stroke-width="${SW * 1.0}" fill="none" stroke-linecap="round"/>`,

  // --- Gesplitste box-glyphs (was: allemaal 'box') ---
  plinth: (c) => `
    <rect x="6" y="55" width="88" height="30" rx="3" stroke="${c}" ${STROKE}/>
    <line x1="6" y1="65" x2="94" y2="65" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <path d="M6 55 L16 45 L84 45 L94 55" stroke="${c}" stroke-width="${SW * 0.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  'box-part': (c) => `
    <rect x="20" y="35" width="60" height="50" rx="3" stroke="${c}" ${STROKE}/>
    <path d="M20 35 L30 22 L80 22 L90 35" stroke="${c}" stroke-width="${SW * 0.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="80" y1="35" x2="80" y2="22" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <line x1="80" y1="85" x2="90" y2="72" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <line x1="90" y1="35" x2="90" y2="72" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>`,
  // --- Doelen en baskets ---
  basket: (c) => `
    <rect x="15" y="10" width="70" height="45" rx="3" stroke="${c}" ${STROKE}/>
    <ellipse cx="50" cy="62" rx="18" ry="6" stroke="${c}" ${STROKE}/>
    <path d="M32 62 L38 82 M50 68 L50 86 M68 62 L62 82" stroke="${c}" stroke-width="${SW * 0.5}" fill="none" stroke-linecap="round"/>
    <path d="M36 72 L64 72 M38 80 L62 80" stroke="${c}" stroke-width="${SW * 0.4}" fill="none" stroke-linecap="round"/>
    <line x1="15" y1="32" x2="5" y2="32" stroke="${c}" stroke-width="${SW * 0.8}" fill="none" stroke-linecap="round"/>`,
  korf: (c) => `
    <line x1="50" y1="95" x2="50" y2="40" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <path d="M30 40 L35 15 L65 15 L70 40 Z" stroke="${c}" ${STROKE}/>
    <ellipse cx="50" cy="15" rx="15" ry="5" stroke="${c}" ${STROKE}/>
    <path d="M33 30 L67 30 M35 22 L65 22" stroke="${c}" stroke-width="${SW * 0.4}" fill="none" stroke-linecap="round"/>`,
  // --- Leerlingen en personen ---
  leerling: (c) => `
    <circle cx="50" cy="22" r="12" stroke="${c}" ${STROKE}/>
    <path d="M50 34 L50 62" stroke="${c}" ${STROKE}/>
    <path d="M50 42 L30 55" stroke="${c}" ${STROKE}/>
    <path d="M50 42 L70 55" stroke="${c}" ${STROKE}/>
    <path d="M50 62 L35 88" stroke="${c}" ${STROKE}/>
    <path d="M50 62 L65 88" stroke="${c}" ${STROKE}/>`,
  'leerling-groep': (c) => `
    <circle cx="28" cy="28" r="9" stroke="${c}" ${STROKE}/>
    <path d="M28 37 L28 58 M28 44 L16 52 M28 44 L40 52 M28 58 L20 78 M28 58 L36 78" stroke="${c}" ${STROKE}/>
    <circle cx="72" cy="28" r="9" stroke="${c}" ${STROKE}/>
    <path d="M72 37 L72 58 M72 44 L60 52 M72 44 L84 52 M72 58 L64 78 M72 58 L80 78" stroke="${c}" ${STROKE}/>
    <circle cx="50" cy="52" r="9" stroke="${c}" ${STROKE}/>
    <path d="M50 61 L50 80 M50 67 L40 74 M50 67 L60 74 M50 80 L44 95 M50 80 L56 95" stroke="${c}" ${STROKE}/>`,
  docent: (c) => `
    <circle cx="50" cy="22" r="12" stroke="${c}" ${STROKE}/>
    <path d="M38 18 Q50 10 62 18" stroke="${c}" stroke-width="${SW * 0.8}" fill="none" stroke-linecap="round"/>
    <path d="M50 34 L50 62" stroke="${c}" ${STROKE}/>
    <path d="M50 42 L72 30" stroke="${c}" ${STROKE}/>
    <circle cx="76" cy="26" r="4" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <path d="M50 42 L30 55" stroke="${c}" ${STROKE}/>
    <path d="M50 62 L35 88 M50 62 L65 88" stroke="${c}" ${STROKE}/>`,
  // --- Pijlen en looplijnen ---
  'pijl-rechts': (c) => `
    <line x1="10" y1="50" x2="80" y2="50" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <polyline points="62,30 86,50 62,70" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  'pijl-links': (c) => `
    <line x1="90" y1="50" x2="20" y2="50" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <polyline points="38,30 14,50 38,70" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  'pijl-omhoog': (c) => `
    <line x1="50" y1="90" x2="50" y2="20" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <polyline points="30,38 50,14 70,38" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  'pijl-omlaag': (c) => `
    <line x1="50" y1="10" x2="50" y2="80" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <polyline points="30,62 50,86 70,62" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  'pijl-bocht': (c) => `
    <path d="M15 80 Q15 30 65 30" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <polyline points="48,14 72,30 48,46" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  looplijn: (c) => `
    <path d="M10 70 Q30 30 50 50 T90 30" stroke="${c}" stroke-width="${SW}" fill="none" stroke-dasharray="8 6" stroke-linecap="round"/>
    <polyline points="75,18 92,28 78,42" stroke="${c}" stroke-width="${SW}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  // --- Extra materialen ---
  airtrack: (c) => `
    <rect x="5" y="30" width="90" height="40" rx="8" stroke="${c}" ${STROKE}/>
    <line x1="28" y1="30" x2="28" y2="70" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="50" y1="30" x2="50" y2="70" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>
    <line x1="72" y1="30" x2="72" y2="70" stroke="${c}" stroke-width="${SW * 0.5}" fill="none"/>`,
  brug: (c) => `
    <path d="M10 80 Q50 20 90 80" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <line x1="10" y1="80" x2="10" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="90" y1="80" x2="90" y2="92" stroke="${c}" ${STROKE}/>
    <line x1="5" y1="92" x2="18" y2="92" stroke="${c}" ${STROKE} stroke-linecap="round"/>
    <line x1="82" y1="92" x2="95" y2="92" stroke="${c}" ${STROKE} stroke-linecap="round"/>`,
  balansbalk: (c) => `
    <rect x="5" y="30" width="90" height="10" rx="2" stroke="${c}" ${STROKE}/>
    <line x1="25" y1="40" x2="25" y2="85" stroke="${c}" ${STROKE}/>
    <line x1="75" y1="40" x2="75" y2="85" stroke="${c}" ${STROKE}/>
    <line x1="15" y1="85" x2="35" y2="85" stroke="${c}" ${STROKE} stroke-linecap="round"/>
    <line x1="65" y1="85" x2="85" y2="85" stroke="${c}" ${STROKE} stroke-linecap="round"/>`,
  dopje: (c) => `
    <circle cx="50" cy="50" r="30" stroke="${c}" ${STROKE}/>
    <circle cx="50" cy="50" r="18" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <circle cx="50" cy="50" r="4" fill="${c}"/>`,
  dumbbell: (c) => `
    <line x1="30" y1="50" x2="70" y2="50" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <rect x="12" y="30" width="14" height="40" rx="4" stroke="${c}" ${STROKE}/>
    <rect x="74" y="30" width="14" height="40" rx="4" stroke="${c}" ${STROKE}/>`,
  kettlebell: (c) => `
    <path d="M35 30 Q35 10 50 10 Q65 10 65 30" stroke="${c}" ${STROKE} fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="60" r="28" stroke="${c}" ${STROKE}/>
    <line x1="35" y1="30" x2="35" y2="38" stroke="${c}" stroke-width="${SW * 0.8}" fill="none"/>
    <line x1="65" y1="30" x2="65" y2="38" stroke="${c}" stroke-width="${SW * 0.8}" fill="none"/>`,
  balansboard: (c) => `
    <rect x="10" y="35" width="80" height="12" rx="6" stroke="${c}" ${STROKE}/>
    <path d="M50 47 L35 80 L65 80 Z" stroke="${c}" ${STROKE} fill="none" stroke-linejoin="round"/>`,
  ehbo: (c) => `
    <rect x="15" y="25" width="70" height="55" rx="6" stroke="${c}" ${STROKE}/>
    <path d="M35 25 L35 15 L65 15 L65 25" stroke="${c}" stroke-width="${SW * 0.8}" fill="none"/>
    <line x1="50" y1="38" x2="50" y2="68" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <line x1="35" y1="53" x2="65" y2="53" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>`,
  ballenrek: (c) => `
    <line x1="15" y1="90" x2="15" y2="20" stroke="${c}" ${STROKE}/>
    <line x1="85" y1="90" x2="85" y2="20" stroke="${c}" ${STROKE}/>
    <line x1="15" y1="35" x2="85" y2="35" stroke="${c}" stroke-width="${SW * 0.8}" fill="none"/>
    <line x1="15" y1="60" x2="85" y2="60" stroke="${c}" stroke-width="${SW * 0.8}" fill="none"/>
    <circle cx="35" cy="25" r="8" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <circle cx="60" cy="25" r="8" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <circle cx="40" cy="50" r="8" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>
    <circle cx="65" cy="50" r="8" stroke="${c}" stroke-width="${SW * 0.6}" fill="none"/>`,
  korfpaal: (c) => `
    <line x1="50" y1="95" x2="50" y2="30" stroke="${c}" stroke-width="${SW * 1.2}" fill="none" stroke-linecap="round"/>
    <path d="M32 30 L36 10 L64 10 L68 30 Z" stroke="${c}" ${STROKE}/>
    <ellipse cx="50" cy="10" rx="14" ry="4" stroke="${c}" stroke-width="${SW * 0.8}" fill="none"/>
    <line x1="40" y1="95" x2="60" y2="95" stroke="${c}" ${STROKE} stroke-linecap="round"/>`,
  'lijn-recht': (c) => `
    <line x1="5" y1="50" x2="95" y2="50" stroke="${c}" stroke-width="${SW * 1.5}" fill="none" stroke-linecap="round"/>`,
  'lijn-gestippeld': (c) => `
    <line x1="5" y1="50" x2="95" y2="50" stroke="${c}" stroke-width="${SW * 1.5}" fill="none" stroke-dasharray="10 8" stroke-linecap="round"/>`,
  'lijn-pijl': (c) => `
    <line x1="5" y1="50" x2="80" y2="50" stroke="${c}" stroke-width="${SW * 1.5}" fill="none" stroke-linecap="round"/>
    <polyline points="65,35 92,50 65,65" stroke="${c}" stroke-width="${SW * 1.5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Returns an SVG string for an item glyph, positioned and scaled.
 *
 * @param {object} item - Inventory item with imageKey, color, renderMode
 * @param {object} opts - { x, y, width, height, rotation } in meters
 * @returns {string} SVG string
 */
export const itemGlyphToSvgString = (item, { x = 0, y = 0, width = 1, height = 1, rotation = 0 } = {}) => {
  if (!item) return '';

  const color = item.color || '#64748b';
  const key = item.imageKey || 'ball';
  const isFootprint = item.renderMode === 'footprint';

  const glyphs = isFootprint ? FootprintStrings : SymbolStrings;
  const renderGlyph = glyphs[key] || glyphs.ball || SymbolStrings.ball;

  const scaleX = width / 100;
  const scaleY = height / 100;
  const centerX = width / 2;
  const centerY = height / 2;

  const glyphContent = renderGlyph(color);

  return `<g transform="translate(${x} ${y}) rotate(${rotation} ${centerX} ${centerY}) scale(${scaleX} ${scaleY})">${glyphContent}</g>`;
};
