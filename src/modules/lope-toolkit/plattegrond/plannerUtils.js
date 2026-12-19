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

/** Clamp een placement binnen de venue bounds */
export const clampPlacementToVenue = (p, dims) => {
  const maxX = Math.max(0, dims.width - p.widthM);
  const maxY = Math.max(0, dims.height - p.heightM);
  return {
    ...p,
    xM: Math.max(0, Math.min(p.xM, maxX)),
    yM: Math.max(0, Math.min(p.yM, maxY)),
  };
};

/** Clamp alle placements in een array */
export const clampPlacements = (placements, dims) =>
  (Array.isArray(placements) ? placements : []).map((p) => clampPlacementToVenue(p, dims));

/** Bereken de volgende zIndex (max + 1, niet length + 1) */
export const nextZIndex = (placements) =>
  placements.reduce((max, p) => Math.max(max, p.zIndex || 0), 0) + 1;

/** Clamp een X-coördinaat met lower- en upper-bound */
export const clampX = (x, widthM, venueWidth) =>
  Math.max(0, Math.min(x, Math.max(0, venueWidth - widthM)));

/** Clamp een Y-coördinaat met lower- en upper-bound */
export const clampY = (y, heightM, venueHeight) =>
  Math.max(0, Math.min(y, Math.max(0, venueHeight - heightM)));

/** Maak een nieuwe materiaal-placement */
export const createMaterialPlacement = ({ item, xM, yM, zIndex }) => {
  const isFootprint = item.renderMode === 'footprint';
  return {
    id: `placement_${generateId()}`,
    inventoryItemId: item.id,
    xM: Number(xM.toFixed(2)),
    yM: Number(yM.toFixed(2)),
    widthM: isFootprint ? item.width : 0.5,
    heightM: isFootprint ? item.height : 0.5,
    rotation: 0,
    quantity: 1,
    renderMode: item.renderMode,
    zIndex,
  };
};

/** Maak een nieuwe tekst-placement */
export const createTextPlacement = ({ text, fontSize, xM, yM, widthM, heightM, zIndex, color, fontWeight }) => ({
  id: `placement_${generateId()}`,
  type: 'text',
  text,
  fontSize,
  color: color || '#1E293B',
  fontWeight: fontWeight || 'bold',
  xM: Number(xM.toFixed(2)),
  yM: Number(yM.toFixed(2)),
  widthM: Number(widthM.toFixed(2)),
  heightM: Number(heightM.toFixed(2)),
  rotation: 0,
  zIndex,
});

/** Kopieer plaatsingen voor een andere LVF-fase, met unieke id's. */
export const copyPlacements = (placements, idGenerator = generateId) =>
  (Array.isArray(placements) ? placements : []).map((placement) => ({
    ...placement,
    id: `placement_${idGenerator()}`,
  }));

/** Dupliceer een placement met nieuwe id en offset */
export const duplicatePlacement = (placement, venueDimensions, zIndex) => ({
  ...placement,
  id: `placement_${generateId()}`,
  xM: Number(clampX(placement.xM + 0.5, placement.widthM, venueDimensions.width).toFixed(2)),
  yM: Number(clampY(placement.yM + 0.5, placement.heightM, venueDimensions.height).toFixed(2)),
  zIndex,
});

/** Is dit een tekst-placement? */
export const isTextPlacement = (p) => p?.type === 'text';

/** Geschatte breedte van een tekst-label */
export const estimateTextWidth = (text, fontSize) =>
  Math.max(1, (text || '').length * (fontSize || 0.8) * 0.55);

/** Geschatte hoogte van een tekst-label */
export const estimateTextHeight = (fontSize) => (fontSize || 0.8) * 1.4;
