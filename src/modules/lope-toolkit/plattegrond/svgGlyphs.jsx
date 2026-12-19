import React from 'react';
import { getGlyphTransform, getGlyphViewBox, getGlyphViewBoxString } from './glyphMetadata.js';

/**
 * SVG glyph system for plattegrond materials — TOP-DOWN view (bovenaanzicht).
 *
 * Design principles:
 * - Alles is bovenaanzicht: alsof je recht naar beneden kijkt op de vloer
 * - GEEN schaduwen, GEEN 3D-effecten, GEEN highlights — puur flat design
 * - Solide fills met dunne omtreklijn voor definitie
 * - Detaillijnen (bijv. basketbalnaden) via semi-transparante strokes
 * - Herkenbare silhouetten op klein formaat
 * - Kleur komt uit inventory item.color — blijft aanpasbaar per item
 *
 * Two rendering modes:
 * - 'footprint': filled shape showing real-world footprint (banken, kasten, matten)
 * - 'symbol': filled icon at fixed visual size (pionnen, ballen, shuttles)
 *
 * All glyphs use a canonical 100x100 viewBox.
 */

// Dunne omtreklijn voor definitie (geen schaduw, alleen contour)
const OUTLINE = 'rgba(0,0,0,0.25)';
const OUTLINE_PROPS = { stroke: OUTLINE, strokeWidth: 1.5 };
// Detaillijn binnen een glyph (bijv. naden, segmenten)
const DETAIL = 'rgba(0,0,0,0.25)';
// Lichte detaillijn op donkere kleuren
const DETAIL_LIGHT = 'rgba(255,255,255,0.5)';

// ---------------------------------------------------------------------------
// Footprint glyphs — BOVENAANZICHT van echte afmetingen
// ---------------------------------------------------------------------------

const FootprintGlyphs = {
  // Gymbank van boven: zitvlak vult de volledige hoogte (diepte van de bank)
  bench: (color) => (
    <g>
      {/* Zitvlak: volledige viewBox-hoogte = echte bankdiepte */}
      <rect x="2" y="2" width="96" height="96" rx="3" fill={color} {...OUTLINE_PROPS} />
      {/* Poten aan de uiteinden (zichtbaar als kleine rechthoeken) */}
      <rect x="0" y="8" width="4" height="84" rx="1" fill={color} {...OUTLINE_PROPS} />
      <rect x="96" y="8" width="4" height="84" rx="1" fill={color} {...OUTLINE_PROPS} />
      {/* Middenpoot */}
      <rect x="48" y="4" width="4" height="92" rx="1" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
  // Gymmat van boven: rechthoek met afgeronde hoeken en binnenlijn (naad)
  mat: (color) => (
    <g>
      <rect x="4" y="4" width="92" height="92" rx="6" fill={color} {...OUTLINE_PROPS} />
      <rect x="12" y="12" width="76" height="76" rx="4" fill="none" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Kast van boven: rechthoek (bovenvlak) met dekselnaad
  box: (color) => (
    <g>
      <rect x="8" y="8" width="84" height="84" rx="3" fill={color} {...OUTLINE_PROPS} />
      <line x1="8" y1="50" x2="92" y2="50" stroke={DETAIL} strokeWidth="2" />
      {/* Handgreep */}
      <rect x="40" y="44" width="20" height="6" rx="2" fill={DETAIL} />
    </g>
  ),
  // Voltigehorn van boven: afgerond trapezium (breder aan één kant)
  vault: (color) => (
    <g>
      <path d="M20 20 L80 20 Q92 20 92 35 L92 65 Q92 80 80 80 L20 80 Q8 80 8 65 L8 35 Q8 20 20 20 Z" fill={color} {...OUTLINE_PROPS} />
      <line x1="30" y1="20" x2="30" y2="80" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="70" y1="20" x2="70" y2="80" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Springplank van boven: rechthoek met scharnierlijn aan één zijde
  board: (color) => (
    <g>
      <rect x="10" y="20" width="80" height="60" rx="3" fill={color} {...OUTLINE_PROPS} />
      <line x1="10" y1="36" x2="90" y2="36" stroke={DETAIL} strokeWidth="2" />
      {/* Antislipprofiel */}
      <line x1="25" y1="48" x2="75" y2="48" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="25" y1="60" x2="75" y2="60" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="25" y1="72" x2="75" y2="72" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Trampoline van boven: buitenframe + springvlak erbinnen
  trampoline: (color) => (
    <g>
      <rect x="4" y="16" width="92" height="68" rx="8" fill={color} {...OUTLINE_PROPS} />
      <rect x="16" y="28" width="68" height="44" rx="4" fill="none" stroke={DETAIL} strokeWidth="2" />
      {/* Veren/vectran indicator: kruislijnen in het springvlak */}
      <line x1="16" y1="50" x2="84" y2="50" stroke={DETAIL} strokeWidth="1" strokeDasharray="4 4" />
      <line x1="50" y1="28" x2="50" y2="72" stroke={DETAIL} strokeWidth="1" strokeDasharray="4 4" />
    </g>
  ),
  // Klimtouw van boven: bevestigingspunt op de vloer (cirkel met ring)
  rope: (color) => (
    <g>
      <circle cx="50" cy="50" r="20" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="10" fill="none" stroke={DETAIL_LIGHT} strokeWidth="2" />
      <circle cx="50" cy="50" r="4" fill={DETAIL} />
    </g>
  ),
  // Springtouw van boven: U-vormige lijn met twee handvaten
  'jump-rope': (color) => (
    <g>
      <path d="M25 15 Q25 85 50 85 Q75 85 75 15" stroke={color} strokeWidth="5" strokeLinecap="round" fill="none" />
      <rect x="18" y="5" width="14" height="16" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="68" y="5" width="14" height="16" rx="4" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
  // Touw van boven: een lange, effen rondafgesloten lijn. Complexe details
  // vervormen bij een lengte-dikteverhouding van bijvoorbeeld 10 : 0,05.
  'tug-rope': (color) => (
    <g>
      <rect x="0" y="0" width="100" height="100" rx="50" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
  // Elastische band van boven: dezelfde eenvoudige, schaalbare silhouet
  'elastic-band': (color) => (
    <g>
      <rect x="0" y="0" width="100" height="100" rx="50" fill={color} opacity="0.85" {...OUTLINE_PROPS} />
    </g>
  ),
  // Ringen van boven: twee cirkels naast elkaar (de ringen zelf)
  rings: (color) => (
    <g>
      <circle cx="28" cy="50" r="18" fill="none" stroke={color} strokeWidth="7" />
      <circle cx="28" cy="50" r="18" fill="none" stroke={OUTLINE} strokeWidth="1.5" />
      <circle cx="72" cy="50" r="18" fill="none" stroke={color} strokeWidth="7" />
      <circle cx="72" cy="50" r="18" fill="none" stroke={OUTLINE} strokeWidth="1.5" />
      {/* Bevestigingsbanden naar het midden (plafond) */}
      <line x1="28" y1="32" x2="50" y2="10" stroke={DETAIL} strokeWidth="2" />
      <line x1="72" y1="32" x2="50" y2="10" stroke={DETAIL} strokeWidth="2" />
    </g>
  ),
  // Wandrek van boven: twee lange rails met dwarsliggers. De vertikale
  // orientatie past bij de bewerkbare breedte x diepte van dit item.
  ladder: (color) => (
    <g>
      <rect x="0" y="0" width="12" height="100" rx="3" fill={color} {...OUTLINE_PROPS} />
      <rect x="88" y="0" width="12" height="100" rx="3" fill={color} {...OUTLINE_PROPS} />
      <rect x="12" y="18" width="76" height="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="12" y="38" width="76" height="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="12" y="58" width="76" height="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="12" y="78" width="76" height="4" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
  // Rekstok van boven: horizontale balk met twee staanders
  bar: (color) => (
    <g>
      <rect x="4" y="44" width="92" height="12" rx="6" fill={color} {...OUTLINE_PROPS} />
      <rect x="10" y="30" width="10" height="40" rx="3" fill={color} {...OUTLINE_PROPS} />
      <rect x="80" y="30" width="10" height="40" rx="3" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
  // Doel van boven: U-vorm (twee palen + bovenregel)
  goal: (color) => (
    <g>
      <path d="M12 88 L12 12 L88 12 L88 88" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 88 L12 12 L88 12 L88 88" fill="none" stroke={OUTLINE} strokeWidth="1.5" />
      {/* Netindicatie: diagonale lijnen in de U */}
      <line x1="20" y1="80" x2="20" y2="20" stroke={DETAIL} strokeWidth="1" strokeDasharray="3 3" />
      <line x1="35" y1="80" x2="35" y2="20" stroke={DETAIL} strokeWidth="1" strokeDasharray="3 3" />
      <line x1="50" y1="80" x2="50" y2="20" stroke={DETAIL} strokeWidth="1" strokeDasharray="3 3" />
      <line x1="65" y1="80" x2="65" y2="20" stroke={DETAIL} strokeWidth="1" strokeDasharray="3 3" />
      <line x1="80" y1="80" x2="80" y2="20" stroke={DETAIL} strokeWidth="1" strokeDasharray="3 3" />
    </g>
  ),
  // Net van boven: een dunne netbaan met smalle eindstanden. De standen
  // bepalen de buitenbounds, zodat de bewerkbare diepte niet verloren gaat.
  net: (color) => (
    <g>
      <rect x="2" y="44" width="96" height="12" rx="2" fill={color} {...OUTLINE_PROPS} />
      <rect x="0" y="0" width="2" height="100" rx="1" fill={color} {...OUTLINE_PROPS} />
      <rect x="98" y="0" width="2" height="100" rx="1" fill={color} {...OUTLINE_PROPS} />
      {/* Netmazen binnen de netbaan */}
      <line x1="25" y1="44" x2="25" y2="56" stroke={DETAIL_LIGHT} strokeWidth="1" />
      <line x1="40" y1="44" x2="40" y2="56" stroke={DETAIL_LIGHT} strokeWidth="1" />
      <line x1="55" y1="44" x2="55" y2="56" stroke={DETAIL_LIGHT} strokeWidth="1" />
      <line x1="70" y1="44" x2="70" y2="56" stroke={DETAIL_LIGHT} strokeWidth="1" />
    </g>
  ),
  // Zaalhockeystick van boven: L-vorm (liggende stick op de vloer)
  stick: (color) => (
    <g>
      <path d="M15 15 L15 70 Q15 85 30 85 L85 85" stroke={color} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M15 15 L15 70 Q15 85 30 85 L85 85" stroke={OUTLINE} strokeWidth="1.5" fill="none" />
    </g>
  ),
  // Floorballstick van boven: rechte schacht met gebogen blad
  'floorball-stick': (color) => (
    <g>
      <line x1="30" y1="8" x2="55" y2="65" stroke={color} strokeWidth="7" strokeLinecap="round" />
      <path d="M55 65 Q58 82 75 88 Q88 92 92 82" stroke={color} strokeWidth="9" strokeLinecap="round" fill="none" />
      <line x1="30" y1="8" x2="55" y2="65" stroke={OUTLINE} strokeWidth="1.5" />
    </g>
  ),
  // Estafettestokje van boven: ronde buis (rechthoek met afgeronde uiteinden)
  'relay-baton': (color) => (
    <g>
      <rect x="10" y="40" width="80" height="20" rx="10" fill={color} {...OUTLINE_PROPS} />
      <line x1="30" y1="40" x2="30" y2="60" stroke={DETAIL} strokeWidth="2" />
      <line x1="70" y1="40" x2="70" y2="60" stroke={DETAIL} strokeWidth="2" />
    </g>
  ),
  // Slaghout van boven: langwerpig vorm, breder aan slagzijde
  bat: (color) => (
    <g>
      <path d="M8 42 Q8 38 14 36 L50 28 Q80 20 92 32 Q98 40 92 50 Q85 60 70 64 L20 72 Q10 74 8 66 Z" fill={color} {...OUTLINE_PROPS} />
      {/* Greepwikkelingen */}
      <line x1="14" y1="44" x2="22" y2="42" stroke={DETAIL} strokeWidth="3" />
      <line x1="18" y1="52" x2="26" y2="50" stroke={DETAIL} strokeWidth="3" />
      <line x1="22" y1="60" x2="30" y2="58" stroke={DETAIL} strokeWidth="3" />
    </g>
  ),
  // Meetlat van boven: vult volledige hoogte (echte dikte)
  'measuring-stick': (color) => (
    <g>
      <rect x="2" y="2" width="96" height="96" rx="2" fill={color} {...OUTLINE_PROPS} />
      <line x1="20" y1="2" x2="20" y2="30" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="36" y1="2" x2="36" y2="40" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="52" y1="2" x2="52" y2="30" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="68" y1="2" x2="68" y2="40" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="84" y1="2" x2="84" y2="30" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Tape/lijn op de vloer van boven: vult volledige hoogte
  tape: (color) => (
    <g>
      <rect x="2" y="2" width="96" height="96" rx="3" fill={color} opacity="0.85" />
      <rect x="2" y="2" width="96" height="96" rx="3" fill="none" stroke={OUTLINE} strokeWidth="1" strokeDasharray="8 6" />
    </g>
  ),
  // Kar van boven: rechthoek met 4 wielen op de hoeken
  cart: (color) => (
    <g>
      <rect x="12" y="16" width="76" height="68" rx="4" fill={color} {...OUTLINE_PROPS} />
      <circle cx="12" cy="16" r="7" fill={color} {...OUTLINE_PROPS} />
      <circle cx="88" cy="16" r="7" fill={color} {...OUTLINE_PROPS} />
      <circle cx="12" cy="84" r="7" fill={color} {...OUTLINE_PROPS} />
      <circle cx="88" cy="84" r="7" fill={color} {...OUTLINE_PROPS} />
      <line x1="50" y1="16" x2="50" y2="84" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Kast van boven: rechthoek met middenlijn (dubbele deuren)
  cabinet: (color) => (
    <g>
      <rect x="14" y="6" width="72" height="88" rx="3" fill={color} {...OUTLINE_PROPS} />
      <line x1="50" y1="6" x2="50" y2="94" stroke={DETAIL} strokeWidth="2" />
      <circle cx="42" cy="50" r="3" fill={DETAIL} />
      <circle cx="58" cy="50" r="3" fill={DETAIL} />
    </g>
  ),
  // Rek van boven: rechthoekig frame (open midden)
  rack: (color) => (
    <g>
      <rect x="14" y="10" width="72" height="80" rx="3" fill="none" stroke={color} strokeWidth="7" />
      <rect x="14" y="10" width="72" height="80" rx="3" fill="none" stroke={OUTLINE} strokeWidth="1.5" />
      <line x1="14" y1="50" x2="86" y2="50" stroke={color} strokeWidth="5" />
    </g>
  ),
  // Whiteboard op wielen van boven: dunne rechthoek (rand) met wielen
  whiteboard: (color) => (
    <g>
      <rect x="6" y="42" width="88" height="16" rx="3" fill={color} {...OUTLINE_PROPS} />
      <circle cx="20" cy="66" r="6" fill={color} {...OUTLINE_PROPS} />
      <circle cx="80" cy="66" r="6" fill={color} {...OUTLINE_PROPS} />
      <line x1="20" y1="58" x2="20" y2="42" stroke={DETAIL} strokeWidth="2" />
      <line x1="80" y1="58" x2="80" y2="42" stroke={DETAIL} strokeWidth="2" />
    </g>
  ),
  // Bak van boven: rechthoekige opening
  tray: (color) => (
    <g>
      <rect x="10" y="20" width="80" height="60" rx="6" fill={color} {...OUTLINE_PROPS} />
      <rect x="20" y="30" width="60" height="40" rx="4" fill="none" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Scorebord van boven: paalvoet (cirkel) + bord (rechthoek)
  scoreboard: (color) => (
    <g>
      <circle cx="50" cy="80" r="10" fill={color} {...OUTLINE_PROPS} />
      <rect x="14" y="8" width="72" height="52" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="22" y="16" width="24" height="36" rx="2" fill={DETAIL} />
      <rect x="54" y="16" width="24" height="36" rx="2" fill={DETAIL} />
      <line x1="50" y1="60" x2="50" y2="72" stroke={DETAIL} strokeWidth="3" />
    </g>
  ),
  // Airtrack van boven: lange rechthoek met segmentlijnen
  airtrack: (color) => (
    <g>
      <rect x="4" y="28" width="92" height="44" rx="8" fill={color} {...OUTLINE_PROPS} />
      <line x1="27" y1="28" x2="27" y2="72" stroke={DETAIL} strokeWidth="2" />
      <line x1="50" y1="28" x2="50" y2="72" stroke={DETAIL} strokeWidth="2" />
      <line x1="73" y1="28" x2="73" y2="72" stroke={DETAIL} strokeWidth="2" />
      <circle cx="92" cy="50" r="4" fill={DETAIL} />
    </g>
  ),
  // Brug van boven: rechthoek met licht gebogen lange zijden
  brug: (color) => (
    <g>
      <path d="M8 30 Q50 20 92 30 L92 70 Q50 80 8 70 Z" fill={color} {...OUTLINE_PROPS} />
      <line x1="30" y1="26" x2="30" y2="74" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="50" y1="24" x2="50" y2="76" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="70" y1="26" x2="70" y2="74" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Balansbalk van boven: lange dunne rechthoek
  balansbalk: (color) => (
    <g>
      <rect x="4" y="40" width="92" height="20" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="14" y="30" width="10" height="40" rx="3" fill={color} {...OUTLINE_PROPS} />
      <rect x="76" y="30" width="10" height="40" rx="3" fill={color} {...OUTLINE_PROPS} />
      <line x1="4" y1="50" x2="96" y2="50" stroke={DETAIL} strokeWidth="1" />
    </g>
  ),
  // Korfbalpaal van boven: paal (cirkel) met korf (rechthoek) eraan vast
  korfpaal: (color) => (
    <g>
      <circle cx="30" cy="50" r="10" fill={color} {...OUTLINE_PROPS} />
      <rect x="38" y="34" width="52" height="32" rx="4" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="64" cy="50" rx="18" ry="12" fill="none" stroke={DETAIL_LIGHT} strokeWidth="2" />
      <line x1="50" y1="34" x2="50" y2="66" stroke={DETAIL} strokeWidth="1" />
      <line x1="64" y1="34" x2="64" y2="66" stroke={DETAIL} strokeWidth="1" />
      <line x1="78" y1="34" x2="78" y2="66" stroke={DETAIL} strokeWidth="1" />
    </g>
  ),
  // Plint van boven: rechthoek (bovenvlak) met naad
  plinth: (color) => (
    <g>
      <rect x="6" y="30" width="88" height="40" rx="3" fill={color} {...OUTLINE_PROPS} />
      <line x1="6" y1="50" x2="94" y2="50" stroke={DETAIL} strokeWidth="2" />
    </g>
  ),
  // Kastdeel van boven: kleinere rechthoek
  'box-part': (color) => (
    <g>
      <rect x="18" y="22" width="64" height="56" rx="3" fill={color} {...OUTLINE_PROPS} />
      <rect x="42" y="46" width="16" height="8" rx="2" fill={DETAIL} />
    </g>
  ),
  // Rechte lijn
  'lijn-recht': (color) => (
    <g>
      <rect x="4" y="45" width="92" height="10" rx="5" fill={color} />
    </g>
  ),
  // Gestippelde lijn
  'lijn-gestippeld': (color) => (
    <g>
      <rect x="4" y="45" width="92" height="10" rx="5" fill={color} opacity="0.9" />
      <rect x="4" y="45" width="92" height="10" rx="5" fill="none" stroke={OUTLINE} strokeWidth="1.5" strokeDasharray="10 8" />
    </g>
  ),
  // Lijn met pijl
  'lijn-pijl': (color) => (
    <g>
      <rect x="4" y="45" width="70" height="10" rx="5" fill={color} />
      <polygon points="68,35 96,50 68,65" fill={color} />
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Symbol glyphs — BOVENAANZICHT iconen op vast formaat
// ---------------------------------------------------------------------------

const SymbolGlyphs = {
  // Algemene bal van boven: cirkel
  ball: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <path d="M20 35 Q50 45 80 35" stroke={DETAIL} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M25 68 Q50 58 75 68" stroke={DETAIL} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
  ),
  // Basketbal van boven: cirkel met kenmerkende naden
  basketball: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <line x1="14" y1="50" x2="86" y2="50" stroke={DETAIL} strokeWidth="3" />
      <line x1="50" y1="14" x2="50" y2="86" stroke={DETAIL} strokeWidth="3" />
      <path d="M28 22 Q38 50 28 78" stroke={DETAIL} strokeWidth="3" fill="none" />
      <path d="M72 22 Q62 50 72 78" stroke={DETAIL} strokeWidth="3" fill="none" />
    </g>
  ),
  // Voetbal van boven: cirkel met vijfhoek en uitstralende lijnen
  soccerball: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <polygon points="50,38 60,45 56,58 44,58 40,45" fill={DETAIL} />
      <line x1="50" y1="38" x2="50" y2="16" stroke={DETAIL} strokeWidth="2.5" />
      <line x1="60" y1="45" x2="80" y2="36" stroke={DETAIL} strokeWidth="2.5" />
      <line x1="56" y1="58" x2="68" y2="78" stroke={DETAIL} strokeWidth="2.5" />
      <line x1="44" y1="58" x2="32" y2="78" stroke={DETAIL} strokeWidth="2.5" />
      <line x1="40" y1="45" x2="20" y2="36" stroke={DETAIL} strokeWidth="2.5" />
    </g>
  ),
  // Volleybal van boven: cirkel met gebogen paneellijnen
  volleyball: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <path d="M32 18 Q45 50 35 82" stroke={DETAIL} strokeWidth="3" fill="none" />
      <path d="M68 22 Q50 45 65 78" stroke={DETAIL} strokeWidth="3" fill="none" />
      <path d="M18 50 Q50 42 82 55" stroke={DETAIL} strokeWidth="3" fill="none" />
    </g>
  ),
  // Handbal van boven: cirkel met naadlijnen
  handball: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <path d="M28 32 Q50 38 72 32" stroke={DETAIL} strokeWidth="3" fill="none" />
      <path d="M30 68 Q50 60 70 68" stroke={DETAIL} strokeWidth="3" fill="none" />
      <path d="M50 18 Q55 50 50 82" stroke={DETAIL} strokeWidth="3" fill="none" />
    </g>
  ),
  // Korfbal van boven: cirkel met naadlijnen (ander patroon dan basketbal)
  korfball: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <line x1="22" y1="40" x2="78" y2="40" stroke={DETAIL} strokeWidth="3" />
      <path d="M28 65 Q50 55 72 65" stroke={DETAIL} strokeWidth="3" fill="none" />
      <path d="M50 14 Q42 50 50 86" stroke={DETAIL} strokeWidth="2.5" fill="none" />
    </g>
  ),
  // Hockeybal van boven: kleine cirkel met dimpels
  hockeyball: (color) => (
    <g>
      <circle cx="50" cy="50" r="30" fill={color} {...OUTLINE_PROPS} />
      <circle cx="42" cy="42" r="3" fill={DETAIL} />
      <circle cx="58" cy="42" r="3" fill={DETAIL} />
      <circle cx="50" cy="58" r="3" fill={DETAIL} />
      <circle cx="38" cy="55" r="2.5" fill={DETAIL} />
      <circle cx="62" cy="55" r="2.5" fill={DETAIL} />
    </g>
  ),
  // Tennisbal van boven: cirkel met karakteristieke gebogen naad
  tennisball: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <path d="M28 18 Q18 50 28 82" stroke={DETAIL_LIGHT} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M72 18 Q82 50 72 82" stroke={DETAIL_LIGHT} strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  ),
  // Medicijnbal van boven: cirkel met grijplijnen
  medicineball: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <line x1="30" y1="35" x2="70" y2="35" stroke={DETAIL} strokeWidth="3" strokeLinecap="round" />
      <line x1="25" y1="50" x2="75" y2="50" stroke={DETAIL} strokeWidth="3" strokeLinecap="round" />
      <line x1="30" y1="65" x2="70" y2="65" stroke={DETAIL} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  // Rugbybal van boven: ellips
  'oval-ball': (color) => (
    <g>
      <ellipse cx="50" cy="50" rx="40" ry="24" fill={color} {...OUTLINE_PROPS} transform="rotate(-20 50 50)" />
      <line x1="28" y1="42" x2="72" y2="58" stroke={DETAIL} strokeWidth="3" transform="rotate(-20 50 50)" strokeLinecap="round" />
    </g>
  ),
  // Ring van boven: donut (cirkel met gat)
  ring: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="18" fill="white" stroke={OUTLINE} strokeWidth="1.5" />
    </g>
  ),
  // Discus van boven: cirkel met binnenste cirkel
  disc: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="24" fill="none" stroke={DETAIL} strokeWidth="2" />
      <circle cx="50" cy="50" r="12" fill="none" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Pion van boven: buitenste cirkel (voet) + binnenste gevulde cirkel (top)
  cone: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="20" fill={color} stroke={DETAIL} strokeWidth="2" />
      <circle cx="50" cy="50" r="8" fill={DETAIL} />
      {/* Witte reflecterende band */}
      <circle cx="50" cy="50" r="28" fill="none" stroke={DETAIL_LIGHT} strokeWidth="4" strokeDasharray="20 156" />
    </g>
  ),
  // Markering/pionnetje van boven: kleine gevulde cirkel met ring
  marker: (color) => (
    <g>
      <circle cx="50" cy="50" r="24" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="12" fill="none" stroke={DETAIL_LIGHT} strokeWidth="2" />
    </g>
  ),
  // Zak van boven: afgerond vierkant
  bag: (color) => (
    <g>
      <rect x="18" y="18" width="64" height="64" rx="16" fill={color} {...OUTLINE_PROPS} />
      <path d="M35 30 Q50 22 65 30" stroke={DETAIL} strokeWidth="3" fill="none" strokeLinecap="round" />
      <line x1="50" y1="30" x2="50" y2="70" stroke={DETAIL} strokeWidth="1.5" strokeDasharray="4 4" />
    </g>
  ),
  // Blokken van boven: twee vierkanten
  blocks: (color) => (
    <g>
      <rect x="10" y="52" width="34" height="34" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="56" y="14" width="34" height="34" rx="4" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
  // Juggleballen van boven: drie cirkels in driehoek
  juggle: (color) => (
    <g>
      <circle cx="50" cy="25" r="16" fill={color} {...OUTLINE_PROPS} />
      <circle cx="28" cy="68" r="16" fill={color} {...OUTLINE_PROPS} />
      <circle cx="72" cy="68" r="16" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
  // Hesje van boven: vest-vorm met schouderbanden
  bib: (color) => (
    <g>
      <path d="M30 12 L42 12 L42 22 L58 22 L58 12 L70 12 L66 88 L34 88 Z" fill={color} {...OUTLINE_PROPS} />
      <path d="M42 22 Q50 30 58 22" stroke={DETAIL} strokeWidth="2.5" fill="none" />
      <rect x="42" y="45" width="16" height="20" rx="2" fill={DETAIL_LIGHT} />
    </g>
  ),
  // Honkbalbasis van boven: vijfhoek (home plate)
  base: (color) => (
    <g>
      <polygon points="50,10 85,35 70,88 30,88 15,35" fill={color} {...OUTLINE_PROPS} />
      <polygon points="50,20 75,38 64,78 36,78 25,38" fill="none" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Shuttle van boven: kurk (cirkel) met verenkrans eromheen
  shuttle: (color) => (
    <g>
      {/* Verenkrans */}
      <circle cx="50" cy="50" r="38" fill={color} opacity="0.35" {...OUTLINE_PROPS} />
      <line x1="50" y1="12" x2="50" y2="30" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="50" y1="70" x2="50" y2="88" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="12" y1="50" x2="30" y2="50" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="70" y1="50" x2="88" y2="50" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="23" y1="23" x2="36" y2="36" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="64" y1="64" x2="77" y2="77" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="77" y1="23" x2="64" y2="36" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="36" y1="64" x2="23" y2="77" stroke={DETAIL} strokeWidth="1.5" />
      {/* Kurk */}
      <circle cx="50" cy="50" r="16" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
  // Stopwatch van boven: cirkel met knop bovenop
  timer: (color) => (
    <g>
      <rect x="42" y="6" width="16" height="10" rx="3" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="56" r="32" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="56" r="24" fill="none" stroke={DETAIL_LIGHT} strokeWidth="2" />
      <line x1="50" y1="56" x2="50" y2="38" stroke={DETAIL} strokeWidth="3" strokeLinecap="round" />
      <line x1="50" y1="56" x2="62" y2="50" stroke={DETAIL} strokeWidth="2" strokeLinecap="round" />
      <circle cx="50" cy="56" r="3" fill={DETAIL} />
    </g>
  ),
  // Ballompomp van boven: T-vorm (handgreep + cilinder)
  pump: (color) => (
    <g>
      <rect x="30" y="8" width="40" height="10" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="42" y="18" width="16" height="60" rx="4" fill={color} {...OUTLINE_PROPS} />
      <rect x="34" y="78" width="32" height="12" rx="4" fill={color} {...OUTLINE_PROPS} />
      <line x1="50" y1="18" x2="50" y2="78" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Fluitje van boven: afgerond lichaam met kamer
  whistle: (color) => (
    <g>
      <rect x="14" y="38" width="50" height="24" rx="10" fill={color} {...OUTLINE_PROPS} />
      <circle cx="72" cy="50" r="14" fill={color} {...OUTLINE_PROPS} />
      <circle cx="72" cy="50" r="6" fill={DETAIL} />
      <rect x="58" y="44" width="10" height="12" fill={color} />
    </g>
  ),
  // Racket van boven: ovaal blad + steel
  racket: (color) => (
    <g>
      <ellipse cx="58" cy="30" rx="24" ry="28" fill={color} opacity="0.3" {...OUTLINE_PROPS} />
      <line x1="46" y1="12" x2="46" y2="48" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="58" y1="6" x2="58" y2="54" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="70" y1="12" x2="70" y2="48" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="36" y1="30" x2="80" y2="30" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="44" y1="54" x2="24" y2="88" stroke={color} strokeWidth="8" strokeLinecap="round" />
    </g>
  ),
  // Paddle van boven: ronde blad + steel
  paddle: (color) => (
    <g>
      <circle cx="55" cy="32" r="24" fill={color} {...OUTLINE_PROPS} />
      <line x1="40" y1="50" x2="22" y2="86" stroke={color} strokeWidth="9" strokeLinecap="round" />
      <line x1="40" y1="50" x2="22" y2="86" stroke={OUTLINE} strokeWidth="1.5" />
    </g>
  ),
  // Tafeltennisbal van boven: kleine cirkel
  'table-tennis-ball': (color) => (
    <g>
      <circle cx="50" cy="50" r="30" fill={color} {...OUTLINE_PROPS} />
      <path d="M25 35 Q50 50 75 35" stroke={DETAIL} strokeWidth="2" fill="none" />
      <path d="M25 65 Q50 50 75 65" stroke={DETAIL} strokeWidth="2" fill="none" />
    </g>
  ),
  // Softbal van boven: cirkel met naadpatroon
  softball: (color) => (
    <g>
      <circle cx="50" cy="50" r="34" fill={color} {...OUTLINE_PROPS} />
      <path d="M30 30 Q50 38 70 30" stroke={DETAIL} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M30 70 Q50 62 70 70" stroke={DETAIL} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M35 25 Q28 50 35 75" stroke={DETAIL} strokeWidth="2" fill="none" />
      <path d="M65 25 Q72 50 65 75" stroke={DETAIL} strokeWidth="2" fill="none" />
    </g>
  ),
  // Schuimbal van boven: cirkel met stippen (textuur)
  'foam-ball': (color) => (
    <g>
      <circle cx="50" cy="50" r="34" fill={color} {...OUTLINE_PROPS} />
      <circle cx="38" cy="38" r="3" fill={DETAIL} />
      <circle cx="58" cy="34" r="3" fill={DETAIL} />
      <circle cx="66" cy="52" r="3" fill={DETAIL} />
      <circle cx="42" cy="62" r="3" fill={DETAIL} />
      <circle cx="56" cy="66" r="3" fill={DETAIL} />
      <circle cx="34" cy="52" r="3" fill={DETAIL} />
    </g>
  ),
  // Speelbal van boven: cirkel met ster
  'play-ball': (color) => (
    <g>
      <circle cx="50" cy="50" r="34" fill={color} {...OUTLINE_PROPS} />
      <polygon points="50,28 54,42 68,42 57,51 61,65 50,56 39,65 43,51 32,42 46,42" fill={DETAIL_LIGHT} />
    </g>
  ),
  // Kogel van boven: effen metalen cirkel
  'shot-put': (color) => (
    <g>
      <circle cx="50" cy="50" r="32" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="22" fill="none" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Stuiterbal van boven: cirkel
  'bounce-ball': (color) => (
    <g>
      <circle cx="50" cy="50" r="30" fill={color} {...OUTLINE_PROPS} />
      <path d="M28 38 Q50 48 72 38" stroke={DETAIL} strokeWidth="2.5" fill="none" />
    </g>
  ),
  // Strandbal van boven: cirkel met segmenten
  'beach-ball': (color) => (
    <g>
      <circle cx="50" cy="50" r="34" fill={color} {...OUTLINE_PROPS} />
      <path d="M50 16 Q30 50 50 84" stroke={DETAIL_LIGHT} strokeWidth="5" fill="none" />
      <path d="M50 16 Q70 50 50 84" stroke={DETAIL_LIGHT} strokeWidth="5" fill="none" />
      <path d="M20 35 Q50 42 80 35" stroke={DETAIL_LIGHT} strokeWidth="5" fill="none" />
      <path d="M20 65 Q50 58 80 65" stroke={DETAIL_LIGHT} strokeWidth="5" fill="none" />
    </g>
  ),
  // Gatenbal van boven: cirkel met gaten
  gatenbal: (color) => (
    <g>
      <circle cx="50" cy="50" r="36" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="18" fill="white" stroke={OUTLINE} strokeWidth="1.5" />
      <circle cx="50" cy="22" r="4" fill={DETAIL} />
      <circle cx="50" cy="78" r="4" fill={DETAIL} />
      <circle cx="22" cy="50" r="4" fill={DETAIL} />
      <circle cx="78" cy="50" r="4" fill={DETAIL} />
      <circle cx="30" cy="30" r="4" fill={DETAIL} />
      <circle cx="70" cy="70" r="4" fill={DETAIL} />
      <circle cx="70" cy="30" r="4" fill={DETAIL} />
      <circle cx="30" cy="70" r="4" fill={DETAIL} />
    </g>
  ),
  // Hoelahoop van boven: dikke ring
  'hula-hoop': (color) => (
    <g>
      <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="8" />
      <circle cx="50" cy="50" r="40" fill="none" stroke={OUTLINE} strokeWidth="1.5" />
      <circle cx="50" cy="50" r="33" fill="none" stroke={DETAIL} strokeWidth="1" />
    </g>
  ),
  // Werpringen van boven: drie concentrische ringen
  'throwing-rings': (color) => (
    <g>
      <circle cx="50" cy="50" r="38" fill="none" stroke={color} strokeWidth="6" />
      <circle cx="50" cy="50" r="38" fill="none" stroke={OUTLINE} strokeWidth="1.5" />
      <circle cx="50" cy="50" r="26" fill="none" stroke={color} strokeWidth="6" />
      <circle cx="50" cy="50" r="26" fill="none" stroke={OUTLINE} strokeWidth="1.5" />
      <circle cx="50" cy="50" r="14" fill="none" stroke={color} strokeWidth="6" />
      <circle cx="50" cy="50" r="14" fill="none" stroke={OUTLINE} strokeWidth="1.5" />
    </g>
  ),
  // Badmintonracket van boven: ovaal blad + dunne steel
  'badminton-racket': (color) => (
    <g>
      <ellipse cx="58" cy="28" rx="20" ry="26" fill={color} opacity="0.3" {...OUTLINE_PROPS} />
      <line x1="48" y1="10" x2="48" y2="46" stroke={DETAIL} strokeWidth="1" />
      <line x1="58" y1="4" x2="58" y2="52" stroke={DETAIL} strokeWidth="1" />
      <line x1="68" y1="10" x2="68" y2="46" stroke={DETAIL} strokeWidth="1" />
      <line x1="40" y1="28" x2="76" y2="28" stroke={DETAIL} strokeWidth="1" />
      <line x1="46" y1="50" x2="30" y2="90" stroke={color} strokeWidth="6" strokeLinecap="round" />
    </g>
  ),
  // Tennisracket van boven: groter ovaal blad + steel
  'tennis-racket': (color) => (
    <g>
      <ellipse cx="56" cy="30" rx="26" ry="30" fill={color} opacity="0.3" {...OUTLINE_PROPS} />
      <line x1="42" y1="10" x2="42" y2="50" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="56" y1="2" x2="56" y2="58" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="70" y1="10" x2="70" y2="50" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="34" y1="30" x2="78" y2="30" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="42" y1="56" x2="24" y2="88" stroke={color} strokeWidth="9" strokeLinecap="round" />
    </g>
  ),
  // Squashracket van boven: traanvormig blad + steel
  'squash-racket': (color) => (
    <g>
      <path d="M58 8 Q80 18 76 40 Q72 58 54 56 Q38 52 40 32 Q42 12 58 8 Z" fill={color} opacity="0.3" {...OUTLINE_PROPS} />
      <line x1="50" y1="16" x2="50" y2="50" stroke={DETAIL} strokeWidth="1" />
      <line x1="64" y1="12" x2="64" y2="52" stroke={DETAIL} strokeWidth="1" />
      <line x1="44" y1="32" x2="72" y2="32" stroke={DETAIL} strokeWidth="1" />
      <line x1="48" y1="56" x2="34" y2="84" stroke={color} strokeWidth="7" strokeLinecap="round" />
    </g>
  ),
  // Basket van boven: ring (cirkel) met backboard (rechthoek)
  basket: (color) => (
    <g>
      <rect x="10" y="6" width="80" height="24" rx="3" fill={color} {...OUTLINE_PROPS} />
      <rect x="20" y="12" width="60" height="12" rx="2" fill="none" stroke={DETAIL_LIGHT} strokeWidth="1.5" />
      <circle cx="50" cy="62" r="22" fill="none" stroke={color} strokeWidth="6" />
      <circle cx="50" cy="62" r="22" fill="none" stroke={OUTLINE} strokeWidth="1.5" />
      {/* Netindicatie */}
      <line x1="35" y1="75" x2="42" y2="92" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="50" y1="84" x2="50" y2="95" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="65" y1="75" x2="58" y2="92" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="28" y1="62" x2="38" y2="62" stroke={DETAIL} strokeWidth="1.5" />
      <line x1="62" y1="62" x2="72" y2="62" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Korf van boven: cirkel (opening van de korf) met paalaansluiting
  korf: (color) => (
    <g>
      <rect x="6" y="44" width="20" height="12" rx="3" fill={color} {...OUTLINE_PROPS} />
      <circle cx="58" cy="50" r="30" fill={color} {...OUTLINE_PROPS} />
      <circle cx="58" cy="50" r="20" fill="none" stroke={DETAIL_LIGHT} strokeWidth="2" />
      <line x1="58" y1="20" x2="58" y2="80" stroke={DETAIL} strokeWidth="1" />
      <line x1="28" y1="50" x2="88" y2="50" stroke={DETAIL} strokeWidth="1" />
      <line x1="37" y1="29" x2="79" y2="71" stroke={DETAIL} strokeWidth="1" />
      <line x1="79" y1="29" x2="37" y2="71" stroke={DETAIL} strokeWidth="1" />
    </g>
  ),
  // Leerling van boven: cirkel (hoofd) + ovaal (schouders/lichaam)
  leerling: (color) => (
    <g>
      {/* Schouders/lichaam van boven */}
      <ellipse cx="50" cy="62" rx="22" ry="28" fill={color} {...OUTLINE_PROPS} />
      {/* Hoofd van boven */}
      <circle cx="50" cy="32" r="16" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="32" r="8" fill={DETAIL} opacity="0.3" />
    </g>
  ),
  // Groep leerlingen van boven: drie persoontjes in driehoek
  'leerling-groep': (color) => (
    <g>
      <ellipse cx="50" cy="58" rx="14" ry="18" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="36" r="10" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="24" cy="78" rx="12" ry="15" fill={color} {...OUTLINE_PROPS} />
      <circle cx="24" cy="60" r="8" fill={color} {...OUTLINE_PROPS} />
      <ellipse cx="76" cy="78" rx="12" ry="15" fill={color} {...OUTLINE_PROPS} />
      <circle cx="76" cy="60" r="8" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
  // Docent van boven: zoals leerling maar met pet (onderscheidend)
  docent: (color) => (
    <g>
      <ellipse cx="50" cy="62" rx="22" ry="28" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="32" r="16" fill={color} {...OUTLINE_PROPS} />
      {/* Pet: klein rechthoekje op het hoofd */}
      <rect x="38" y="14" width="24" height="8" rx="3" fill={DETAIL} />
      <rect x="58" y="16" width="10" height="4" rx="2" fill={DETAIL} />
      {/* Fluitje om de nek */}
      <circle cx="50" cy="52" r="4" fill={DETAIL_LIGHT} {...OUTLINE_PROPS} />
    </g>
  ),
  // Pijl naar rechts (plat op de vloer)
  'pijl-rechts': (color) => (
    <g>
      <rect x="8" y="42" width="64" height="16" rx="8" fill={color} />
      <polygon points="64,28 94,50 64,72" fill={color} />
    </g>
  ),
  // Pijl naar links
  'pijl-links': (color) => (
    <g>
      <rect x="28" y="42" width="64" height="16" rx="8" fill={color} />
      <polygon points="36,28 6,50 36,72" fill={color} />
    </g>
  ),
  // Pijl omhoog
  'pijl-omhoog': (color) => (
    <g>
      <rect x="42" y="28" width="16" height="64" rx="8" fill={color} />
      <polygon points="28,36 50,6 72,36" fill={color} />
    </g>
  ),
  // Pijl omlaag
  'pijl-omlaag': (color) => (
    <g>
      <rect x="42" y="8" width="16" height="64" rx="8" fill={color} />
      <polygon points="28,64 50,94 72,64" fill={color} />
    </g>
  ),
  // Gebogen pijl
  'pijl-bocht': (color) => (
    <g>
      <path d="M15 80 Q15 30 62 30" stroke={color} strokeWidth="12" strokeLinecap="round" fill="none" />
      <polygon points="48,12 78,30 48,48" fill={color} />
    </g>
  ),
  // Looplijn: gestippelde gebogen lijn met pijlpunt
  looplijn: (color) => (
    <g>
      <path d="M10 70 Q30 30 50 50 T88 30" stroke={color} strokeWidth="7" strokeDasharray="10 7" strokeLinecap="round" fill="none" />
      <polygon points="72,16 94,28 76,44" fill={color} />
    </g>
  ),
  // Dopje van boven: cirkel met binnenste cirkel (ribbels)
  dopje: (color) => (
    <g>
      <circle cx="50" cy="50" r="32" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="22" fill="none" stroke={DETAIL} strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="50" cy="50" r="10" fill={DETAIL} opacity="0.4" />
    </g>
  ),
  // Halter van boven: twee gewichten (cirkels) verbonden door staaf
  dumbbell: (color) => (
    <g>
      <rect x="30" y="44" width="40" height="12" rx="6" fill={color} {...OUTLINE_PROPS} />
      <circle cx="20" cy="50" r="18" fill={color} {...OUTLINE_PROPS} />
      <circle cx="80" cy="50" r="18" fill={color} {...OUTLINE_PROPS} />
      <circle cx="20" cy="50" r="8" fill={DETAIL} opacity="0.3" />
      <circle cx="80" cy="50" r="8" fill={DETAIL} opacity="0.3" />
    </g>
  ),
  // Kettlebell van boven: cirkel (gewicht) met handgreep-boog
  kettlebell: (color) => (
    <g>
      <circle cx="50" cy="58" r="30" fill={color} {...OUTLINE_PROPS} />
      <path d="M32 36 Q32 10 50 10 Q68 10 68 36" stroke={color} strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M32 36 Q32 10 50 10 Q68 10 68 36" stroke={OUTLINE} strokeWidth="1.5" fill="none" />
      <circle cx="50" cy="58" r="18" fill="none" stroke={DETAIL} strokeWidth="1.5" />
    </g>
  ),
  // Balansboard/wobbelboard van boven: ronde plaat
  balansboard: (color) => (
    <g>
      <circle cx="50" cy="50" r="38" fill={color} {...OUTLINE_PROPS} />
      <circle cx="50" cy="50" r="28" fill="none" stroke={DETAIL} strokeWidth="1.5" strokeDasharray="6 4" />
      <circle cx="50" cy="50" r="6" fill={DETAIL} opacity="0.4" />
    </g>
  ),
  // EHBO-koffer van boven: rechthoek met wit kruis
  ehbo: (color) => (
    <g>
      <rect x="12" y="20" width="76" height="60" rx="8" fill={color} {...OUTLINE_PROPS} />
      <rect x="43" y="32" width="14" height="36" rx="2" fill="white" />
      <rect x="32" y="43" width="36" height="14" rx="2" fill="white" />
      <rect x="40" y="12" width="20" height="10" rx="3" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
  // Ballenrek van boven: rechthoekig frame met ballen erin
  ballenrek: (color) => (
    <g>
      <rect x="8" y="14" width="84" height="72" rx="4" fill="none" stroke={color} strokeWidth="6" />
      <rect x="8" y="14" width="84" height="72" rx="4" fill="none" stroke={OUTLINE} strokeWidth="1.5" />
      <line x1="8" y1="50" x2="92" y2="50" stroke={color} strokeWidth="4" />
      <circle cx="30" cy="32" r="12" fill={color} {...OUTLINE_PROPS} />
      <circle cx="62" cy="32" r="12" fill={color} {...OUTLINE_PROPS} />
      <circle cx="30" cy="68" r="12" fill={color} {...OUTLINE_PROPS} />
      <circle cx="62" cy="68" r="12" fill={color} {...OUTLINE_PROPS} />
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

// A glyph's artwork location is not the same as its placement mode. For
// example, a jump rope is an icon while a balance board is a footprint. Use
// one explicit registry instead of silently trying the other registry.
const AllGlyphs = { ...FootprintGlyphs, ...SymbolGlyphs };

const MissingGlyph = () => (
  <g data-glyph-error="true">
    <rect x="0" y="0" width="100" height="100" fill="#fee2e2" stroke="#b91c1c" strokeWidth="4" />
    <text x="50" y="68" textAnchor="middle" fontSize="64" fontFamily="Arial, sans-serif" fill="#b91c1c">?</text>
  </g>
);

const resolveGlyph = (key) => AllGlyphs[key] || MissingGlyph;

export const ItemGlyphSVG = ({ item, x = 0, y = 0, width = 1, height = 1, rotation = 0 }) => {
  if (!item) return null;

  const color = item.color || '#64748b';
  const key = item.imageKey || 'ball';
  const renderGlyph = resolveGlyph(key);
  const viewBox = getGlyphViewBox(item, key);

  return (
    <g transform={getGlyphTransform({ x, y, width, height, rotation }, viewBox)}>
      {renderGlyph(color)}
    </g>
  );
};

export const ItemLegendIcon = ({ item, size = 32 }) => {
  if (!item) return null;

  const color = item.color || '#64748b';
  const key = item.imageKey || 'ball';
  const renderGlyph = resolveGlyph(key);

  return (
    <svg width={size} height={size} viewBox={getGlyphViewBoxString(item, key)} aria-hidden="true">
      {renderGlyph(color)}
    </svg>
  );
};
