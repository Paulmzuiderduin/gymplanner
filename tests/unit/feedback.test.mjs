import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  FEEDBACK_EMAIL,
  FEEDBACK_FORM_ACTION,
  FEEDBACK_MAILTO,
  FEEDBACK_SUBJECT,
} from '../../src/modules/lope-toolkit/feedbackConfig.js';

describe('feedback form configuration', () => {
  it('uses the requested FormSubmit recipient without a backend key', () => {
    assert.equal(FEEDBACK_EMAIL, 'info@paulzuiderduin.com');
    assert.equal(FEEDBACK_FORM_ACTION, 'https://formsubmit.co/info@paulzuiderduin.com');
    assert.equal(FEEDBACK_MAILTO, 'mailto:info@paulzuiderduin.com');
    assert.ok(FEEDBACK_SUBJECT.length > 0);
  });

  it('renders a real POST form with required feedback and a direct-email fallback', () => {
    const source = readFileSync(
      new URL('../../src/modules/lope-toolkit/FeedbackButton.jsx', import.meta.url),
      'utf8',
    );
    assert.match(source, /action=\{FEEDBACK_FORM_ACTION\}/);
    assert.match(source, /method="POST"/);
    assert.match(source, /name="feedback"/);
    assert.match(source, /required/);
    assert.match(source, /href=\{FEEDBACK_MAILTO\}/);
    assert.match(source, /name="_subject"/);
  });
});
