import assert from 'node:assert/strict';
import { readFile, stat, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createPreviewServer, root } from './preview.mjs';
import { guides } from './guides.mjs';

const html = await readFile(resolve(root, 'index.html'), 'utf8');
const sitemap = await readFile(resolve(root, 'sitemap.xml'), 'utf8');
const summary = await readFile(resolve(root, 'llms.txt'), 'utf8');
assert(!/\/zakat-calculator\b/i.test(html + sitemap + summary), 'Retired calculator promotion is still public');
assert.equal((html.match(/<h1\b/g) || []).length, 1, 'Expected one page heading');
assert(html.includes('rel="canonical" href="https://barakahflowapp.com/"'));
assert(!html.includes('SearchAction'), 'There is no website search to advertise');
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const faq = schema['@graph'].find(item => item['@type'] === 'FAQPage');
assert.equal(faq.mainEntity.length, (html.match(/<summary>/g) || []).length);
for (const question of faq.mainEntity) {
  assert(html.includes(question.name), 'Schema question missing from visible FAQ');
  const plainAnswer = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  assert(plainAnswer.includes(question.acceptedAnswer.text), 'Schema answer differs from visible FAQ');
}
const pages = ['index', 'privacy-policy', 'terms', 'support', 'delete-account', ...guides.map(g => g.slug)];
const site = 'https://barakahflowapp.com';
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(urls.sort(), pages.map(name => site + '/' + (name === 'index' ? '' : name)).sort());
const robots = await readFile(resolve(root, 'robots.txt'), 'utf8');
assert(robots.includes('Sitemap: ' + site + '/sitemap.xml'));
assert.match(robots, /User-agent: \*\s+Allow: \/\s/);
const titles = new Set();
const descriptions = new Set();
const ids = new Map();
for (const name of pages) {
  const route = name === 'index' ? '/' : '/' + name;
  const source = await readFile(resolve(root, name + '.html'), 'utf8');
  assert(!/noindex|review draft|this draft is not in effect|prototype\//i.test(source), route + ': preview content');
  assert.equal((source.match(/<h1\b/g) || []).length, 1, route);
  const title = source.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = source.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert(title && !titles.has(title), route + ': missing or repeated title');
  assert(description && !descriptions.has(description), route + ': missing or repeated description');
  titles.add(title);
  descriptions.add(description);
  if (name !== 'index') assert(html.includes('href="' + route + '"'), route + ': no direct link from homepage');
  if (guides.some(g => g.slug === name)) {
    const page = JSON.parse(source.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(page.url, site + route);
    assert.equal(page.description, description);
    assert.deepEqual(page.breadcrumb.itemListElement.map(part => part.item), [site + '/', page.url]);
    assert(source.includes('property="og:url" content="' + page.url + '"'));
    assert(!source.includes('/zakat-calculator/'));
  }
  assert(source.includes('rel="canonical" href="https://barakahflowapp.com' + route + '"'), route + ': canonical');
  assert(sitemap.includes('https://barakahflowapp.com' + route + '</loc>'), route + ': sitemap');
  const localIds = [...source.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(localIds.length, new Set(localIds).size, route + ': duplicate IDs');
  ids.set(route, new Set(localIds));
  for (const image of source.matchAll(/<img\b[^>]*>/g)) {
    assert(/\balt="[^"]*"/.test(image[0]), route + ': missing alt attribute');
    if (!image[0].includes('src="/assets/mark.png"')) {
      assert(/\balt="[^"]+?"/.test(image[0]), route + ': missing image description');
    }
    assert(/\bwidth="\d+"/.test(image[0]) && /\bheight="\d+"/.test(image[0]), 'Image dimensions missing');
    const themed = image[0].match(/data-themed="([^"]+)"/);
    if (themed) for (const mode of ['light', 'dark']) await stat(resolve(root, 'assets', themed[1] + '-' + mode + '.webp'));
  }
}
for (const route of ids.keys()) {
  const source = await readFile(resolve(root, route === '/' ? 'index.html' : route.slice(1) + '.html'), 'utf8');
  for (const [, link] of source.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    const url = new URL(link, 'https://barakahflowapp.com' + route);
    if (url.origin !== 'https://barakahflowapp.com' || url.pathname.startsWith('/_vercel/')) continue;
    if (!ids.has(url.pathname)) {
      assert((await stat(resolve(root, '.' + url.pathname))).isFile(), route + ': missing file ' + link);
    } else if (url.hash) {
      assert(ids.get(url.pathname).has(url.hash.slice(1)), route + ': broken link ' + link);
    }
  }
}
assert.equal(await readFile(resolve(root, 'delete-account.html'), 'utf8'), await readFile(resolve(root, 'delete-account/index.html'), 'utf8'));
const calculators = await readdir(resolve(root, 'zakat-calculator')).catch(() => []);
assert(!calculators.some(file => file.endsWith('.html')), 'A retired calculator can still be served');
const server = createPreviewServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
try {
  const origin = 'http://127.0.0.1:' + server.address().port;
  for (const route of [...ids.keys(), '/privacy-policy.html', '/terms.html', '/manifest.json', '/robots.txt', '/sitemap.xml']) assert.equal((await fetch(origin + route)).status, 200, route);
  for (const slug of ['aaoifi', 'gulf', 'hanafi', 'hanbali', 'malaysia-indonesia', 'maliki', 'north-america-australia', 'shafii', 'singapore', 'south-asia', 'uk-europe']) {
    for (const suffix of ['', '.html', '/']) {
      const response = await fetch(origin + '/zakat-calculator/' + slug + suffix);
      assert.equal(response.status, 404); assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
    }
  }
  assert.equal((await fetch(origin + '/does-not-exist')).status, 404);
} finally { await new Promise(resolve => server.close(resolve)); }
console.log('PASS: local assets, anchors, SEO/schema/FAQ parity, legal routes, and all 33 retired calculator URLs.');
