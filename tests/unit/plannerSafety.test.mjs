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
import { DASH_PATTERNS, normalizeDashPattern } from '../../src/modules/lope-toolkit/linePreferences.js';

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
  });
});
