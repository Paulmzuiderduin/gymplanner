import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  DEFAULT_PLANNER_PHASE,
  PLANNER_PHASE_STORAGE_KEY,
  normalizePlannerPhase,
  readPlannerPhase,
  storePlannerPhase,
} from '../../src/navigation.js';

const makeStorage = () => {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
};

describe('plattegrondfase na een refresh', () => {
  it('accepteert alleen Inleiding, Kern en Afsluiting', () => {
    assert.equal(normalizePlannerPhase('inleiding'), 'inleiding');
    assert.equal(normalizePlannerPhase('kern'), 'kern');
    assert.equal(normalizePlannerPhase('afsluiting'), 'afsluiting');
    assert.equal(normalizePlannerPhase('onbekend'), DEFAULT_PLANNER_PHASE);
    assert.equal(normalizePlannerPhase(null), DEFAULT_PLANNER_PHASE);
  });

  it('bewaart de gekozen fase in de sessie', () => {
    const storage = makeStorage();
    for (const phase of ['kern', 'afsluiting', 'inleiding']) {
      storePlannerPhase(phase, storage);
      assert.equal(storage.getItem(PLANNER_PHASE_STORAGE_KEY), phase);
      assert.equal(readPlannerPhase(storage), phase);
    }
  });

  it('valt veilig terug op Inleiding bij ontbrekende of ongeldige opslag', () => {
    const storage = makeStorage();
    assert.equal(readPlannerPhase(storage), DEFAULT_PLANNER_PHASE);
    storage.setItem(PLANNER_PHASE_STORAGE_KEY, 'onbekend');
    assert.equal(readPlannerPhase(storage), DEFAULT_PLANNER_PHASE);
    storePlannerPhase('onbekend', storage);
    assert.equal(storage.getItem(PLANNER_PHASE_STORAGE_KEY), DEFAULT_PLANNER_PHASE);
  });
});
