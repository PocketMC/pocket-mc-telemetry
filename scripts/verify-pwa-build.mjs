import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dist = resolve('dist');
const html = readFileSync(resolve(dist, 'index.html'), 'utf8');
const configuredBase = process.env.BASE_PATH?.trim() || '/';
const expectedBase = configuredBase.replace(/\/+$/, '') + '/';

const expectedLinks = [
  ['manifest', 'manifest.json'],
  ['icon', 'icon.svg'],
  ['icon', 'icon-192.png'],
  ['icon', 'icon-512.png'],
  ['apple-touch-icon', 'apple-touch-icon-v2.png'],
];

const links = [...html.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => ({
  rel: tag.match(/\brel\s*=\s*["']([^"']+)["']/i)?.[1],
  href: tag.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1],
}));

for (const [rel, file] of expectedLinks) {
  const expected = expectedBase + file;
  assert(
    links.some((link) => link.rel === rel && link.href === expected),
    `Missing or incorrect ${rel} URL: expected ${expected}`
  );
  assert(existsSync(resolve(dist, file)), `Missing built asset: ${file}`);
}

assert(existsSync(resolve(dist, 'sw.js')), 'Missing built service worker');
const manifest = JSON.parse(readFileSync(resolve(dist, 'manifest.json'), 'utf8'));
for (const icon of manifest.icons || []) {
  const url = new URL(icon.src, 'https://build-check.invalid/manifest.json');
  assert(existsSync(resolve(dist, '.' + url.pathname)), `Missing manifest icon: ${icon.src}`);
}

console.log(`PWA build asset URLs verified (base: ${expectedBase})`);
