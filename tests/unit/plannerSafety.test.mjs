import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  clampPlacementToVenue,
  getPlacementCenter,
  getRotatedPlacementSize,
  getTextLayout,
  normalizeStandalonePlacements,
  parseBoundedNumber,
  parseDimensionValue,
} from '../../src/modules/lope-toolkit/plattegrond/plannerUtils.js';
import {
  COURT_VARIANTS,
  computeCourtPlacements,
  fitsInHall,
  transformCrosswise,
} from '../../src/modules/lope-toolkit/plattegrond/courtGeometry.js';
import {
  getVenueViewBox,
  venueLookup,
} from '../../src/modules/lope-toolkit/plattegrond/venueLines.js';
import { buildPlattegrondSvgString } from '../../src/modules/lope-toolkit/plattegrond/svgExport.js';
import { itemGlyphToSvgString } from '../../src/modules/lope-toolkit/plattegrond/svgGlyphStrings.js';
import { getPlattegrondOverviewModel } from '../../src/modules/lope-toolkit/plattegrond/plattegrondOverview.js';
import { INVENTORY_ITEMS } from '../../src/modules/lope-toolkit/inventory.js';
import { DASH_PATTERNS, getDashPatternId, linePreferences, normalizeDashPattern } from '../../src/modules/lope-toolkit/linePreferences.js';

describe('planner safety and geometry regressions', () => {
  it('rejects intermediate and out-of-range dimension keystrokes', () => {
    assert.equal(parseDimensionValue('2', 100), null);
    assert.equal(parseDimensionValue('1000', 100), null);
    assert.equal(parseDimensionValue('', 100), null);
    assert.equal(parseDimensionValue('24', 100), 24);
    assert.equal(parseDimensionValue('24,5', 100), 24.5);
    assert.equal(parseBoundedNumber('not-a-number'), null);
  });

  it('clamps the rotated bounding box inside the venue', () => {
    const placement = { xM: 100, yM: 100, widthM: 4, heightM: 2, rotation: 90 };
    const dimensions = { width: 3, height: 10 };
    const clamped = clampPlacementToVenue(placement, dimensions);
    const center = getPlacementCenter(clamped);
    const size = getRotatedPlacementSize(clamped);
    assert.ok(center.xM - size.widthM / 2 >= -1e-8);
    assert.ok(center.xM + size.widthM / 2 <= dimensions.width + 1e-8);
    assert.ok(center.yM - size.heightM / 2 >= -1e-8);
    assert.ok(center.yM + size.heightM / 2 <= dimensions.height + 1e-8);
  });

  it('scales oversized material and text placements into a small venue', () => {
    const dimensions = { width: 5, height: 5 };
    const material = clampPlacementToVenue(
      { xM: -10, yM: -10, widthM: 20, heightM: 10, rotation: 0 },
      dimensions,
    );
    const materialCenter = getPlacementCenter(material);
    const materialSize = getRotatedPlacementSize(material);
    assert.ok(material.widthM < 20);
    assert.ok(materialCenter.xM - materialSize.widthM / 2 >= -1e-8);
    assert.ok(materialCenter.xM + materialSize.widthM / 2 <= dimensions.width + 1e-8);
    assert.ok(materialCenter.yM - materialSize.heightM / 2 >= -1e-8);
    assert.ok(materialCenter.yM + materialSize.heightM / 2 <= dimensions.height + 1e-8);

    const label = clampPlacementToVenue(
      { type: 'text', text: 'een heel lang tekstlabel dat niet in een kleine zaal past', fontSize: 2, xM: -20, yM: -20 },
      dimensions,
    );
    const labelCenter = getPlacementCenter(label);
    const labelSize = getRotatedPlacementSize(label);
    assert.ok(label.fontSize < 2);
    assert.ok(labelCenter.xM - labelSize.widthM / 2 >= -1e-8);
    assert.ok(labelCenter.xM + labelSize.widthM / 2 <= dimensions.width + 1e-8);
    assert.ok(labelCenter.yM - labelSize.heightM / 2 >= -1e-8);
    assert.ok(labelCenter.yM + labelSize.heightM / 2 <= dimensions.height + 1e-8);
  });

  it('uses real multiline bounds and SVG tspans', () => {
    const layout = getTextLayout('eerste\ntweede', 1);
    assert.equal(layout.lines.length, 2);
    assert.equal(layout.height, 2.8);
    const venue = { kind: 'indoor', background: 'hall', buildLineLayers: () => [] };
    const svg = buildPlattegrondSvgString({
      venue,
      venueDimensions: { width: 10, height: 10 },
      placements: [{ id: 'text', type: 'text', text: 'eerste\ntweede', fontSize: 1, xM: 1, yM: 1 }],
      inventoryLookup: {},
      activeLineModes: [],
    });
    assert.equal((svg.match(/<tspan/g) || []).length, 2);
  });

  it('has a real glyph for every inventory item in both render modes', () => {
    for (const item of INVENTORY_ITEMS) {
      const svg = itemGlyphToSvgString(item, { x: 0, y: 0, width: 1, height: 1 });
      assert.ok(!svg.includes('data-glyph-error'), `${item.id} uses missing glyph ${item.imageKey}`);
    }
  });

  it('adds an optional titled material overview only when requested', () => {
    const venue = { kind: 'indoor', background: 'hall', buildLineLayers: () => [] };
    const inventoryLookup = {
      ball: { id: 'ball', imageKey: 'ball', renderMode: 'symbol', nameNl: 'Bal', color: '#2563EB' },
    };
    const placements = [
      { id: 'one', inventoryItemId: 'ball', xM: 2, yM: 2, widthM: 1, heightM: 1 },
      { id: 'two', inventoryItemId: 'ball', xM: 4, yM: 2, widthM: 1, heightM: 1, quantity: 2 },
    ];
    const base = { venue, venueDimensions: { width: 10, height: 10 }, placements, inventoryLookup, activeLineModes: [] };
    const withoutOverview = buildPlattegrondSvgString(base);
    const withOverview = buildPlattegrondSvgString({ ...base, includeOverview: true, title: 'Les 1' });
    const viewBoxHeight = (svg) => Number(svg.match(/viewBox="[^"]*"/)[0].split(' ').at(-1).replace('"', ''));
    assert.ok(!withoutOverview.includes('plattegrond-overview'));
    assert.ok(withOverview.includes('plattegrond-overview'));
    assert.ok(withOverview.includes('Les 1'));
    assert.ok(withOverview.includes('Bal — 3×'));
    assert.ok(viewBoxHeight(withOverview) > viewBoxHeight(withoutOverview));
  });

  it('keeps color overrides separate in the standalone material overview', () => {
    const model = getPlattegrondOverviewModel({
      viewBox: { x: 0, y: 0, width: 10, height: 10 },
      inventoryLookup: {
        ball: { id: 'ball', imageKey: 'ball', renderMode: 'symbol', nameNl: 'Bal', color: '#2563EB' },
      },
      placements: [
        { inventoryItemId: 'ball', colorOverride: '#FF0000' },
        { inventoryItemId: 'ball', colorOverride: '#00FF00' },
      ],
    });
    assert.equal(model.entries.length, 2);
    assert.deepEqual(model.entries.map((entry) => entry.item.color).sort(), ['#00FF00', '#FF0000']);
  });

  it('includes outdoor goals in the visible viewBox', () => {
    for (const id of ['hockeyveld-standard', 'voetbalveld-standard']) {
      const venue = venueLookup[id];
      const dimensions = venue.defaultDimensions;
      const elements = venue.buildLineLayers(dimensions, []);
      const box = getVenueViewBox(dimensions, elements);
      assert.ok(box.x < 0, `${id} left goal is outside the viewBox`);
      assert.ok(box.x + box.width > dimensions.width, `${id} right goal is outside the viewBox`);
    }
  });

  it('includes SVG path arcs and their transforms in the viewBox', () => {
    const box = getVenueViewBox(
      { width: 10, height: 10 },
      [{ type: 'path', d: 'M 0 0 A 5 5 0 0 1 10 0', strokeWidth: 0 }],
    );
    assert.ok(box.y < 0, 'arc must extend above the original field');
    assert.ok(box.height > 10, 'viewBox must include the complete arc');

    const transformed = getVenueViewBox(
      { width: 10, height: 10 },
      [{ type: 'path', d: 'M 0 0 L 2 3', transform: 'matrix(0 1 -1 0 10 20)', strokeWidth: 0 }],
    );
    assert.ok(transformed.y + transformed.height > 20, 'transformed path must remain visible');
  });

  it('keeps every court placement inside the hall and honors requested copies', () => {
    const halls = [
      { width: 24, height: 14 },
      { width: 44, height: 24 },
      { width: 30, height: 7 },
      { width: 11, height: 44 },
      { width: 20, height: 12 },
    ];
    for (const variant of COURT_VARIANTS) {
      for (const hall of halls) {
        const placements = computeCourtPlacements(variant, hall);
        if (!fitsInHall(variant, hall)) {
          assert.equal(placements.length, 0, `${variant.id} should not render when it does not fit`);
          continue;
        }
        assert.equal(placements.length, variant.copies || 1, variant.id);
        for (const placement of placements) {
          const width = placement.rotated ? variant.widthM : variant.lengthM;
          const height = placement.rotated ? variant.lengthM : variant.widthM;
          assert.ok(placement.x0 >= -1e-8, variant.id);
          assert.ok(placement.y0 >= -1e-8, variant.id);
          assert.ok(placement.x0 + width <= hall.width + 1e-8, variant.id);
          assert.ok(placement.y0 + height <= hall.height + 1e-8, variant.id);
        }
      }
    }
  });

  it('uses practical spacing between three crosswise badminton courts', () => {
    const variant = COURT_VARIANTS.find((entry) => entry.id === 'badminton_3');
    const placements = computeCourtPlacements(variant, { width: 24, height: 14 });
    assert.equal(placements.length, 3);
    const gaps = placements.slice(1).map((placement, index) => (
      placement.x0 - (placements[index].x0 + variant.widthM)
    ));
    assert.ok(
      gaps.every((gap) => Math.abs(gap - 1) < 1e-8),
      `expected 1 m gaps, got ${gaps.join(', ')}`,
    );
  });

  it('rotates crosswise rectangles instead of reflecting them', () => {
    const rotated = transformCrosswise(
      { type: 'rect', x: 2, y: 3, width: 4, height: 5 },
      10,
      20,
      8,
    );
    assert.deepEqual(
      { x: rotated.x, y: rotated.y, width: rotated.width, height: rotated.height },
      { x: 10, y: 22, width: 5, height: 4 },
    );
  });

  it('drops malformed standalone placements instead of creating NaN coordinates', () => {
    const dimensions = { width: 24, height: 14 };
    const result = normalizeStandalonePlacements([
      { id: 'bad', inventoryItemId: 'bal', xM: undefined, yM: 1, widthM: 1, heightM: 1 },
      { id: 'good', inventoryItemId: 'bal', xM: 1, yM: 1, widthM: 1, heightM: 1 },
    ], dimensions);
    assert.equal(result.length, 1);
    assert.equal(result[0].id, 'good');
    assert.ok(Number.isFinite(result[0].xM));
    assert.ok(Number.isFinite(result[0].yM));
  });

  it('uses meter-scaled dash patterns and migrates legacy values', () => {
    assert.equal(DASH_PATTERNS.find((pattern) => pattern.id === 'dashed').value, '0.3 0.2');
    assert.equal(normalizeDashPattern('2 1'), '0.3 0.2');
    assert.equal(normalizeDashPattern('0.5 0.5'), '0.08 0.12');
    assert.equal(normalizeDashPattern('0.3 0.2'), '0.3 0.2');
    assert.equal(getDashPatternId(null), 'solid');
    assert.equal(getDashPatternId('0.3 0.2'), 'dashed');
    assert.equal(getDashPatternId('2 1'), 'dashed');
    assert.equal(getDashPatternId('0.08 0.12'), 'dotted');
  });

  it('reports line-preference storage failures instead of hiding them', () => {
    const previousWindow = globalThis.window;
    globalThis.window = {
      localStorage: {
        getItem: () => null,
        setItem: () => { throw new Error('storage full'); },
        removeItem: () => { throw new Error('storage blocked'); },
      },
    };
    try {
      assert.equal(linePreferences.saveForVariant('basketball_school', { color: '#000000' }), false);
      assert.equal(linePreferences.clearForVariant('basketball_school'), false);
      assert.equal(linePreferences.clearAll(), false);
    } finally {
      if (previousWindow === undefined) delete globalThis.window;
      else globalThis.window = previousWindow;
    }
  });
});
