import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  DEFAULT_NAVIGATION,
  normalizeNavigation,
  navigationToHash,
  readNavigation,
} from '../../src/navigation.js';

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
});
