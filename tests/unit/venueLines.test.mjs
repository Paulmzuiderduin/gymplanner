import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SVGPathData } from 'svg-pathdata';
import {
  VENUE_TEMPLATES,
  venueLookup,
  getVenueBackground,
  getDefaultActiveLineModes,
  getLineModesForVenue,
  COURT_VARIANTS,
  courtVariantLookup,
  NISAV_COLORS,
  computeMaxCopies,
  fitsInHall,
  misfitReason,
  hallHint,
  neededHall,
} from '../../src/modules/lope-toolkit/plattegrond/venueLines.js';

const GYMZAAL = { width: 24, height: 14 };
const SPORTHAL = { width: 44, height: 24 };
const KLEIN = { width: 20, height: 12 };

describe('court geometry — NISAV standard met fit-validatie', () => {
  // --- Venue templates ---

  it('has 6 venue templates', () => {
    assert.equal(VENUE_TEMPLATES.length, 6);
  });

  it('gymzaal standard is 24×14m (NISAV/KVLO bevestigd)', () => {
    const venue = venueLookup['gymzaal-standard'];
    assert.equal(venue.defaultDimensions.width, 24);
    assert.equal(venue.defaultDimensions.height, 14);
  });

  // --- NISAV colors ---

  it('NISAV colors: basketbal=rood, volleybal=geel, badminton=blauw, combiveld=zwart', () => {
    assert.equal(NISAV_COLORS.basketball, '#D40000');
    assert.equal(NISAV_COLORS.volleyball, '#F5C800');
    assert.equal(NISAV_COLORS.badminton, '#0055AA');
    assert.equal(NISAV_COLORS.combiveld, '#222222');
  });

  it('all NISAV colors are valid hex', () => {
    Object.values(NISAV_COLORS).forEach((color) => {
      assert.match(color, /^#[0-9a-fA-F]{6}$/);
    });
  });

  // --- Court variants ---

  it('has court variants for all major sports', () => {
    const sports = new Set(COURT_VARIANTS.map((v) => v.sport));
    assert.ok(sports.has('basketbal'));
    assert.ok(sports.has('volleybal'));
    assert.ok(sports.has('badminton'));
    assert.ok(sports.has('handbal'));
    assert.ok(sports.has('zaalvoetbal'));
    assert.ok(sports.has('korfbal'));
  });

  it('each variant has required fields', () => {
    for (const v of COURT_VARIANTS) {
      assert.ok(v.id, 'id');
      assert.ok(v.label, 'label');
      assert.ok(v.lengthM > 0, 'lengthM');
      assert.ok(v.widthM > 0, 'widthM');
      assert.ok(v.runoffMin, 'runoffMin');
      assert.ok(Array.isArray(v.orientations), 'orientations');
      assert.match(v.color, /^#[0-9a-fA-F]{6}$/, 'color');
      assert.equal(typeof v.zOrder, 'number', 'zOrder');
      assert.equal(typeof v.buildGeometry, 'function', 'buildGeometry');
    }
  });

  // --- Fit validation: gymzaal 24×14m ---

  it('basketbal schoolvariant past in 24×14m gymzaal', () => {
    const v = courtVariantLookup['basketball_school'];
    assert.ok(fitsInHall(v, GYMZAAL), 'school basketbal should fit');
  });

  it('basketbal volledig (28×15m) past NIET in 24×14m gymzaal', () => {
    const v = courtVariantLookup['basketball_full'];
    assert.ok(!fitsInHall(v, GYMZAAL), 'full basketbal should NOT fit');
    const reason = misfitReason(v, GYMZAAL);
    assert.ok(reason.includes('Past niet'), 'should have misfit reason');
  });

  it('basketbal volledig past WEL in sporthal 44×24m', () => {
    const v = courtVariantLookup['basketball_full'];
    assert.ok(fitsInHall(v, SPORTHAL), 'full basketbal should fit in sporthal');
  });

  it('volleybal 18×9m past in 24×14m gymzaal', () => {
    const v = courtVariantLookup['volleyball'];
    assert.ok(fitsInHall(v, GYMZAAL));
  });

  it('volleybal 2 velden past NIET in 24×14m gymzaal', () => {
    const v = courtVariantLookup['volleyball_2'];
    assert.ok(!fitsInHall(v, GYMZAAL), '2 volleyball courts should NOT fit in 14m width');
  });

  it('badminton 1 veld past in 24×14m gymzaal', () => {
    const v = courtVariantLookup['badminton'];
    assert.ok(fitsInHall(v, GYMZAAL));
  });

  it('badminton 2 velden past in 24×14m gymzaal', () => {
    const v = courtVariantLookup['badminton_2'];
    assert.ok(fitsInHall(v, GYMZAAL), '2 badminton courts should fit lengthwise');
  });

  it('badminton 3 velden dwars past in 24×14m gymzaal', () => {
    const v = courtVariantLookup['badminton_3'];
    const fit = computeMaxCopies(v, GYMZAAL);
    assert.ok(fit.copies >= 3, `expected >=3 copies, got ${fit.copies}`);
  });

  it('handbal volledig (40×20m) past NIET in gymzaal, WEL in sporthal', () => {
    const v = courtVariantLookup['handball_full'];
    assert.ok(!fitsInHall(v, GYMZAAL));
    assert.ok(fitsInHall(v, SPORTHAL));
  });

  it('kleine gymzaal 20×12m: badminton 3 dwars past niet meer', () => {
    const v = courtVariantLookup['badminton_3'];
    assert.ok(!fitsInHall(v, KLEIN), '3 badminton crosswise should NOT fit in 20×12m');
  });

  // --- Fit reason messages ---

  it('misfitReason geeft Nederlandse melding met afmetingen', () => {
    const v = courtVariantLookup['basketball_full'];
    const reason = misfitReason(v, GYMZAAL);
    assert.ok(reason.includes('24'));
    assert.ok(reason.includes('14'));
    assert.ok(reason.includes('28'));
  });

  it('misfitReason is null voor passende varianten', () => {
    const v = courtVariantLookup['volleyball'];
    assert.equal(misfitReason(v, GYMZAAL), null);
  });

  // --- Hall hint ---

  it('hallHintsomt passende sporten op', () => {
    const hint = hallHint(GYMZAAL);
    assert.ok(hint.includes('Deze zaal past:'));
    assert.ok(hint.includes('basketbal') || hint.includes('volleybal') || hint.includes('badminton'));
  });

  // --- neededHall ---

  it('neededHall berekent minimale zaalmaat', () => {
    const v = courtVariantLookup['volleyball'];
    const need = neededHall(v, 1, 'lengthwise');
    // 18m length + 2×2m runoff = 22m, 9m width + 2×2m runoff = 13m
    assert.equal(need.widthM, 22);
    assert.equal(need.heightM, 13);
  });

  // --- getLineModesForVenue ---

  it('getLineModesForVenue retourneert varianten met fit-status', () => {
    const modes = getLineModesForVenue('indoor', GYMZAAL);
    assert.ok(modes.length > 0);

    const bbFull = modes.find((m) => m.id === 'basketball_full');
    assert.ok(bbFull);
    assert.equal(bbFull.fits, false);
    assert.ok(bbFull.reason);

    const bbSchool = modes.find((m) => m.id === 'basketball_school');
    assert.ok(bbSchool);
    assert.equal(bbSchool.fits, true);
  });

  it('getLineModesForVenue is leeg voor outdoor', () => {
    const modes = getLineModesForVenue('outdoor', GYMZAAL);
    assert.equal(modes.length, 0);
  });

  // --- getDefaultActiveLineModes ---

  it('default active modes voor gymzaal zijn passend en NISAV-conform', () => {
    const venue = venueLookup['gymzaal-standard'];
    const defaults = getDefaultActiveLineModes(venue, GYMZAAL);
    assert.ok(defaults.length > 0);
    // Alle default modes moeten passen
    for (const id of defaults) {
      const v = courtVariantLookup[id];
      assert.ok(fitsInHall(v, GYMZAAL), `${id} should fit`);
    }
  });

  // --- Geometry building ---

  it('basketbal geometrie bevat veld, middenlijn, centercirkel, keys en driepuntslijnen', () => {
    const v = courtVariantLookup['basketball_school'];
    const elements = v.buildGeometry(0, 0, v.lengthM, v.widthM, v.color);

    const rects = elements.filter((e) => e.type === 'rect');
    const lines = elements.filter((e) => e.type === 'line');
    const circles = elements.filter((e) => e.type === 'circle');
    const paths = elements.filter((e) => e.type === 'path');

    assert.ok(rects.length >= 3, 'veld + 2 keys');
    assert.ok(lines.length >= 5, 'middenlijn + driepuntslijn stukken');
    assert.ok(circles.length >= 3, 'centercirkel + 2 vrije-worpcirkels');
    assert.ok(paths.length >= 2, '2 driepuntsbogen');
  });

  it('volleybal geometrie bevat veld, middenlijn en 2 aanvalslijnen', () => {
    const v = courtVariantLookup['volleyball'];
    const elements = v.buildGeometry(0, 0, v.lengthM, v.widthM, v.color);

    const rects = elements.filter((e) => e.type === 'rect');
    const lines = elements.filter((e) => e.type === 'line');

    assert.equal(rects.length, 1, 'veldgrens');
    assert.equal(lines.length, 3, 'middenlijn + 2 aanvalslijnen');
  });

  it('badminton geometrie bevat veld, service lijnen en middenlijn', () => {
    const v = courtVariantLookup['badminton'];
    const elements = v.buildGeometry(0, 0, v.lengthM, v.widthM, v.color);

    const rects = elements.filter((e) => e.type === 'rect');
    const lines = elements.filter((e) => e.type === 'line');

    assert.equal(rects.length, 1, 'veldgrens');
    assert.ok(lines.length >= 6, 'short service (2), long service (2), singles (2), middenlijn (2)');
  });

  it('geometrie elementen hebben geldige coordinaten binnen het veld', () => {
    const v = courtVariantLookup['basketball_school'];
    const elements = v.buildGeometry(0, 0, v.lengthM, v.widthM, v.color);

    for (const el of elements) {
      if (el.type === 'rect') {
        assert.ok(el.x >= -0.01, `rect x ${el.x}`);
        assert.ok(el.y >= -0.01, `rect y ${el.y}`);
        assert.ok(el.x + el.width <= v.lengthM + 0.01, `rect right ${el.x + el.width} <= ${v.lengthM}`);
        assert.ok(el.y + el.height <= v.widthM + 0.01, `rect bottom ${el.y + el.height} <= ${v.widthM}`);
      }
      if (el.type === 'line') {
        assert.ok(el.x1 >= -0.01 && el.x1 <= v.lengthM + 0.01, `line x1 ${el.x1}`);
        assert.ok(el.y1 >= -0.01 && el.y1 <= v.widthM + 0.01, `line y1 ${el.y1}`);
      }
      if (el.type === 'circle') {
        assert.ok(el.cx >= -0.01 && el.cx <= v.lengthM + 0.01, `circle cx ${el.cx}`);
        assert.ok(el.cy >= -0.01 && el.cy <= v.widthM + 0.01, `circle cy ${el.cy}`);
      }
    }
  });

  it('clipt handbal free-throw arcs at the sidelines without leaving the court', () => {
    for (const id of ['handball_small', 'handball_full']) {
      const variant = courtVariantLookup[id];
      const elements = variant.buildGeometry(0, 0, variant.lengthM, variant.widthM, variant.color);
      const paths = elements.filter((element) => element.type === 'path');
      assert.ok(paths.length >= 4, `${id} should contain goal-area and free-throw paths`);
      for (const element of paths) {
        const bounds = new SVGPathData(element.d).getBounds();
        assert.ok(bounds.minX >= -1e-6, `${id} path minX ${bounds.minX}`);
        assert.ok(bounds.maxX <= variant.lengthM + 1e-6, `${id} path maxX ${bounds.maxX}`);
        assert.ok(bounds.minY >= -1e-6, `${id} path minY ${bounds.minY}`);
        assert.ok(bounds.maxY <= variant.widthM + 1e-6, `${id} path maxY ${bounds.maxY}`);
      }
    }
  });

  // --- Venue line building (integratie) ---

  it('venue.buildLineLayers produceert lijnen voor actieve varianten', () => {
    const venue = venueLookup['gymzaal-standard'];
    const elements = venue.buildLineLayers(GYMZAAL, ['basketball_school', 'volleyball']);

    assert.ok(elements.length > 10, 'should have many elements');

    // Basketbal rood en volleybal geel moet beide aanwezig zijn
    const hasRed = elements.some((e) => e.stroke === NISAV_COLORS.basketball);
    const hasYellow = elements.some((e) => e.stroke === NISAV_COLORS.volleyball);
    assert.ok(hasRed, 'basketball red lines');
    assert.ok(hasYellow, 'volleyball yellow lines');
  });

  it('niet-passende varianten worden overgeslagen in buildLineLayers', () => {
    const venue = venueLookup['gymzaal-standard'];
    const elements = venue.buildLineLayers(GYMZAAL, ['basketball_full']);
    // basketball_full past niet in 24×14m, dus geen lijnen
    const hasFullCourt = elements.some(
      (e) => e.type === 'rect' && e.width > 25
    );
    assert.ok(!hasFullCourt, 'full court should not be drawn');
  });

  it('lege modi array produceert geen lijnen', () => {
    const venue = venueLookup['gymzaal-standard'];
    const elements = venue.buildLineLayers(GYMZAAL, []);
    assert.equal(elements.length, 0);
  });

  // --- Layer order (NISAV: grootste veld onderop) ---

  it('lijnen worden gesorteerd op zOrder (grootste veld eerst)', () => {
    const venue = venueLookup['gymzaal-standard'];
    // badminton (zOrder 5) en basketbal (zOrder 3) tegelijk
    const elements = venue.buildLineLayers(GYMZAAL, ['badminton', 'basketball_school']);

    // Vind de index van het eerste badminton en basketbal element
    const firstBadminton = elements.findIndex((e) => e.stroke === NISAV_COLORS.badminton);
    const firstBasketball = elements.findIndex((e) => e.stroke === NISAV_COLORS.basketball);

    assert.ok(firstBasketball < firstBadminton,
      'basketbal (zOrder 3) moet voor badminton (zOrder 5) getekend worden');
  });

  // --- Backgrounds ---

  it('indoor achtergrond is neutraal lichtgrijs', () => {
    const venue = venueLookup['gymzaal-standard'];
    const bg = getVenueBackground(venue, ['basketball_school']);
    assert.equal(bg.fill, '#E8E8E8');
  });

  it('indoor zonder actieve modi is zeer lichtgrijs', () => {
    const venue = venueLookup['gymzaal-standard'];
    const bg = getVenueBackground(venue, []);
    assert.equal(bg.fill, '#F5F5F5');
  });

  it('outdoor venues behouden eigen achtergrond', () => {
    const field = venueLookup['voetbalveld-standard'];
    const track = venueLookup['atletiek-standard'];
    assert.equal(getVenueBackground(field, []).fill, '#7AB87A');
    assert.equal(getVenueBackground(track, []).fill, '#C17862');
  });

  // --- Outdoor venues (ongewijzigd) ---

  it('hockey field heeft correcte afmetingen', () => {
    const venue = venueLookup['hockeyveld-standard'];
    assert.equal(venue.defaultDimensions.width, 91.4);
    assert.equal(venue.defaultDimensions.height, 55);
    const elements = venue.buildLineLayers(venue.defaultDimensions);
    assert.ok(elements.length > 5);
  });

  it('soccer field heeft strafschopgebieden', () => {
    const venue = venueLookup['voetbalveld-standard'];
    const elements = venue.buildLineLayers(venue.defaultDimensions);
    const rects = elements.filter((e) => e.type === 'rect');
    assert.ok(rects.length >= 4);
  });

  it('athletics track heeft 400m ovaalbaan met 8 banen en infield-onderdelen', () => {
    const venue = venueLookup['atletiek-standard'];
    const elements = venue.buildLineLayers(venue.defaultDimensions);
    // IAAF 400m ovaal: buitenrand + binnenrand + 7 baanscheidingen = 9 ovale paden
    const paths = elements.filter((e) => e.type === 'path');
    assert.ok(paths.length >= 9, `verwacht >=9 paden (ovale baanlijnen), kreeg ${paths.length}`);
    // Finishlijn + startlijn + wisselzones + infield-lijnen
    const lines = elements.filter((e) => e.type === 'line');
    assert.ok(lines.length >= 10, `verwacht >=10 lijnen, kreeg ${lines.length}`);
    // Cirkels: kogelstoot, discus, hoogspringstandaarden
    const circles = elements.filter((e) => e.type === 'circle');
    assert.ok(circles.length >= 4, `verwacht >=4 cirkels (kogel, discus, standaarden), kreeg ${circles.length}`);
    // Rects: zandbak verspringen + hoogspringmatten
    const rects = elements.filter((e) => e.type === 'rect');
    assert.ok(rects.length >= 3, `verwacht >=3 rects (zandbak + 2 matten), kreeg ${rects.length}`);
  });
});
