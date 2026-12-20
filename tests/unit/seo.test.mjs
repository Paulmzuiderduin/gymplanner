import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const siteUrl = 'https://lichamelijke-opvoeding.paulzuiderduin.com/';

describe('lichte SEO en sitemap', () => {
  it('heeft een canonieke URL, description en social metadata', () => {
    const html = read('index.html');
    assert.ok(html.includes('<html lang="nl">'));
    assert.ok(html.includes('<link rel="canonical"'));
    assert.ok(html.includes(siteUrl));
    assert.ok(html.includes('name="description"'));
    assert.ok(html.includes('Lichamelijke Opvoeding'));
    assert.ok(html.includes('property="og:title"'));
    assert.ok(html.includes('name="twitter:card"'));
    assert.ok(html.includes('property="og:image"'));
  });

  it('bevat geldige JSON-LD voor de webapplicatie', () => {
    const html = read('index.html');
    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(match, 'JSON-LD blok ontbreekt');
    const data = JSON.parse(match[1]);
    assert.equal(data['@type'], 'WebApplication');
    assert.equal(data.url, siteUrl);
    assert.equal(data.inLanguage, 'nl-NL');
  });

  it('publiceert een sitemap en robots.txt met dezelfde website-URL', () => {
    const sitemap = read('public/sitemap.xml');
    const robots = read('public/robots.txt');
    assert.ok(sitemap.includes('http://www.sitemaps.org/schemas/sitemap/0.9'));
    assert.ok(sitemap.includes(`<loc>${siteUrl}</loc>`));
    assert.ok(robots.includes('User-agent: *'));
    assert.ok(robots.includes('Allow: /'));
    assert.ok(robots.includes(`Sitemap: ${siteUrl}sitemap.xml`));
  });
});
