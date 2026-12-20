import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  DEFAULT_NAVIGATION,
  NAVIGATION_STORAGE_KEY,
  normalizeNavigation,
  navigationToHash,
  readInitialNavigation,
  readNavigation,
  readStoredNavigation,
  storeNavigation,
} from '../../src/navigation.js';

const makeStorage = () => {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
};

describe('navigatie na een refresh', () => {
  it('leest de planner, LVF-tab en het tekenprogramma uit de URL', () => {
    assert.deepEqual(readNavigation('#/planner'), {
      view: 'planner', standalone: false, tab: 'planner',
    });
    assert.deepEqual(readNavigation('#/planner/lvf'), {
      view: 'planner', standalone: false, tab: 'lvf',
    });
    assert.deepEqual(readNavigation('#/tekenprogramma'), {
      view: 'planner', standalone: true, tab: 'planner',
    });
  });

  it('maakt de URL voor elke pagina en tab', () => {
    assert.equal(navigationToHash({ view: 'planner', tab: 'planner' }), '#/planner');
    assert.equal(navigationToHash({ view: 'planner', tab: 'lvf' }), '#/planner/lvf');
    assert.equal(navigationToHash({ view: 'planner', standalone: true }), '#/tekenprogramma');
    assert.equal(navigationToHash(DEFAULT_NAVIGATION), '');
  });

  it('valt bij onbekende of ongeldige navigatie veilig terug op de startpagina', () => {
    assert.deepEqual(readNavigation('#/onbekend'), DEFAULT_NAVIGATION);
    assert.deepEqual(normalizeNavigation({ view: 'landing', standalone: true }), DEFAULT_NAVIGATION);
    assert.deepEqual(normalizeNavigation({ view: 'planner', tab: 'onbekend' }), {
      view: 'planner', standalone: false, tab: 'planner',
    });
  });

  it('herstelt de laatste tab zonder hash en houdt een expliciete URL voorrang', () => {
    const storage = makeStorage();
    const lvf = { view: 'planner', standalone: false, tab: 'lvf' };
    storeNavigation(lvf, storage);
    assert.equal(storage.getItem(NAVIGATION_STORAGE_KEY), JSON.stringify(lvf));
    assert.deepEqual(readStoredNavigation(storage), lvf);
    assert.deepEqual(readInitialNavigation('', storage), lvf);
    assert.deepEqual(readInitialNavigation('#/planner', storage), {
      view: 'planner', standalone: false, tab: 'planner',
    });
    storeNavigation(DEFAULT_NAVIGATION, storage);
    assert.deepEqual(readInitialNavigation('', storage), DEFAULT_NAVIGATION);
    storage.setItem(NAVIGATION_STORAGE_KEY, 'ongeldige JSON');
    assert.equal(readStoredNavigation(storage), null);
  });
});
