import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createLesson, ensureDataShape } from '../../src/modules/lope-toolkit/dataModel.js';
import {
  VENUE_BACKGROUNDS,
  venueLookup,
  getVenueFloorFill,
  normalizeFloorColor,
} from '../../src/modules/lope-toolkit/plattegrond/venueLines.js';
import { buildPlattegrondSvgString } from '../../src/modules/lope-toolkit/plattegrond/svgExport.js';

describe('instelbare vloerkleur', () => {
  it('accepteert alleen volledige hexkleuren en normaliseert ze naar kleine letters', () => {
    assert.equal(normalizeFloorColor('#A1B2C3'), '#a1b2c3');
    assert.equal(normalizeFloorColor('#00ff00'), '#00ff00');
    assert.equal(normalizeFloorColor('#fff'), null);
    assert.equal(normalizeFloorColor('red'), null);
    assert.equal(normalizeFloorColor('#12345g'), null);
    assert.equal(normalizeFloorColor('url(https://example.com/x)'), null);
    assert.equal(normalizeFloorColor(null), null);
    assert.equal(normalizeFloorColor(undefined), null);
  });

  it('overschrijft alleen de vloer en valt terug op de bestaande zaalstandaard', () => {
    const indoor = venueLookup['gymzaal-standard'];
    const outdoor = venueLookup['voetbalveld-standard'];
    assert.equal(getVenueFloorFill(indoor, ['basketball_school'], '#A1B2C3'), '#a1b2c3');
    assert.equal(getVenueFloorFill(indoor, ['basketball_school'], null), VENUE_BACKGROUNDS.hall);
    assert.equal(getVenueFloorFill(indoor, [], null), VENUE_BACKGROUNDS.blanco);
    assert.equal(getVenueFloorFill(indoor, ['basketball_school'], 'red'), VENUE_BACKGROUNDS.hall);
    assert.equal(getVenueFloorFill(outdoor, [], null), VENUE_BACKGROUNDS.field);
    assert.equal(getVenueFloorFill(outdoor, [], '#010203'), '#010203');
  });

  it('gebruikt de kleur in SVG en voorkomt injectie via ongeldige opslag', () => {
    const venue = { kind: 'indoor', background: 'hall', buildLineLayers: () => [] };
    const base = {
      venue,
      venueDimensions: { width: 24, height: 14 },
      placements: [],
      inventoryLookup: {},
      activeLineModes: [],
    };
    const custom = buildPlattegrondSvgString({ ...base, floorColor: '#12Ab34' });
    assert.ok(custom.includes('fill="#12ab34"'));

    const invalid = buildPlattegrondSvgString({ ...base, floorColor: 'red" onload="alert(1)' });
    assert.ok(invalid.includes(`fill="${VENUE_BACKGROUNDS.blanco}"`));
    assert.ok(!invalid.includes('onload'));
    assert.ok(!invalid.includes('alert(1)'));
  });

  it('bewaart een geldige leskleur en normaliseert ongeldige lesdata', () => {
    const lesson = createLesson({ floorColor: '#A1B2C3' });
    assert.equal(lesson.floorColor, '#a1b2c3');

    const valid = ensureDataShape({ lessons: [{ ...lesson, floorColor: '#FF0000' }] });
    assert.equal(valid.lessons[0].floorColor, '#ff0000');
    const invalid = ensureDataShape({ lessons: [{ ...lesson, floorColor: 'url(https://example.com/x)' }] });
    assert.equal(invalid.lessons[0].floorColor, null);
  });
});
