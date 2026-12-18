import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  VENUE_TEMPLATES,
  venueLookup,
  getVenueBackground,
  LINE_COLORS,
} from '../../src/modules/lope-toolkit/plattegrond/venueLines.js';

describe('venue line builders (new SVG system)', () => {
  it('has 6 venue templates including a small gymzaal', () => {
    assert.equal(VENUE_TEMPLATES.length, 6);
    const ids = VENUE_TEMPLATES.map((v) => v.id);
    assert.ok(ids.includes('gymzaal-standard'));
    assert.ok(ids.includes('gymzaal-klein'));
    assert.ok(ids.includes('sporthal-standard'));
    assert.ok(ids.includes('hockeyveld-standard'));
    assert.ok(ids.includes('voetbalveld-standard'));
    assert.ok(ids.includes('atletiek-standard'));
  });

  it('gymzaal builds line elements from actual dimensions', () => {
    const venue = venueLookup['gymzaal-standard'];
    const elements = venue.buildLineLayers({ width: 28, height: 16 });

    assert.ok(elements.length > 10, 'should have many line elements');

    // All elements should have valid coordinates within the venue
    elements.forEach((el) => {
      if (el.type === 'rect') {
        assert.ok(el.x >= 0, `rect x ${el.x} should be >= 0`);
        assert.ok(el.y >= 0, `rect y ${el.y} should be >= 0`);
        assert.ok(el.x + el.width <= 28.01, `rect right edge ${el.x + el.width} should fit`);
        assert.ok(el.y + el.height <= 16.01, `rect bottom edge ${el.y + el.height} should fit`);
      }
      if (el.type === 'line') {
        assert.ok(el.x1 >= 0 && el.x1 <= 28.01, `line x1 ${el.x1} should fit`);
        assert.ok(el.y1 >= 0 && el.y1 <= 16.01, `line y1 ${el.y1} should fit`);
      }
      if (el.type === 'circle') {
        assert.ok(el.cx >= 0 && el.cx <= 28.01, `circle cx ${el.cx} should fit`);
        assert.ok(el.cy >= 0 && el.cy <= 16.01, `circle cy ${el.cy} should fit`);
      }
    });
  });

  it('gymzaal lines scale with custom dimensions', () => {
    const venue = venueLookup['gymzaal-standard'];
    const small = venue.buildLineLayers({ width: 20, height: 12 });
    const large = venue.buildLineLayers({ width: 35, height: 20 });

    // Larger venue should produce different coordinates
    const smallRect = small.find((e) => e.type === 'rect');
    const largeRect = large.find((e) => e.type === 'rect');
    assert.notEqual(smallRect.width, largeRect.width);
  });

  it('sporthal builds handball court with correct proportions', () => {
    const venue = venueLookup['sporthal-standard'];
    const elements = venue.buildLineLayers({ width: 44, height: 24 });

    // Should have handball court boundary
    const handballCourt = elements.find(
      (e) => e.type === 'rect' && e.stroke === LINE_COLORS.handball && e.width > 30
    );
    assert.ok(handballCourt, 'should have a handball court rect');
    assert.ok(handballCourt.width <= 40, 'handball court max 40m wide');
    assert.ok(handballCourt.height <= 20, 'handball court max 20m tall');
  });

  it('hockey field has correct official dimensions', () => {
    const venue = venueLookup['hockeyveld-standard'];
    assert.equal(venue.defaultDimensions.width, 91.4);
    assert.equal(venue.defaultDimensions.height, 55);

    const elements = venue.buildLineLayers(venue.defaultDimensions);

    // Should have a center line
    const centerLine = elements.find(
      (e) => e.type === 'line' && Math.abs(e.x1 - 45.7) < 0.1 && e.x1 === e.x2
    );
    assert.ok(centerLine, 'should have a halfway line at x=45.7');

    // Should have shooting circle arcs (paths)
    const arcs = elements.filter((e) => e.type === 'path');
    assert.ok(arcs.length >= 2, 'should have D-shaped shooting circle arcs');
  });

  it('soccer field has penalty areas at correct depth', () => {
    const venue = venueLookup['voetbalveld-standard'];
    const elements = venue.buildLineLayers(venue.defaultDimensions);

    // Penalty area is 16.5m deep (scaled from 105m width)
    const scale = 105 / 105; // width is 105
    const penaltyRects = elements.filter(
      (e) => e.type === 'rect' && Math.abs(e.width - 16.5 * scale) < 0.5
    );
    assert.ok(penaltyRects.length >= 2, 'should have two penalty areas');
  });

  it('athletics track has 8 lanes', () => {
    const venue = venueLookup['atletiek-standard'];
    const elements = venue.buildLineLayers(venue.defaultDimensions);

    // Should have multiple rounded rects for lane lines
    const laneRects = elements.filter((e) => e.type === 'rect' && e.rx > 0);
    assert.ok(laneRects.length >= 8, 'should have at least 8 lane boundary rects');
  });

  it('venue backgrounds match venue kind', () => {
    const hall = getVenueBackground({ background: 'hall' });
    const field = getVenueBackground({ background: 'field' });
    const track = getVenueBackground({ background: 'track' });

    assert.ok(hall.fill);
    assert.ok(field.fill);
    assert.ok(track.fill);
    assert.notEqual(hall.fill, field.fill);
    assert.notEqual(field.fill, track.fill);
  });

  it('venue lookup contains all templates', () => {
    VENUE_TEMPLATES.forEach((venue) => {
      assert.ok(venueLookup[venue.id], `venueLookup should have ${venue.id}`);
    });
  });

  it('all line colors are valid hex colors', () => {
    Object.values(LINE_COLORS).forEach((color) => {
      assert.match(color, /^#[0-9a-fA-F]{6}$/, `${color} should be a valid hex color`);
    });
  });
});
