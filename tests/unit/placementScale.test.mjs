import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { inventoryLookup } from '../../src/modules/lope-toolkit/inventory.js';
import { migrateLegacyPlacement } from '../../src/modules/lope-toolkit/calculations.js';
import {
  DEFAULT_MATERIAL_SCALE,
  MAX_MATERIAL_SCALE,
  MIN_MATERIAL_SCALE,
  clampMaterialPlacementToVenue,
  clampPlacementToVenue,
  formatMeters,
  getMaterialScale,
  getMinSymbolSize,
  getPlacementCenter,
  getRotatedPlacementSize,
  getSymbolPlacementSize,
  normalizeMaterialScale,
  normalizeStandalonePlacements,
  remapPlacementToVenue,
  resetMaterialPlacement,
  resizeMaterialPlacement,
} from '../../src/modules/lope-toolkit/plattegrond/plannerUtils.js';
import { buildPlattegrondSvgString } from '../../src/modules/lope-toolkit/plattegrond/svgExport.js';
import { itemGlyphToSvgString } from '../../src/modules/lope-toolkit/plattegrond/svgGlyphStrings.js';

const closeTo = (actual, expected, tolerance = 1e-8) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);
};

const assertCenter = (placement, xM, yM) => {
  const center = getPlacementCenter(placement);
  closeTo(center.xM, xM);
  closeTo(center.yM, yM);
};

const assertInsideVenue = (placement, dimensions) => {
  const center = getPlacementCenter(placement);
  const size = getRotatedPlacementSize(placement);
  assert.ok(center.xM - size.widthM / 2 >= -1e-8);
  assert.ok(center.xM + size.widthM / 2 <= dimensions.width + 1e-8);
  assert.ok(center.yM - size.heightM / 2 >= -1e-8);
  assert.ok(center.yM + size.heightM / 2 <= dimensions.height + 1e-8);
};

describe('materiaal schalen op de plattegrond', () => {
  it('formatteert zichtbare meterwaarden met maximaal twee decimalen', () => {
    assert.equal(formatMeters(0.7200000000000001), '0.72');
    assert.equal(formatMeters(1.92), '1.92');
    assert.equal(formatMeters(1.234), '1.23');
    assert.equal(formatMeters(3), '3');
    assert.equal(formatMeters(Number.NaN), '0');
  });

  it('schaalt een footprint proportioneel rond het midden en reset naar de echte maat', () => {
    const item = inventoryLookup['kleine-mat']; // 1,5 × 1 m
    const dimensions = { width: 24, height: 14 };
    const original = {
      id: 'mat', inventoryItemId: item.id, xM: 4, yM: 3,
      widthM: 1.5, heightM: 1, rotation: 0, sizeScale: 1,
    };

    const enlarged = resizeMaterialPlacement(original, item, 2, dimensions);
    closeTo(enlarged.widthM, 3);
    closeTo(enlarged.heightM, 2);
    closeTo(enlarged.sizeScale, 2);
    assertCenter(enlarged, 4.75, 3.5);

    const reduced = resizeMaterialPlacement(enlarged, item, 0.5, dimensions);
    closeTo(reduced.widthM, 0.75);
    closeTo(reduced.heightM, 0.5);
    assertCenter(reduced, 4.75, 3.5);

    const reset = resetMaterialPlacement(reduced, item, dimensions);
    closeTo(reset.widthM, item.width);
    closeTo(reset.heightM, item.height);
    closeTo(reset.sizeScale, DEFAULT_MATERIAL_SCALE);
    assertCenter(reset, 4.75, 3.5);
  });

  it('begrenst handmatige schaal tot 25–400% en leid legacy schalen af uit de afmetingen', () => {
    const item = inventoryLookup['kleine-mat'];
    const placement = { xM: 2, yM: 2, widthM: 1.5, heightM: 1, rotation: 0 };
    assert.equal(normalizeMaterialScale(0.01), MIN_MATERIAL_SCALE);
    assert.equal(normalizeMaterialScale(99), MAX_MATERIAL_SCALE);
    assert.equal(normalizeMaterialScale(Number.NaN), DEFAULT_MATERIAL_SCALE);
    assert.equal(getMaterialScale(placement, item), DEFAULT_MATERIAL_SCALE);
    assert.equal(getMaterialScale({ ...placement, widthM: 3 }, item), 2);

    const minimum = resizeMaterialPlacement(placement, item, 0.01);
    const maximum = resizeMaterialPlacement(placement, item, 99);
    assert.equal(minimum.sizeScale, MIN_MATERIAL_SCALE);
    assert.equal(maximum.sizeScale, MAX_MATERIAL_SCALE);
  });

  it('laat symbolen onder en boven het oude minimum schalen zonder het midden te verplaatsen', () => {
    const item = inventoryLookup.basketbal;
    const dimensions = { width: 10, height: 10 };
    const original = {
      id: 'bal', inventoryItemId: item.id, xM: 4.7, yM: 4.7,
      widthM: 0.6, heightM: 0.6, rotation: 0, sizeScale: 1,
    };

    const small = resizeMaterialPlacement(original, item, 0.25, dimensions);
    closeTo(small.widthM, 0.15);
    closeTo(small.heightM, 0.15);
    closeTo(getSymbolPlacementSize(small, 0.6), small.widthM);
    assertCenter(small, 5, 5);

    const large = resizeMaterialPlacement(original, item, 2, dimensions);
    closeTo(large.widthM, 1.2);
    closeTo(large.heightM, 1.2);
    closeTo(getSymbolPlacementSize(large, 0.6), large.widthM);
    assertCenter(large, 5, 5);

    const legacy = { ...original, widthM: 0.5, heightM: 0.5, sizeScale: undefined };
    assert.equal(getSymbolPlacementSize(legacy, 0.6), 0.6);
  });

  it('houdt de zichtbare symbool-bounds binnen de zaal en begrenst corrupte schalen', () => {
    const item = inventoryLookup.basketbal;
    const dimensions = { width: 24, height: 14 };
    const minSymbolSize = getMinSymbolSize(dimensions);
    const original = {
      id: 'bal', inventoryItemId: item.id,
      xM: 1 - minSymbolSize / 2, yM: 5 - minSymbolSize / 2,
      widthM: minSymbolSize, heightM: minSymbolSize, rotation: 45, sizeScale: 1,
    };

    const resized = resizeMaterialPlacement(original, item, 4, dimensions);
    const visibleSize = getSymbolPlacementSize(resized, minSymbolSize);
    closeTo(visibleSize, resized.widthM);
    closeTo(visibleSize, resized.heightM);
    assertInsideVenue(resized, dimensions);
    assert.equal(getSymbolPlacementSize({ widthM: 0.5, sizeScale: 100 }, 0.6), 2.4);
    assert.equal(getSymbolPlacementSize({ widthM: 0.5, sizeScale: 0.1 }, 0.6), 0.15);
  });

  it('behoudt rotatie en synchroniseert sizeScale wanneer de zaal een item begrenst', () => {
    const item = inventoryLookup['dikke-mat']; // 3 × 2 m
    const dimensions = { width: 5, height: 5 };
    const original = {
      id: 'mat', inventoryItemId: item.id, xM: 1, yM: 1.5,
      widthM: 3, heightM: 2, rotation: 45, sizeScale: 1,
    };

    const resized = resizeMaterialPlacement(original, item, 4, dimensions);
    assert.equal(resized.rotation, 45);
    assert.ok(resized.sizeScale < 4);
    closeTo(resized.widthM / item.width, resized.sizeScale);
    closeTo(resized.heightM / item.height, resized.sizeScale);
    assertCenter(resized, 2.5, 2.5);
    assertInsideVenue(resized, dimensions);

    const clamped = clampPlacementToVenue({
      xM: 0, yM: 0, widthM: 20, heightM: 10, rotation: 0, sizeScale: 2,
    }, dimensions);
    closeTo(clamped.widthM, 5);
    closeTo(clamped.heightM, 2.5);
    closeTo(clamped.sizeScale, 0.5);
    assertInsideVenue(clamped, dimensions);
  });

  it('synchroniseert de zichtbare symboolmaat bij een zaalwissel in beide richtingen', () => {
    const item = inventoryLookup.basketbal;
    const smallVenue = { width: 24, height: 14 };
    const largeVenue = { width: 105, height: 68 };
    const placement = {
      id: 'bal', inventoryItemId: item.id, renderMode: item.renderMode,
      xM: 0, yM: 0, widthM: 1.26, heightM: 1.26, rotation: 0, sizeScale: 2,
    };

    const enlargedVenue = clampMaterialPlacementToVenue(placement, item, largeVenue);
    closeTo(enlargedVenue.sizeScale, 2);
    closeTo(enlargedVenue.widthM, 6.12);
    closeTo(getSymbolPlacementSize(enlargedVenue, getMinSymbolSize(largeVenue)), enlargedVenue.widthM);
    assertInsideVenue(enlargedVenue, largeVenue);

    const smallAgain = clampMaterialPlacementToVenue(enlargedVenue, item, smallVenue);
    closeTo(smallAgain.sizeScale, 2);
    closeTo(smallAgain.widthM, 1.26);
    closeTo(getSymbolPlacementSize(smallAgain, getMinSymbolSize(smallVenue)), smallAgain.widthM);
    assertInsideVenue(smallAgain, smallVenue);
  });

  it('behoudt relatieve middenposities en echte footprint-afmetingen bij zaalwissel', () => {
    const item = inventoryLookup['kleine-mat'];
    const oldVenue = { width: 24, height: 14 };
    const largeVenue = { width: 44, height: 24 };
    const placement = {
      id: 'mat', inventoryItemId: item.id, renderMode: item.renderMode,
      xM: 5.25, yM: 3, widthM: 1.5, heightM: 1, rotation: 30, sizeScale: 1,
    }; // midden op 25% × 25%

    const moved = remapPlacementToVenue(placement, item, oldVenue, largeVenue);
    assertCenter(moved, 11, 6);
    closeTo(moved.widthM, 1.5);
    closeTo(moved.heightM, 1);
    closeTo(moved.sizeScale, 1);
    assert.equal(moved.rotation, 30);
    assertInsideVenue(moved, largeVenue);

    const centered = remapPlacementToVenue({ ...placement, xM: 11.25, yM: 6.5 }, item, oldVenue, largeVenue);
    assertCenter(centered, 22, 12);

    const wider = remapPlacementToVenue(placement, item, oldVenue, { width: 30, height: 14 });
    assertCenter(wider, 7.5, 3.5);
    closeTo(wider.widthM, 1.5);

    const roundTrip = remapPlacementToVenue(moved, item, largeVenue, oldVenue);
    assertCenter(roundTrip, 6, 3.5);
    closeTo(roundTrip.widthM, 1.5);
    closeTo(roundTrip.heightM, 1);
  });

  it('behoudt relatieve posities voor symbolen, tekst en legacy placements', () => {
    const item = inventoryLookup.basketbal;
    const oldVenue = { width: 24, height: 14 };
    const largeVenue = { width: 105, height: 68 };
    const symbol = {
      id: 'bal', inventoryItemId: item.id, renderMode: item.renderMode,
      xM: 11.37, yM: 6.37, widthM: 1.26, heightM: 1.26, rotation: 0, sizeScale: 2,
    };

    const movedSymbol = remapPlacementToVenue(symbol, item, oldVenue, largeVenue);
    assertCenter(movedSymbol, 52.5, 34);
    closeTo(movedSymbol.widthM, 6.12);
    closeTo(movedSymbol.sizeScale, 2);
    closeTo(getSymbolPlacementSize(movedSymbol, getMinSymbolSize(largeVenue)), movedSymbol.widthM);
    const symbolRoundTrip = remapPlacementToVenue(movedSymbol, item, largeVenue, oldVenue);
    assertCenter(symbolRoundTrip, 12, 7);
    closeTo(symbolRoundTrip.widthM, 1.26);

    const text = {
      id: 'tekst', type: 'text', text: 'Midden', fontSize: 0.8,
      xM: 10.68, yM: 6.44, widthM: 2.64, heightM: 1.12, rotation: 0,
    };
    const movedText = remapPlacementToVenue(text, null, oldVenue, largeVenue);
    assertCenter(movedText, 52.5, 34);
    closeTo(movedText.fontSize, 0.8);
    closeTo(movedText.widthM, 2.64);

    const legacy = {
      id: 'legacy', inventoryItemId: item.id, renderMode: item.renderMode,
      xM: 11.75, yM: 6.75, widthM: 0.5, heightM: 0.5, rotation: 0,
    };
    const movedLegacy = remapPlacementToVenue(legacy, item, oldVenue, largeVenue);
    assertCenter(movedLegacy, 52.5, 34);
    closeTo(movedLegacy.widthM, 0.5);
    assert.equal(movedLegacy.sizeScale, undefined);
  });

  it('schuift na relatieve verplaatsing alleen een object terug dat anders over de rand valt', () => {
    const item = inventoryLookup['dikke-mat'];
    const placement = {
      id: 'mat', inventoryItemId: item.id, renderMode: item.renderMode,
      xM: 21.5, yM: 6, widthM: 3, heightM: 2, rotation: 0, sizeScale: 1,
    };
    const moved = remapPlacementToVenue(
      placement,
      item,
      { width: 24, height: 14 },
      { width: 10, height: 10 },
    );
    assertCenter(moved, 8.5, 5);
    closeTo(moved.widthM, 3);
    closeTo(moved.heightM, 2);
    closeTo(moved.sizeScale, 1);
    assertInsideVenue(moved, { width: 10, height: 10 });
  });

  it('normaliseert geschaalde en corrupte placements ook in de lesmigratie', () => {
    const item = inventoryLookup.basketbal;
    const smallVenue = { width: 24, height: 14 };
    const largeVenue = { width: 105, height: 68 };
    const placement = {
      id: 'bal', inventoryItemId: item.id, renderMode: item.renderMode,
      xM: 0, yM: 0, widthM: 1.26, heightM: 1.26, rotation: 0, sizeScale: 2,
    };

    const migrated = migrateLegacyPlacement(placement, item, largeVenue);
    closeTo(migrated.sizeScale, 2);
    closeTo(migrated.widthM, 6.12);
    assertInsideVenue(migrated, largeVenue);

    const corrupt = migrateLegacyPlacement({ ...placement, sizeScale: 100 }, item, smallVenue);
    closeTo(corrupt.sizeScale, MAX_MATERIAL_SCALE);
    closeTo(corrupt.widthM, 2.52);
    const invalid = migrateLegacyPlacement({ ...placement, sizeScale: '2' }, item, smallVenue);
    assert.equal(invalid.id, placement.id);
    closeTo(invalid.sizeScale, DEFAULT_MATERIAL_SCALE);
    closeTo(invalid.widthM, 0.63);
  });

  it('normaliseert sizeScale bij standalone opslag zonder placements te laten verdwijnen', () => {
    const dimensions = { width: 10, height: 10 };
    const base = { inventoryItemId: 'basketbal', xM: 1, yM: 1, widthM: 0.6, heightM: 0.6 };
    const result = normalizeStandalonePlacements([
      { ...base, id: 'legacy' },
      { ...base, id: 'scaled', sizeScale: 2.5 },
      { ...base, id: 'huge', sizeScale: 100 },
      { ...base, id: 'tiny', sizeScale: 0.1 },
      { ...base, id: 'zero', sizeScale: 0 },
      { ...base, id: 'string', sizeScale: '2' },
    ], dimensions, inventoryLookup);

    assert.equal(result.length, 6);
    assert.equal(result[0].sizeScale, undefined);
    assert.equal(result[0].widthM, 0.6);
    assert.equal(result[1].sizeScale, 2.5);
    assert.equal(result[1].widthM, 1.5);
    assert.equal(result[2].sizeScale, MAX_MATERIAL_SCALE);
    assert.equal(result[2].widthM, 2.4);
    assert.equal(result[3].sizeScale, MIN_MATERIAL_SCALE);
    assert.equal(result[3].widthM, 0.15);
    assert.equal(result[4].sizeScale, DEFAULT_MATERIAL_SCALE);
    assert.equal(result[5].sizeScale, DEFAULT_MATERIAL_SCALE);
    assert.equal(result[5].widthM, 0.6);
    for (const placement of result) assertInsideVenue(placement, dimensions);

    const withoutLookup = normalizeStandalonePlacements([
      { ...base, id: 'fallback', renderMode: 'icon', sizeScale: 100 },
    ], dimensions);
    assert.equal(withoutLookup.length, 1);
    assert.equal(withoutLookup[0].sizeScale, MAX_MATERIAL_SCALE);
    assert.equal(withoutLookup[0].widthM, 2.4);
  });

  it('gebruikt exact dezelfde symboolschaal in de SVG-export als op het canvas', () => {
    const item = inventoryLookup.basketbal;
    const venue = { kind: 'indoor', background: 'hall', buildLineLayers: () => [] };
    const venueDimensions = { width: 10, height: 10 };
    const original = {
      id: 'bal', inventoryItemId: item.id, xM: 4.7, yM: 4.7,
      widthM: 0.6, heightM: 0.6, rotation: 0, sizeScale: 1,
    };

    for (const [scale, expectedSymbolSize] of [[0.25, 0.15], [2, 1.2]]) {
      const placement = resizeMaterialPlacement(original, item, scale, venueDimensions);
      const svg = buildPlattegrondSvgString({
        venue,
        venueDimensions,
        placements: [placement],
        inventoryLookup: { [item.id]: item },
        activeLineModes: [],
      });
      const half = expectedSymbolSize / 2;
      const expectedGlyph = itemGlyphToSvgString(item, {
        x: 5 - half,
        y: 5 - half,
        width: expectedSymbolSize,
        height: expectedSymbolSize,
        rotation: 0,
      });
      assert.ok(svg.includes(expectedGlyph), `export wijkt af bij schaal ${scale}`);
    }
  });
});
