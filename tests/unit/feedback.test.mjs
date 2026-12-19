import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  FEEDBACK_EMAIL,
  FEEDBACK_FORM_ACTION,
  FEEDBACK_FORM_ID,
  FEEDBACK_MAILTO,
  FEEDBACK_SUBJECT,
  FEATURE_SUBJECT,
} from '../../src/modules/lope-toolkit/feedbackConfig.js';

const readSource = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('feedback form configuration', () => {
  it('uses the requested FormSubmit recipient without a backend key', () => {
    assert.equal(FEEDBACK_EMAIL, 'info@paulzuiderduin.com');
    assert.equal(FEEDBACK_FORM_ACTION, `https://formsubmit.co/${FEEDBACK_FORM_ID}`);
    assert.ok(!FEEDBACK_FORM_ACTION.includes(FEEDBACK_EMAIL));
    assert.equal(FEEDBACK_MAILTO, 'mailto:info@paulzuiderduin.com');
    assert.ok(FEEDBACK_SUBJECT.length > 0);
    assert.equal(FEATURE_SUBJECT, 'Featureaanvraag – GymPlanner');
  });

  it('renders a real POST form with required feedback and a copy-email fallback', () => {
    const source = readSource('../../src/modules/lope-toolkit/FeedbackButton.jsx');
    assert.match(source, /action=\{FEEDBACK_FORM_ACTION\}/);
    assert.match(source, /method="POST"/);
    assert.match(source, /name="feedback"/);
    assert.match(source, /required/);
    assert.match(source, /navigator\.clipboard/);
    assert.match(source, /document\.execCommand/);
    assert.match(source, /Kopieer e-mailadres/);
    assert.match(source, /\{FEEDBACK_EMAIL\}/);
    assert.doesNotMatch(source, /href=\{FEEDBACK_MAILTO\}/);
    assert.match(source, /name="_subject"/);
    assert.match(source, /name="type"/);
    assert.match(source, /name="_url"/);
    assert.match(source, /target="_blank"/);
    assert.match(source, /rel="noopener"/);
    assert.doesNotMatch(source, /rel="noreferrer"/);
    assert.doesNotMatch(source, /activeringsmail/);
    assert.match(source, /nieuw tabblad/);
    const html = readSource('../../index.html');
    assert.match(html, /<meta name="referrer" content="origin" \/>/);
  });

  it('disables reCAPTCHA while retaining the honeypot', () => {
    const source = readSource('../../src/modules/lope-toolkit/FeedbackButton.jsx');
    assert.ok(source.includes('name="_captcha" value="false"'));
    assert.ok(source.includes('name="_honey"'));
  });

  it('supports separate feedback and feature request variants', () => {
    const source = readSource('../../src/modules/lope-toolkit/FeedbackButton.jsx');
    assert.ok(source.includes('feature = false'));
    assert.ok(source.includes("isFeature ? FEATURE_SUBJECT : FEEDBACK_SUBJECT"));
    assert.ok(source.includes("isFeature ? 'feature' : 'feedback'"));
    assert.ok(source.includes("isFeature ? 'Feature aanvragen' : 'Feedback versturen'"));
    assert.ok(source.includes('{submitLabel}'));
  });

  it('renders both buttons on the app and landing pages', () => {
    for (const path of [
      '../../src/modules/lope-toolkit/NewApp.jsx',
      '../../src/LandingPage.jsx',
    ]) {
      const source = readSource(path);
      assert.ok(source.includes('<FeedbackButton />'), `${path} mist de feedbackknop`);
      assert.ok(source.includes('<FeedbackButton feature />'), `${path} mist de featureknop`);
    }
  });
});
