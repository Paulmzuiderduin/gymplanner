/**
 * Shared glyph geometry for the canvas and the SVG export.
 *
 * Glyph artwork is authored in a 100 x 100 coordinate system, but not every
 * glyph fills that square. A footprint placement describes the real outer
 * dimensions of an object, so crop the artwork to its visible bounds before
 * scaling it to the placement. Icon placements deliberately keep the full
 * square: they have a fixed visual size rather than real-world dimensions.
 */

export const DEFAULT_GLYPH_VIEW_BOX = Object.freeze([0, 0, 100, 100]);

// [minX, minY, width, height] in the canonical 100 x 100 glyph space.
// Bounds include strokes where practical; a small amount of extra room is
// preferable to clipping the outside of a shape.
export const FOOTPRINT_GLYPH_VIEW_BOXES = Object.freeze({
  bench: [0, 1, 100, 98],
  mat: [3, 3, 94, 94],
  box: [7, 7, 86, 86],
  vault: [7, 19, 86, 62],
  board: [9, 19, 82, 62],
  trampoline: [3, 15, 94, 70],
  rope: [29, 29, 42, 42],
  'tug-rope': [0, 0, 100, 100],
  'elastic-band': [0, 0, 100, 100],
  rings: [6, 9, 88, 63],
  ladder: [0, 0, 100, 100],
  bar: [3, 29, 94, 42],
  goal: [8, 8, 84, 84],
  net: [0, 0, 100, 100],
  'measuring-stick': [1, 1, 98, 98],
  tape: [1, 1, 98, 98],
  cart: [4, 8, 92, 84],
  cabinet: [13, 5, 74, 90],
  rack: [10, 6, 80, 88],
  whiteboard: [5, 41, 90, 32],
  tray: [9, 19, 82, 62],
  scoreboard: [13, 7, 74, 84],
  airtrack: [3, 27, 94, 46],
  brug: [7, 19, 86, 62],
  balansbalk: [3, 29, 94, 42],
  korfpaal: [19, 33, 72, 34],
  plinth: [5, 29, 90, 42],
  'box-part': [17, 21, 66, 58],
  'lijn-recht': [4, 45, 92, 10],
  'lijn-gestippeld': [3, 44, 94, 12],
  'lijn-pijl': [4, 35, 92, 30],
  // These two glyphs were historically stored in the symbol registry. The
  // registry is unified for lookup, while renderMode still controls scaling.
  balansboard: [11, 11, 78, 78],
  ballenrek: [5, 11, 90, 78],
});

export const getGlyphViewBox = (item, key) => {
  if (item?.renderMode === 'footprint') {
    return FOOTPRINT_GLYPH_VIEW_BOXES[key] || DEFAULT_GLYPH_VIEW_BOX;
  }
  return DEFAULT_GLYPH_VIEW_BOX;
};

export const getGlyphViewBoxString = (item, key) => getGlyphViewBox(item, key).join(' ');

/**
 * Map a glyph's visible viewBox onto a placement and rotate around the
 * placement centre. The final translate is intentional: it makes the crop
 * happen in glyph coordinates before scaling, just like the canvas renderer.
 */
export const getGlyphTransform = (
  { x = 0, y = 0, width = 100, height = 100, rotation = 0 } = {},
  viewBox = DEFAULT_GLYPH_VIEW_BOX,
) => {
  const [minX, minY, viewWidth, viewHeight] = viewBox;
  const scaleX = width / viewWidth;
  const scaleY = height / viewHeight;
  return `translate(${x} ${y}) rotate(${rotation} ${width / 2} ${height / 2}) scale(${scaleX} ${scaleY}) translate(${-minX} ${-minY})`;
};
