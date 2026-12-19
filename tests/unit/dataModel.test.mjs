import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createLesson, createSampleData } from '../../src/modules/lope-toolkit/dataModel.js';

describe('lesson data model', () => {
  it('always assigns a unique id when duplicating with an undefined id', () => {
    const original = createLesson();
    const duplicate = createLesson({ ...original, id: undefined, title: 'Kopie' });
    const secondDuplicate = createLesson({ ...original, id: undefined, title: 'Kopie 2' });

    assert.ok(original.id);
    assert.ok(duplicate.id);
    assert.ok(secondDuplicate.id);
    assert.notEqual(duplicate.id, original.id);
    assert.notEqual(duplicate.id, secondDuplicate.id);
  });

  it('preserves an existing id during normalization', () => {
    const lesson = createLesson({ id: 'lesson_bestaand' });
    assert.equal(lesson.id, 'lesson_bestaand');
  });

  it('uses the selected VO leerlijn in the sample lesson', () => {
    const sample = createSampleData();
    const leerlijn = sample.lessons[0].lvf.leerlijnEnBeweegdoel;
    assert.match(leerlijn.onderwijsType, /VO\/MBO/);
    assert.equal(leerlijn.leerlijnVO, 'Doelspellen');
  });
});
