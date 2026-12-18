// Tells Bing (and the other IndexNow endpoints) that URLs are new or changed.
// Usage:
//   node scripts/indexnow.mjs https://www.sphyd.com/blog/some-post ...
//   node scripts/indexnow.mjs --all        # every URL in public/sitemap.xml, in batches
//
// The key is public by design: it only proves the caller can publish a file on the host.

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://www.sphyd.com';
const KEY = '7c004f33a0ff9ebbbfa0ad48c8e6071b';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH = 10000;

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2).filter((value) => !value.startsWith('--'));
let urls = args;
const onlyEnglish = process.argv.includes('--english');

if (process.argv.includes('--all') || urls.length === 0) {
  const sitemap = readFileSync(resolve(root, 'public/sitemap.xml'), 'utf8');
  urls = [...sitemap.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1]);
  if (process.argv.includes('--all')) console.log(`submitting ${urls.length} sitemap URLs`);
}

if (onlyEnglish) {
  urls = urls.filter((url) => !/^https:\/\/www\.sphyd\.com\/[a-z]{2}\//.test(url));
}

if (!urls.length) {
  console.error('no URLs to submit');
  process.exit(1);
}

for (let index = 0; index < urls.length; index += BATCH) {
  const batch = urls.slice(index, index + BATCH);
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(SITE).host,
      key: KEY,
      keyLocation: `${SITE}/${KEY}.txt`,
      urlList: batch
    })
  });
  console.log(`batch ${index / BATCH + 1}: ${batch.length} urls -> ${response.status} ${response.statusText}`);
  if (!response.ok) {
    console.error(await response.text());
    process.exit(1);
  }
}