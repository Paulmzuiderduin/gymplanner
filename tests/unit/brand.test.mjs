import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const exists = (path) => existsSync(new URL(`../../${path}`, import.meta.url));

describe('GymPlanner brand and home navigation', () => {
  it('includes local logo and favicon assets and links them from the HTML', () => {
    for (const path of [
      'public/logo.svg',
      'public/logo-mark.svg',
      'public/favicon.svg',
      'public/favicon.ico',
      'public/favicon-32x32.png',
      'public/apple-touch-icon.png',
    ]) {
      assert.ok(exists(path), `Missing brand asset: ${path}`);
    }

    const html = read('index.html');
    assert.ok(html.includes('href="/favicon.svg"'));
    assert.ok(html.includes('href="/favicon-32x32.png"'));
    assert.ok(html.includes('href="/apple-touch-icon.png"'));
    assert.ok(read('public/logo.svg').includes('GymPlanner'));
  });

  it('makes the app brand a home link and uses the logo on the landing page', () => {
    const app = read('src/App.jsx');
    const planner = read('src/modules/lope-toolkit/NewApp.jsx');
    const landing = read('src/LandingPage.jsx');

    assert.ok(app.includes('onHome={() => navigate(DEFAULT_NAVIGATION)}'));
    assert.ok(planner.includes('href="/"'));
    assert.ok(planner.includes('onHome();'));
    assert.ok(planner.includes('src="/logo-mark.svg"'));
    assert.ok(landing.includes('href="/"'));
    assert.ok(landing.includes('src="/logo.svg"'));
  });
});
