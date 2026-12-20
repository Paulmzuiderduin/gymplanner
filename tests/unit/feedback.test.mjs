import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  FEEDBACK_EMAIL,
  FEEDBACK_MAILTO,
  FEEDBACK_SUBJECT,
  FEATURE_SUBJECT,
  FORMSPREE_ENDPOINT,
  FORMSPREE_FORM_ID,
} from '../../src/modules/lope-toolkit/feedbackConfig.js';

const readSource = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('feedback form configuration', () => {
  it('uses the Formspree form without a backend key', () => {
    assert.equal(FEEDBACK_EMAIL, 'info@paulzuiderduin.com');
    assert.equal(FORMSPREE_FORM_ID, 'xdezwkez');
    assert.equal(FORMSPREE_ENDPOINT, 'https://formspree.io/f/xdezwkez');
    assert.equal(FEEDBACK_MAILTO, 'mailto:info@paulzuiderduin.com');
    assert.ok(FEEDBACK_SUBJECT.length > 0);
    assert.equal(FEATURE_SUBJECT, 'Featureaanvraag – GymPlanner');
  });

  it('renders a React AJAX form with validation and a copy-email fallback', () => {
    const source = readSource('../../src/modules/lope-toolkit/FeedbackButton.jsx');
    assert.match(source, /useForm\(FORMSPREE_FORM_ID\)/);
    assert.match(source, /action=\{FORMSPREE_ENDPOINT\}/);
    assert.match(source, /method="POST"/);
    assert.match(source, /onSubmit=\{handleSubmit\}/);
    assert.match(source, /name="message"/);
    assert.match(source, /required/);
    assert.match(source, /ValidationError/);
    assert.match(source, /navigator\.clipboard/);
    assert.match(source, /document\.execCommand/);
    assert.match(source, /Kopieer e-mailadres/);
    assert.match(source, /\{FEEDBACK_EMAIL\}/);
    assert.doesNotMatch(source, /href=\{FEEDBACK_MAILTO\}/);
    assert.match(source, /name="_subject"/);
    assert.match(source, /name="type"/);
    assert.match(source, /name="pagina"/);
    assert.doesNotMatch(source, /target="_blank"/);
    assert.doesNotMatch(source, /activeringsmail/);
    const html = readSource('../../index.html');
    assert.match(html, /<meta name="referrer" content="origin" \/>/);
  });

  it('uses the Formspree honeypot without FormSubmit-specific fields', () => {
    const source = readSource('../../src/modules/lope-toolkit/FeedbackButton.jsx');
    assert.ok(source.includes('name="_gotcha"'));
    assert.doesNotMatch(source, /_captcha/);
    assert.doesNotMatch(source, /_honey/);
    assert.doesNotMatch(source, /formsubmit\.co/);
  });

  it('supports separate feedback and feature request variants', () => {
    const source = readSource('../../src/modules/lope-toolkit/FeedbackButton.jsx');
    assert.ok(source.includes('feature = false'));
    assert.ok(source.includes("isFeature ? FEATURE_SUBJECT : FEEDBACK_SUBJECT"));
    assert.ok(source.includes("isFeature ? 'feature' : 'feedback'"));
    assert.ok(source.includes("isFeature ? 'Feature aanvragen' : 'Feedback versturen'"));
    assert.ok(source.includes(': submitLabel'));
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
