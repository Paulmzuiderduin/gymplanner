/**
 * Gedeelde planner-utilities — gebruikt door zowel PlannerTab als StandalonePlanner.
 * Voorkomt dat bugs op twee plekken gerepareerd moeten worden.
 */

export const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

export const isFiniteNumber = (value) =>
  typeof value === 'number' && Number.isFinite(value);

/** Toon meterwaarden met maximaal twee decimalen, zonder floating-pointruis. */
export const formatMeters = (value) =>
  isFiniteNumber(value) ? String(Number(value.toFixed(2))) : '0';

export const MIN_MATERIAL_SCALE = 0.25;
export const MAX_MATERIAL_SCALE = 4;
export const DEFAULT_MATERIAL_SCALE = 1;

/**
 * Minimum symboolgrootte, relatief aan de zaalafmetingen.
 * Bij grote zalen schalen pictogrammen mee zodat ze zichtbaar blijven.
 */
export const getMinSymbolSize = (venueDimensions = { width: 0, height: 0 }) => {
  const minDim = Math.min(venueDimensions.width, venueDimensions.height);
  return Math.max(0.6, minDim * 0.045);
};

/**
 * Parseer een numerieke invoer zonder lege strings of gedeeltelijke
 * keystrokes in 0 om te zetten. Retourneert null als de waarde niet finite,
 * niet numeriek of buiten de grenzen valt.
 */
export const parseBoundedNumber = (value, { min = -Infinity, max = Infinity } = {}) => {
  let numeric;
  if (isFiniteNumber(value)) {
    numeric = value;
  } else if (typeof value === 'string' && value.trim() !== '') {
    // Ondersteun ook een komma als decimaal scheidingsteken. De regex
    // voorkomt dat Number('0x10') of andere niet-decimale waarden worden
    // geaccepteerd.
    const normalized = value.trim().replace(',', '.');
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)) return null;
    numeric = Number(normalized);
  } else {
    return null;
  }

  if (!Number.isFinite(numeric) || numeric < min || numeric > max) return null;
  return numeric;
};

/** Venue-dimensies worden op één decimaal vastgelegd, maar alleen na validatie. */
export const parseDimensionValue = (value, max = 100) => {
  const numeric = parseBoundedNumber(value, { min: 5, max });
  if (numeric === null) return null;
  const rounded = Number(numeric.toFixed(1));
  return rounded >= 5 && rounded <= max ? rounded : null;
};

// ---------------------------------------------------------------------------
// Tekstlayout — één bron voor canvas, properties en SVG-export
// ---------------------------------------------------------------------------

export const TEXT_LINE_HEIGHT_FACTOR = 1.4;
export const TEXT_WIDTH_FACTOR = 0.55;

export const getTextLines = (text) =>
  String(text ?? '').replace(/\r\n?/g, '\n').split('\n');

/**
 * Bereken de natuurlijke afmetingen van een tekstlabel. Een regel is
 * fontSize * 1.4 hoog; de breedte wordt bepaald door de langste regel.
 */
export const getTextLayout = (text, fontSize = 0.8) => {
  const size = isFiniteNumber(fontSize) && fontSize > 0 ? fontSize : 0.8;
  const lines = getTextLines(text);
  const lineHeight = size * TEXT_LINE_HEIGHT_FACTOR;
  const width = Math.max(
    1,
    ...lines.map((line) => line.length * size * TEXT_WIDTH_FACTOR),
  );
  return {
    lines,
    fontSize: size,
    lineHeight,
    width,
    height: lines.length * lineHeight,
  };
};

/** Posities van de regels,shared door de React-canvas en de SVG-export. */
export const getTextLinePositions = (layout, centerX, centerY) =>
  layout.lines.map((line, index) => ({
    text: line,
    x: centerX,
    y: centerY + (index - (layout.lines.length - 1) / 2) * layout.lineHeight,
  }));

/** Tekstlabels hebben altijd naturally berekende bounds, ook bij oude data. */
export const getPlacementDimensions = (placement) => {
  if (placement?.type === 'text') {
    const layout = getTextLayout(placement.text, placement.fontSize);
    return { widthM: layout.width, heightM: layout.height };
  }
  return {
    widthM: isFiniteNumber(placement?.widthM) && placement.widthM > 0 ? placement.widthM : 0,
    heightM: isFiniteNumber(placement?.heightM) && placement.heightM > 0 ? placement.heightM : 0,
  };
};

export const getPlacementCenter = (placement) => {
  const { widthM, heightM } = getPlacementDimensions(placement);
  return {
    xM: (isFiniteNumber(placement?.xM) ? placement.xM : 0) + widthM / 2,
    yM: (isFiniteNumber(placement?.yM) ? placement.yM : 0) + heightM / 2,
  };
};

/** Oorspronkelijke materiaalmaat en 0,5 m-basis voor legacy-schaalafleiding. */
export const getOriginalMaterialSize = (item) => {
  if (item?.renderMode === 'footprint' && isFiniteNumber(item.width) && item.width > 0
    && isFiniteNumber(item.height) && item.height > 0) {
    return { widthM: item.width, heightM: item.height };
  }
  return { widthM: 0.5, heightM: 0.5 };
};

export const normalizeMaterialScale = (value) => {
  if (!isFiniteNumber(value)) return DEFAULT_MATERIAL_SCALE;
  return Math.min(MAX_MATERIAL_SCALE, Math.max(MIN_MATERIAL_SCALE, value));
};

export const getMaterialScale = (placement, item) => {
  if (isFiniteNumber(placement?.sizeScale) && placement.sizeScale > 0) {
    return normalizeMaterialScale(placement.sizeScale);
  }
  const original = getOriginalMaterialSize(item);
  const current = getPlacementDimensions(placement);
  return original.widthM > 0 && current.widthM > 0
    ? normalizeMaterialScale(current.widthM / original.widthM)
    : DEFAULT_MATERIAL_SCALE;
};

/**
 * Symboolgrootte voor canvas en export. Bij nieuwe plaatsingen zijn
 * sizeScale en widthM/heightM synchroon met deze grootte.
 * Legacy-plaatsingen zonder sizeScale behouden hun oude max()-gedrag.
 */
export const getSymbolPlacementSize = (placement, minSymbolSize = 0.6) => {
  if (isFiniteNumber(placement?.sizeScale) && placement.sizeScale > 0) {
    return minSymbolSize * normalizeMaterialScale(placement.sizeScale);
  }
  const { widthM } = getPlacementDimensions(placement);
  return Math.max(minSymbolSize, widthM);
};

/** Herbereken tekstbounds na een tekst- of lettergrootte-wijziging. */
export const withTextLayout = (placement, updates = {}) => {
  const next = { ...placement, ...updates };
  if (next?.type !== 'text') return next;
  const layout = getTextLayout(next.text, next.fontSize);
  return {
    ...next,
    fontSize: layout.fontSize,
    widthM: Number(layout.width.toFixed(2)),
    heightM: Number(layout.height.toFixed(2)),
  };
};

// ---------------------------------------------------------------------------
// Rotatie-bewuste clamping
// ---------------------------------------------------------------------------

/**)AABB-grootte van een rond het midden geroteerde rechthoek. */
export const getRotatedPlacementSize = (placement) => {
  const { widthM, heightM } = getPlacementDimensions(placement);
  const rotation = isFiniteNumber(placement?.rotation) ? placement.rotation : 0;
  const radians = (rotation * Math.PI) / 180;
  const rawCos = Math.abs(Math.cos(radians));
  const rawSin = Math.abs(Math.sin(radians));
  // Vermeid floating-point restjes bij exacte kwartdraaiingen.
  const cos = rawCos < 1e-12 ? 0 : rawCos;
  const sin = rawSin < 1e-12 ? 0 : rawSin;
  return {
    widthM: widthM * cos + heightM * sin,
    heightM: widthM * sin + heightM * cos,
  };
};

const clampCenter = (center, rotatedSize, venueSize) => {
  if (rotatedSize >= venueSize) return venueSize / 2;
  return Math.max(rotatedSize / 2, Math.min(center, venueSize - rotatedSize / 2));
};

/**
 * Clamp een placement binnen de venue bounds. xM/yM blijven de linker-boven-
 * hoek van de ongeroتهerde rechthoek; de geroteerde AABB wordt binnen de
 * venue gehouden. Als de AABB groter is dan de venue, centreert de placement.
 */
export const clampPlacementToVenue = (placement, dimensions) => {
  const venueWidth = isFiniteNumber(dimensions?.width) ? Math.max(0, dimensions.width) : 0;
  const venueHeight = isFiniteNumber(dimensions?.height) ? Math.max(0, dimensions.height) : 0;
  let next = placement;

  // Een item dat groter is dan de zaal kan niet alleen gecentreerd worden:
  // dan valt het nog steeds buiten de viewBox. Schaal zo'n item proportioneel
  // (tekst via het lettertype) zodat ook na een zaalverkleining alles zichtbaar
  // blijft. Normaal grote items blijven exact dezelfde maat houden.
  const originalRotated = getRotatedPlacementSize(next);
  if (venueWidth > 0 && venueHeight > 0 && originalRotated.widthM > 0 && originalRotated.heightM > 0) {
    const scale = Math.min(
      1,
      venueWidth / originalRotated.widthM,
      venueHeight / originalRotated.heightM,
    );
    if (scale < 1) {
      if (next.type === 'text') {
        const currentFontSize = isFiniteNumber(next.fontSize) && next.fontSize > 0 ? next.fontSize : 0.8;
        next = withTextLayout(next, { fontSize: currentFontSize * scale });
      } else {
        const previousSizeScale = isFiniteNumber(next.sizeScale) && next.sizeScale > 0
          ? next.sizeScale
          : null;
        next = {
          ...next,
          widthM: next.widthM * scale,
          heightM: next.heightM * scale,
          ...(previousSizeScale === null ? {} : { sizeScale: previousSizeScale * scale }),
        };
      }
    }
  }

  const { widthM, heightM } = getPlacementDimensions(next);
  const rotated = getRotatedPlacementSize(next);
  const center = getPlacementCenter(next);
  const centerX = clampCenter(center.xM, rotated.widthM, venueWidth);
  const centerY = clampCenter(center.yM, rotated.heightM, venueHeight);
  return {
    ...next,
    xM: centerX - widthM / 2,
    yM: centerY - heightM / 2,
  };
};

/** Schaal een materiaal proportioneel rond zijn midden en houd het binnen de zaal. */
export const resizeMaterialPlacement = (placement, item, scale, venueDimensions) => {
  if (!placement || placement.type === 'text' || !item) return placement;
  const original = getOriginalMaterialSize(item);
  const safeScale = normalizeMaterialScale(scale);
  const center = getPlacementCenter(placement);
  const isFootprint = item.renderMode === 'footprint';
  const symbolSize = getMinSymbolSize(venueDimensions) * safeScale;
  const widthM = isFootprint ? original.widthM * safeScale : symbolSize;
  const heightM = isFootprint ? original.heightM * safeScale : symbolSize;
  const next = {
    ...placement,
    widthM,
    heightM,
    sizeScale: safeScale,
    xM: center.xM - widthM / 2,
    yM: center.yM - heightM / 2,
  };
  return venueDimensions ? clampPlacementToVenue(next, venueDimensions) : next;
};

/** Clamp materiaal; bestaande schalen worden naar de huidige zaalmaat gesynchroniseerd. */
export const clampMaterialPlacementToVenue = (placement, item, venueDimensions) => {
  const effectiveItem = item || (placement?.renderMode === 'icon' || placement?.renderMode === 'symbol'
    ? { renderMode: placement.renderMode }
    : null);
  if (placement?.type === 'text' || !effectiveItem || placement?.sizeScale === undefined) {
    return clampPlacementToVenue(placement, venueDimensions);
  }
  const scale = isFiniteNumber(placement.sizeScale) && placement.sizeScale > 0
    ? placement.sizeScale
    : DEFAULT_MATERIAL_SCALE;
  return resizeMaterialPlacement(placement, effectiveItem, normalizeMaterialScale(scale), venueDimensions);
};

/**
 * Verplaats een placement relatief mee met een zaalwijziging. Het midden
 * behoudt zijn procentuele positie; alleen een overlap met de rand wordt
 * daarna geclamped. Footprints behouden hun echte grootte wanneer ze passen,
 * symbolen schalen mee met de zaal en rotatie blijft behouden.
 */
export const remapPlacementToVenue = (placement, item, oldDimensions, newDimensions) => {
  if (!placement || !oldDimensions || !newDimensions) return placement;
  const oldCenter = getPlacementCenter(placement);
  const relativeX = oldDimensions.width > 0 ? oldCenter.xM / oldDimensions.width : 0.5;
  const relativeY = oldDimensions.height > 0 ? oldCenter.yM / oldDimensions.height : 0.5;
  const resized = clampMaterialPlacementToVenue(placement, item, newDimensions);
  const { widthM, heightM } = getPlacementDimensions(resized);
  const remapped = {
    ...resized,
    xM: relativeX * newDimensions.width - widthM / 2,
    yM: relativeY * newDimensions.height - heightM / 2,
  };
  return clampPlacementToVenue(remapped, newDimensions);
};

export const resetMaterialPlacement = (placement, item, venueDimensions) =>
  resizeMaterialPlacement(placement, item, DEFAULT_MATERIAL_SCALE, venueDimensions);

/** Clamp alle placements in een array */
export const clampPlacements = (placements, dims) =>
  (Array.isArray(placements) ? placements : []).map((p) => clampPlacementToVenue(p, dims));

/** Bereken de volgende zIndex (max + 1, niet length + 1) */
export const nextZIndex = (placements) =>
  placements.reduce((max, p) => Math.max(max, p.zIndex || 0), 0) + 1;

/** Clamp een X-coördinaat met lower- en upper-bound (ongeroteerd). */
export const clampX = (x, widthM, venueWidth) =>
  Math.max(0, Math.min(x, Math.max(0, venueWidth - widthM)));

/** Clamp een Y-coördinaat met lower- and upper-bound (ongeroteerd). */
export const clampY = (y, heightM, venueHeight) =>
  Math.max(0, Math.min(y, Math.max(0, venueHeight - heightM)));

/** Maak een nieuwe materiaal-placement */
export const createMaterialPlacement = ({ item, xM, yM, zIndex, venueDimensions }) => {
  const isFootprint = item.renderMode === 'footprint';
  const symbolSize = getMinSymbolSize(venueDimensions);
  return {
    id: `placement_${generateId()}`,
    inventoryItemId: item.id,
    xM: Number(xM.toFixed(2)),
    yM: Number(yM.toFixed(2)),
    widthM: isFootprint ? item.width : symbolSize,
    heightM: isFootprint ? item.height : symbolSize,
    rotation: 0,
    quantity: 1,
    renderMode: item.renderMode,
    sizeScale: DEFAULT_MATERIAL_SCALE,
    zIndex,
  };
};

/** Maak een nieuwe tekst-placement met exacte multiline-bounds. */
export const createTextPlacement = ({ text, fontSize = 0.8, xM, yM, zIndex, color, fontWeight }) => {
  const layout = getTextLayout(text, fontSize);
  return {
    id: `placement_${generateId()}`,
    type: 'text',
    text,
    fontSize: layout.fontSize,
    color: color || '#1E293B',
    fontWeight: fontWeight || 'bold',
    xM: Number(xM.toFixed(2)),
    yM: Number(yM.toFixed(2)),
    widthM: Number(layout.width.toFixed(2)),
    heightM: Number(layout.height.toFixed(2)),
    rotation: 0,
    zIndex,
  };
};

/** Kopieer plaatsingen voor een andere LVF-fase, met unieke id's. */
export const copyPlacements = (placements, idGenerator = generateId) =>
  (Array.isArray(placements) ? placements : []).map((placement) => ({
    ...placement,
    id: `placement_${idGenerator()}`,
  }));

/** Dupliceer een placement met nieuwe id en offset, rotatie-bewust geclamped. */
export const duplicatePlacement = (placement, venueDimensions, zIndex, offset = 0.5) => {
  const copy = withTextLayout({
    ...placement,
    xM: (isFiniteNumber(placement.xM) ? placement.xM : 0) + offset,
    yM: (isFiniteNumber(placement.yM) ? placement.yM : 0) + offset,
  });
  const clamped = clampPlacementToVenue(copy, venueDimensions);
  return {
    ...clamped,
    id: `placement_${generateId()}`,
    xM: Number(clamped.xM.toFixed(2)),
    yM: Number(clamped.yM.toFixed(2)),
    zIndex,
  };
};

/** Is dit een tekst-placement? */
export const isTextPlacement = (p) => p?.type === 'text';

/** Geschatte breedte van een tekst-label (langste regel bij multiline). */
export const estimateTextWidth = (text, fontSize) =>
  getTextLayout(text, fontSize).width;

/** Geschatte hoogte van een tekst-label; optioneel met meerdelige tekst. */
export const estimateTextHeight = (fontSize, text = '') =>
  getTextLayout(text, fontSize).height;

// ---------------------------------------------------------------------------
// Standalone localStorage — numerieke validatie en normalisatie
// ---------------------------------------------------------------------------

const PLACEMENT_NUMERIC_FIELDS = [
  'xM', 'yM', 'widthM', 'heightM', 'rotation', 'zIndex', 'quantity', 'fontSize',
];

/**
 * Valideer opgeslagen plaatsingen voordat ze de canvas bereiken. Verplichte
 * coördinaten en materiële afmetingen moeten echte finite getallen zijn;
 * numerieke strings worden niet stilzwijgend gecoerceerd. Optionele velden
 * krijgen een veilige default en tekstbounds worden opnieuw berekend. Een
 * ongeldige sizeScale laat de placement niet verdwijnen.
 */
export const normalizeStandalonePlacements = (placements, venueDimensions, inventoryLookup = null) =>
  (Array.isArray(placements) ? placements : []).map((placement) => {
    if (
      !placement ||
      typeof placement !== 'object' ||
      typeof placement.id !== 'string' ||
      placement.id.length === 0
    ) return null;

    if (PLACEMENT_NUMERIC_FIELDS.some((field) =>
      placement[field] !== undefined && !isFiniteNumber(placement[field])
    )) return null;

    if (!isFiniteNumber(placement.xM) || !isFiniteNumber(placement.yM)) return null;

    const isText = placement.type === 'text';
    if (!isText && typeof placement.inventoryItemId !== 'string') return null;
    if (isText && typeof placement.text !== 'string') return null;

    if (!isText && (
      !isFiniteNumber(placement.widthM) || placement.widthM <= 0 ||
      !isFiniteNumber(placement.heightM) || placement.heightM <= 0
    )) return null;

    if (isText && (
      (placement.widthM !== undefined && placement.widthM <= 0) ||
      (placement.heightM !== undefined && placement.heightM <= 0) ||
      (placement.fontSize !== undefined && placement.fontSize <= 0) ||
      (placement.quantity !== undefined && placement.quantity <= 0)
    )) return null;

    const normalized = {
      ...placement,
      rotation: isFiniteNumber(placement.rotation) ? placement.rotation : 0,
      zIndex: isFiniteNumber(placement.zIndex) ? placement.zIndex : 0,
    };
    if (!isText) {
      normalized.quantity = isFiniteNumber(placement.quantity) && placement.quantity > 0
        ? placement.quantity
        : 1;
      if (placement.sizeScale !== undefined) {
        const scale = isFiniteNumber(placement.sizeScale) && placement.sizeScale > 0
          ? placement.sizeScale
          : DEFAULT_MATERIAL_SCALE;
        normalized.sizeScale = normalizeMaterialScale(scale);
      }
    } else {
      normalized.fontSize = isFiniteNumber(placement.fontSize) && placement.fontSize > 0
        ? placement.fontSize
        : 0.8;
    }

    const normalizedLayout = withTextLayout(normalized);
    return clampMaterialPlacementToVenue(
      normalizedLayout,
      inventoryLookup?.[normalizedLayout.inventoryItemId],
      venueDimensions,
    );
  }).filter(Boolean);
