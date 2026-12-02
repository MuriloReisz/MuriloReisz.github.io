#!/usr/bin/env node
// Post-build: add a Content-Security-Policy <meta> to every page in dist/.
//
// GitHub Pages cannot send headers, so the policy has to live in the HTML.
// It is generated here rather than written by hand because it pins each
// page's inline <script> by SHA-256 — edit the theme bootstrap in
// Layout.astro and a hand-written hash would silently block it. Run after
// `astro build` (the npm build script does this).
//
// External origins allowed: Google Fonts (CSS + font files) and FormSubmit
// (form posts). Everything else the site loads is its own.
//
// One exception, and only when it is switched on: Google Analytics. While
// `analyticsId` in src/data/site.ts is '' the policy is exactly the one above.
// With an id set, the policy also lets the page fetch Google's script and send
// it measurements. The policy only permits that; whether it happens is decided
// by the visitor's answer to the consent notice (src/scripts/analytics.ts).

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;

// site.ts is TypeScript, which Node cannot import here, so the one value this
// tool needs is read out of it as text. If the line cannot be found the build
// stops: guessing "off" would publish a policy that blocks analytics on a site
// whose privacy page says it is running.
const idLine = readFileSync(new URL('../src/data/site.ts', import.meta.url), 'utf8')
  .match(/^\s*analyticsId:\s*(['"])([^'"]*)\1/m);
if (!idLine) {
  console.error("csp: could not find the analyticsId line in src/data/site.ts. Keep it as  analyticsId: '',  or  analyticsId: 'G-XXXXXXXXXX',  on one line.");
  process.exit(1);
}
const analyticsId = idLine[2];
if (analyticsId && !/^G-[A-Z0-9]+$/.test(analyticsId)) {
  console.error(`csp: analyticsId in src/data/site.ts is "${analyticsId}". A GA4 measurement id looks like G-ABC123XYZ9. Leave it '' to keep analytics off.`);
  process.exit(1);
}
// The script comes from one host; the measurements go to several, and Google
// asks for all three patterns.
const GA_SCRIPT = analyticsId ? ' https://www.googletagmanager.com' : '';
const GA_HOSTS = analyticsId
  ? ' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com'
  : '';

function* htmlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (name.endsWith('.html')) yield p;
  }
}

// Executable inline scripts only: no src=, and not a JSON data block.
const INLINE = /<script(?![^>]*\bsrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g;

let pages = 0;
for (const file of htmlFiles(DIST)) {
  let html = readFileSync(file, 'utf8');
  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  const hashes = [...html.matchAll(INLINE)].map(
    (m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`
  );
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')}`.trim() + GA_SCRIPT,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    `img-src 'self' data:${GA_HOSTS}`,
    `connect-src 'self'${GA_HOSTS}`,
    "form-action 'self' https://formsubmit.co",
    "base-uri 'self'",
    "object-src 'none'",
  ].join('; ');
  const tags =
    `<meta http-equiv="Content-Security-Policy" content="${policy}">` +
    `<meta name="referrer" content="strict-origin-when-cross-origin">`;
  html = html.replace(/<meta charset="UTF-8"\s*\/?>/i, (m) => m + tags);
  writeFileSync(file, html);
  pages++;
}
console.log(
  `csp: policy added to ${pages} pages` +
    (analyticsId ? ` (Google Analytics hosts allowed for ${analyticsId})` : '')
);
