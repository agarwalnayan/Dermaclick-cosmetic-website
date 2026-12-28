// SEO architecture tests: real prerendered build of the REAL catalogue in a disposable project copy.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { tempProject, PROJECT } from './helpers.mjs';
import { checkDist } from '../scripts/check-seo.mjs';
import { blogPosts } from '../src/data/blog.js';

const realProducts = JSON.parse(fs.readFileSync(path.join(PROJECT, 'src/data/products.json'), 'utf8'));
const SITE = 'https://www.dermaclick.co.in';
const slugify = (c) => String(c).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const categories = [...new Set(realProducts.map((p) => p.category.trim()))];
const expectedPaths = ['/', '/nepal', '/products', ...categories.map((c) => `/category/${slugify(c)}`), ...realProducts.map((p) => `/products/${p.slug}`), '/blog', ...blogPosts.map((p) => `/blog/${p.slug}`)];
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const ldBlocks = (html) => [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const fileFor = (dist, p) => path.join(dist, p === '/' ? 'index.html' : `${p}/index.html`);

let built;
const build = () => {
  if (built) return built;
  const t = tempProject({ products: realProducts });
  const r = spawnSync('npm', ['run', 'build', '--silent'], { cwd: t.dir, encoding: 'utf8', timeout: 240000 });
  built = { ...t, dist: path.join(t.dir, 'dist'), r };
  return built;
};
test.after(() => built?.cleanup());

test('the production build prerenders every route and passes the built-in SEO check', () => {
  const b = build();
  assert.equal(b.r.status, 0, b.r.stdout + b.r.stderr);
  assert.equal(realProducts.length, 16, 'catalogue still has 16 products');
  for (const p of expectedPaths) assert.ok(fs.existsSync(fileFor(b.dist, p)), `prerendered file for ${p}`);
  assert.ok(fs.existsSync(path.join(b.dist, '404.html')), '404.html exists so unknown URLs are real 404s');
  const { errors, warnings } = checkDist(b.dist, { siteUrl: SITE });
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, [], 'the committed catalogue builds with no SEO warnings');
});

test('every product and category URL keeps working with its own canonical, title, h1 and body content (no JS needed)', () => {
  const { dist } = build();
  for (const p of realProducts) {
    const html = fs.readFileSync(fileFor(dist, `/products/${p.slug}`), 'utf8');
    const url = `${SITE}/products/${p.slug}/`;
    assert.ok(html.includes(`<link rel="canonical" href="${url}"`), `${p.slug} canonical`);
    assert.ok(html.includes(`<h1>${decode(p.name).replace(/&/g, '&amp;')}</h1>`) || html.includes(`>${p.name}</h1>`), `${p.slug} h1`);
    assert.ok(html.includes(p.category), `${p.slug} category in body`);
    for (const g of p.ingredients || []) assert.ok(html.includes(g.name.replace(/&/g, '&amp;')), `${p.slug} ingredient ${g.name} is in the HTML`);
    assert.ok(html.includes(`src="${p.image}"`), `${p.slug} image is in the HTML`);
  }
  for (const c of categories) {
    const html = fs.readFileSync(fileFor(dist, `/category/${slugify(c)}`), 'utf8');
    assert.ok(html.includes(`<link rel="canonical" href="${SITE}/category/${slugify(c)}/"`), `${c} canonical`);
    for (const p of realProducts.filter((x) => x.category.trim() === c)) assert.ok(html.includes(`href="/products/${p.slug}"`), `${c} page links to ${p.slug}`);
  }
});

test('sitemap lists exactly the prerendered indexable URLs, all on the canonical host, matching each page canonical', () => {
  const { dist } = build();
  const sm = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs.sort(), expectedPaths.map((p) => (p === '/' ? `${SITE}/` : `${SITE}${p}/`)).sort());
  assert.ok(!/<changefreq>|<priority>/.test(sm), 'ignored hints are not emitted');
  for (const loc of locs) {
    const p = new URL(loc).pathname.replace(/\/+$/, '') || '/';
    assert.ok(fs.readFileSync(fileFor(dist, p), 'utf8').includes(`<link rel="canonical" href="${loc}"`), `canonical matches sitemap for ${loc}`);
  }
  assert.match(fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/www\.dermaclick\.co\.in\/sitemap\.xml/);
});

test('structured data is brand-showcase only: no offers, prices, ratings, reviews, fake LocalBusiness or HowTo', () => {
  const { dist } = build();
  for (const p of expectedPaths) {
    const html = fs.readFileSync(fileFor(dist, p), 'utf8');
    const blocks = ldBlocks(html);
    assert.equal(blocks.length, 1, `${p} has one JSON-LD block`);
    const raw = JSON.stringify(blocks);
    for (const banned of ['offers', 'price', 'priceCurrency', 'availability', 'aggregateRating', 'review', 'LocalBusiness', 'HowTo', 'PostalAddress']) assert.ok(!raw.includes(`"${banned}"`) && !raw.includes(`"@type":"${banned}"`), `${p} must not contain ${banned}`);
    const types = blocks[0]['@graph'].map((n) => n['@type']);
    assert.ok(types.includes('Organization') && types.includes('WebSite'), `${p} Organization + WebSite`);
    const org = blocks[0]['@graph'].find((n) => n['@type'] === 'Organization');
    assert.equal(org.legalName, undefined, 'distributor is not the organization legal name');
    assert.equal(org.address, undefined, 'distributor address is not emitted as the organization address');
    if (p.startsWith('/products/')) assert.ok(types.includes('Product') && types.includes('BreadcrumbList'), `${p} Product + BreadcrumbList`);
    if (p === '/') assert.ok(types.includes('FAQPage'));
  }
});

test('unknown URLs return the noindex 404 shell and no SPA catch-all rewrite exists', () => {
  const { dist } = build();
  const html = fs.readFileSync(path.join(dist, '404.html'), 'utf8');
  assert.match(html, /<meta name="robots" content="noindex, follow"/);
  assert.ok(!html.includes('rel="canonical"'));
  assert.ok(html.includes('data-ssr="404"'));
  const redirects = path.join(dist, '_redirects');
  if (fs.existsSync(redirects)) assert.ok(!/^\s*\/\*\s+\/index\.html\s+200/m.test(fs.readFileSync(redirects, 'utf8')), 'no catch-all _redirects (it would turn every unknown URL into a 200 soft 404)');
  const headers = fs.readFileSync(path.join(dist, '_headers'), 'utf8');
  assert.match(headers, /pages\.dev\/\*\s+X-Robots-Tag: noindex/, '*.pages.dev duplicates are noindexed');
});

test('head tags are escaped (a hostile string in the catalogue cannot break out of the JSON-LD script or attributes)', async () => {
  const t = tempProject({ products: realProducts });
  const srv = await createServer({ root: t.dir, configFile: false, plugins: [react()], logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const { renderHeadTags } = await srv.ssrLoadModule('/src/seo/head.js');
    const html = renderHeadTags({ title: 'x', description: 'a "quoted" </script><script>alert(1)</script> value', path: '/', robots: 'index, follow', og: null, schema: { '@context': 'https://schema.org', name: '</script><script>alert(1)</script>' } });
    assert.equal((html.match(/<\/script>/g) || []).length, 1, 'only the closing tag of the JSON-LD block itself');
    assert.ok(!html.includes('content="a "quoted"'), 'attribute quotes are escaped');
  } finally { await srv.close(); t.cleanup(); }
});
