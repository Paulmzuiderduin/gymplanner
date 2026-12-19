import test from 'node:test';
import assert from 'node:assert/strict';

import { INVENTORY_ITEMS } from '../../src/modules/lope-toolkit/inventory.js';
import {
  DEFAULT_GLYPH_VIEW_BOX,
  FOOTPRINT_GLYPH_VIEW_BOXES,
  getGlyphTransform,
  getGlyphViewBox,
} from '../../src/modules/lope-toolkit/plattegrond/glyphMetadata.js';
import { itemGlyphToSvgString } from '../../src/modules/lope-toolkit/plattegrond/svgGlyphStrings.js';

const positionedOptions = (item) => ({
  x: 10,
  y: 20,
  width: item.renderMode === 'footprint' ? item.width : 0.5,
  height: item.renderMode === 'footprint' ? item.height : 0.5,
  rotation: 0,
});

test('every inventory glyph resolves in both rendering modes without a fallback ball', () => {
  for (const item of INVENTORY_ITEMS) {
    const svg = itemGlyphToSvgString(item, positionedOptions(item));
    assert.ok(svg.length > 0, `${item.id} rendered an empty glyph`);
    assert.ok(!svg.includes('data-glyph-error'), `${item.id}/${item.imageKey} is missing from the glyph registry`);
  }
});

test('an unknown glyph is visibly marked instead of silently becoming a ball', () => {
  const svg = itemGlyphToSvgString(
    { renderMode: 'icon', imageKey: 'not-a-real-glyph', color: '#000000' },
    { x: 0, y: 0, width: 10, height: 10 },
  );
  assert.match(svg, /data-glyph-error="true"/);
  assert.match(svg, />\?</);
});

test('all footprint inventory glyphs have explicit, positive crop bounds', () => {
  const footprintKeys = new Set(
    INVENTORY_ITEMS.filter((item) => item.renderMode === 'footprint').map((item) => item.imageKey),
  );
  for (const key of footprintKeys) {
    const bounds = FOOTPRINT_GLYPH_VIEW_BOXES[key];
    assert.ok(bounds, `${key} has no footprint viewBox metadata`);
    assert.equal(bounds.length, 4);
    assert.ok(bounds.every(Number.isFinite), `${key} has non-numeric bounds`);
    assert.ok(bounds[2] > 0 && bounds[3] > 0, `${key} has an empty viewBox`);
  }
});

test('footprint crops scale the visible artwork to the real placement dimensions', () => {
  const transform = getGlyphTransform(
    { x: 10, y: 20, width: 3, height: 0.08, rotation: 0 },
    [4, 45, 92, 10],
  );
  const match = transform.match(/scale\((\S+) (\S+)\) translate\((\S+) (\S+)\)$/);
  assert.ok(match, transform);
  assert.ok(Math.abs(Number(match[1]) - 3 / 92) < 1e-12);
  assert.ok(Math.abs(Number(match[2]) - 0.08 / 10) < 1e-12);
  assert.equal(Number(match[3]), -4);
  assert.equal(Number(match[4]), -45);

  const item = INVENTORY_ITEMS.find((entry) => entry.id === 'lijn-recht');
  const svg = itemGlyphToSvgString(item, positionedOptions(item));
  assert.ok(svg.includes('translate(-4 -45)'), 'canvas/export crop was not applied to the line glyph');
});

test('icon glyphs keep the full viewBox even when artwork shares a registry entry', () => {
  const item = INVENTORY_ITEMS.find((entry) => entry.id === 'springtouw');
  assert.equal(item.renderMode, 'icon');
  assert.deepEqual(getGlyphViewBox(item, item.imageKey), DEFAULT_GLYPH_VIEW_BOX);
  const svg = itemGlyphToSvgString(item, positionedOptions(item));
  assert.ok(svg.includes('scale(0.005 0.005) translate(0 0)'));
});

test('the formerly misplaced balance board and ball rack use footprint bounds', () => {
  for (const id of ['balansboard', 'ballenrek']) {
    const item = INVENTORY_ITEMS.find((entry) => entry.id === id);
    assert.equal(item.renderMode, 'footprint');
    assert.notDeepEqual(getGlyphViewBox(item, item.imageKey), DEFAULT_GLYPH_VIEW_BOX);
    const svg = itemGlyphToSvgString(item, positionedOptions(item));
    assert.ok(!svg.includes('data-glyph-error'));
  }
});
