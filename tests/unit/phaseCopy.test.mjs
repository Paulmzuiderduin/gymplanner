import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  createLvf,
  getSectionPlacements,
  setSectionPlacements,
} from '../../src/modules/lope-toolkit/lvf/lvfDataModel.js';
import { copyPlacements } from '../../src/modules/lope-toolkit/plattegrond/plannerUtils.js';

describe('LVF faseplattegrond kopiëren', () => {
  it('kopieert materiaal en tekst naar een andere fase met nieuwe id’s', () => {
    const lvf = createLvf();
    const source = [
      {
        id: 'placement_bron',
        inventoryItemId: 'bank',
        xM: 1,
        yM: 2,
        widthM: 3.6,
        heightM: 0.26,
        rotation: 90,
        zIndex: 1,
      },
      {
        id: 'placement_tekst',
        type: 'text',
        text: 'Start here',
        xM: 4,
        yM: 5,
        widthM: 3,
        heightM: 1,
        zIndex: 2,
      },
    ];
    setSectionPlacements(lvf, 'inleiding', source);

    let nextId = 0;
    const copies = copyPlacements(getSectionPlacements({ lvf }, 'inleiding'), () => `kopie-${++nextId}`);
    setSectionPlacements(lvf, 'kern', copies);

    const bron = getSectionPlacements({ lvf }, 'inleiding');
    const kern = getSectionPlacements({ lvf }, 'kern');
    assert.equal(bron.length, 2);
    assert.equal(kern.length, 2);
    assert.deepEqual(bron.map((placement) => placement.id), ['placement_bron', 'placement_tekst']);
    assert.deepEqual(kern.map((placement) => placement.id), ['placement_kopie-1', 'placement_kopie-2']);
    assert.equal(kern[0].inventoryItemId, 'bank');
    assert.equal(kern[0].rotation, 90);
    assert.equal(kern[1].text, 'Start here');
    assert.notEqual(kern[0], bron[0]);
  });

  it('geeft een lege kopie voor een ontbrekende of ongeldige bron', () => {
    assert.deepEqual(copyPlacements(undefined), []);
    assert.deepEqual(copyPlacements(null), []);
  });
});
