import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  VENUE_TEMPLATES,
  venueLookup,
  getVenueBackground,
  getDefaultActiveLineModes,
  GYMZAAL_LINE_MODES,
  SPORTHAL_LINE_MODES,
  LINE_COLORS,
  RAL_COLORS,
} from '../../src/modules/lope-toolkit/plattegrond/venueLines.js';

describe('venue line builders — HAN gymplanner style', () => {
  // --- Venue templates ---

  it('has 6 venue templates', () => {
    assert.equal(VENUE_TEMPLATES.length, 6);
    const ids = VENUE_TEMPLATES.map((v) => v.id);
    assert.ok(ids.includes('gymzaal-standard'));
    assert.ok(ids.includes('gymzaal-klein'));
    assert.ok(ids.includes('sporthal-standard'));
    assert.ok(ids.includes('hockeyveld-standard'));
    assert.ok(ids.includes('voetbalveld-standard'));
    assert.ok(ids.includes('atletiek-standard'));
  });

  it('gymzaal standard is 24×14m (Dutch standard, per HAN gymplanner)', () => {
    const venue = venueLookup['gymzaal-standard'];
    assert.equal(venue.defaultDimensions.width, 24);
    assert.equal(venue.defaultDimensions.height, 14);
  });

  // --- Line mode toggles (HAN style: multiple active simultaneously) ---

  it('gymzaal has 10 line mode toggles', () => {
    assert.equal(GYMZAAL_LINE_MODES.length, 10);
    const ids = GYMZAAL_LINE_MODES.map((m) => m.id);
    assert.ok(ids.includes('zaalvoetbal'));
    assert.ok(ids.includes('basketball'));
    assert.ok(ids.includes('volleyball'));
    assert.ok(ids.includes('volleyball_dwars'));
    assert.ok(ids.includes('badminton'));
    assert.ok(ids.includes('badminton_dwars'));
    assert.ok(ids.includes('handball'));
    assert.ok(ids.includes('korfball'));
    assert.ok(ids.includes('zaalhockey'));
    assert.ok(ids.includes('tennis'));
  });

  it('gymzaal default active modes: zaalvoetbal, basketball, volleyball, badminton (HAN default)', () => {
    const venue = venueLookup['gymzaal-standard'];
    const defaults = getDefaultActiveLineModes(venue);
    assert.ok(defaults.includes('zaalvoetbal'));
    assert.ok(defaults.includes('basketball'));
    assert.ok(defaults.includes('volleyball'));
    assert.ok(defaults.includes('badminton'));
    assert.ok(!defaults.includes('handball'));
    assert.ok(!defaults.includes('tennis'));
    assert.equal(defaults.length, 4);
  });

  it('each line mode has id, label, color, and defaultOn', () => {
    for (const mode of [...GYMZAAL_LINE_MODES, ...SPORTHAL_LINE_MODES]) {
      assert.ok(mode.id, 'mode should have id');
      assert.ok(mode.label, 'mode should have label');
      assert.match(mode.color, /^#[0-9a-fA-F]{6}$/, `${mode.id} color should be valid hex`);
      assert.equal(typeof mode.defaultOn, 'boolean', `${mode.id} should have defaultOn boolean`);
    }
  });

  // --- Line building with array of modes ---

  it('gymzaal builds lines from array of active modes', () => {
    const venue = venueLookup['gymzaal-standard'];
    const elements = venue.buildLineLayers(
      { width: 24, height: 14 },
      ['basketball']
    );

    assert.ok(elements.length > 5, 'should have line elements');

    // Should have basketball-colored elements
    const bbElements = elements.filter((e) => e.stroke === LINE_COLORS.basketball);
    assert.ok(bbElements.length > 0, 'should have basketball-colored lines');
  });

  it('multiple modes produce lines from each sport', () => {
    const venue = venueLookup['gymzaal-standard'];
    const elements = venue.buildLineLayers(
      { width: 24, height: 14 },
      ['basketball', 'volleyball', 'badminton']
    );

    const bbCount = elements.filter((e) => e.stroke === LINE_COLORS.basketball).length;
    const vbCount = elements.filter((e) => e.stroke === LINE_COLORS.volleyball).length;
    const bdCount = elements.filter((e) => e.stroke === LINE_COLORS.badminton).length;

    assert.ok(bbCount > 0, 'should have basketball lines');
    assert.ok(vbCount > 0, 'should have volleyball lines');
    assert.ok(bdCount > 0, 'should have badminton lines');
  });

  it('empty modes array produces only boundary', () => {
    const venue = venueLookup['gymzaal-standard'];
    const elements = venue.buildLineLayers(
      { width: 24, height: 14 },
      []
    );

    // Should only have the boundary rect
    assert.equal(elements.length, 1);
    assert.equal(elements[0].stroke, LINE_COLORS.boundary);
  });

  it('single string mode still works (backward compat)', () => {
    const venue = venueLookup['gymzaal-standard'];
    const elements = venue.buildLineLayers(
      { width: 24, height: 14 },
      'basketball'
    );

    const bbElements = elements.filter((e) => e.stroke === LINE_COLORS.basketball);
    assert.ok(bbElements.length > 0, 'should handle single string mode');
  });

  it('basketball court fits within 24×14m gymzaal', () => {
    const venue = venueLookup['gymzaal-standard'];
    const elements = venue.buildLineLayers(
      { width: 24, height: 14 },
      ['basketball']
    );

    elements.forEach((el) => {
      if (el.type === 'rect') {
        assert.ok(el.x >= -0.01, `rect x ${el.x} should be >= 0`);
        assert.ok(el.y >= -0.01, `rect y ${el.y} should be >= 0`);
        assert.ok(el.x + el.width <= 24.01, `rect right ${el.x + el.width} should fit in 24m`);
        assert.ok(el.y + el.height <= 14.01, `rect bottom ${el.y + el.height} should fit in 14m`);
      }
      if (el.type === 'line') {
        assert.ok(el.x1 >= -0.01 && el.x1 <= 24.01, `line x1 ${el.x1} should fit`);
        assert.ok(el.y1 >= -0.01 && el.y1 <= 14.01, `line y1 ${el.y1} should fit`);
        assert.ok(el.x2 >= -0.01 && el.x2 <= 24.01, `line x2 ${el.x2} should fit`);
        assert.ok(el.y2 >= -0.01 && el.y2 <= 14.01, `line y2 ${el.y2} should fit`);
      }
      if (el.type === 'circle') {
        assert.ok(el.cx >= -0.01 && el.cx <= 24.01, `circle cx ${el.cx} should fit`);
        assert.ok(el.cy >= -0.01 && el.cy <= 14.01, `circle cy ${el.cy} should fit`);
      }
    });
  });

  it('volleyball dwarsvelden produces 3 courts', () => {
    const venue = venueLookup['gymzaal-standard'];
    const elements = venue.buildLineLayers(
      { width: 24, height: 14 },
      ['volleyball_dwars']
    );

    // 3 courts, each with a boundary rect = at least 3 volleyball-colored rects
    const vbRects = elements.filter(
      (e) => e.type === 'rect' && e.stroke === LINE_COLORS.volleyball
    );
    assert.ok(vbRects.length >= 3, 'should have at least 3 volleyball court rects for dwarsvelden');
  });

  it('badminton dwarsbanen produces 3 courts', () => {
    const venue = venueLookup['gymzaal-standard'];
    const elements = venue.buildLineLayers(
      { width: 24, height: 14 },
      ['badminton_dwars']
    );

    const bdRects = elements.filter(
      (e) => e.type === 'rect' && e.stroke === LINE_COLORS.badminton
    );
    assert.ok(bdRects.length >= 3, 'should have at least 3 badminton court rects for dwarsbanen');
  });

  // --- Sporthal ---

  it('sporthal default active modes include handball and basketball', () => {
    const venue = venueLookup['sporthal-standard'];
    const defaults = getDefaultActiveLineModes(venue);
    assert.ok(defaults.includes('handball'));
    assert.ok(defaults.includes('basketball'));
  });

  // --- Outdoor venues (unchanged, single mode) ---

  it('hockey field has correct official dimensions', () => {
    const venue = venueLookup['hockeyveld-standard'];
    assert.equal(venue.defaultDimensions.width, 91.4);
    assert.equal(venue.defaultDimensions.height, 55);

    const elements = venue.buildLineLayers(venue.defaultDimensions);
    const arcs = elements.filter((e) => e.type === 'path');
    assert.ok(arcs.length >= 2, 'should have D-shaped shooting circle arcs');
  });

  it('soccer field has penalty areas', () => {
    const venue = venueLookup['voetbalveld-standard'];
    const elements = venue.buildLineLayers(venue.defaultDimensions);
    const rects = elements.filter((e) => e.type === 'rect');
    assert.ok(rects.length >= 4, 'should have boundary + penalty areas + goal areas');
  });

  it('athletics track has 8 lanes', () => {
    const venue = venueLookup['atletiek-standard'];
    const elements = venue.buildLineLayers(venue.defaultDimensions);
    const laneRects = elements.filter((e) => e.type === 'rect' && e.rx > 0);
    assert.ok(laneRects.length >= 8, 'should have at least 8 lane boundary rects');
  });

  // --- Backgrounds ---

  it('venue backgrounds match venue kind', () => {
    const hallVenue = venueLookup['gymzaal-standard'];
    const fieldVenue = venueLookup['voetbalveld-standard'];
    const trackVenue = venueLookup['atletiek-standard'];

    const hall = getVenueBackground(hallVenue, ['basketball']);
    const field = getVenueBackground(fieldVenue, []);
    const track = getVenueBackground(trackVenue, []);
    const blanco = getVenueBackground(hallVenue, []);

    assert.ok(hall.fill);
    assert.ok(field.fill);
    assert.ok(track.fill);
    assert.notEqual(hall.fill, field.fill);
    assert.notEqual(field.fill, track.fill);
    assert.equal(blanco.fill, '#FAFAFA', 'empty modes on indoor should give blanco background');
    assert.notEqual(field.fill, '#FAFAFA', 'outdoor field should keep its green background even with no modes');
  });

  // --- Colors ---

  it('all line colors are valid hex colors', () => {
    Object.values(LINE_COLORS).forEach((color) => {
      assert.match(color, /^#[0-9a-fA-F]{6}$/, `${color} should be a valid hex color`);
    });
  });

  it('all RAL colors are valid hex colors', () => {
    Object.values(RAL_COLORS).forEach((color) => {
      assert.match(color, /^#[0-9a-fA-F]{6}$/, `${color} should be a valid hex color`);
    });
  });

  it('venue lookup contains all templates', () => {
    VENUE_TEMPLATES.forEach((venue) => {
      assert.ok(venueLookup[venue.id], `venueLookup should have ${venue.id}`);
    });
  });
});
