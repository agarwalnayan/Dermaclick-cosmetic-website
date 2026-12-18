#!/usr/bin/env node
// Verifies the BUILT site (dist/) against the SEO invariants this project relies on. Exit 1 on errors.
// Usage: node scripts/check-seo.mjs [--root dir] [--quiet]     (also runs at the end of `npm run build`)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs, rootDir } from './_shared.mjs';

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`)); return m ? decode(m[1]) : null; };
const tagsOf = (html, re) => [...html.matchAll(re)].map((m) => m[0]);
const metaContent = (html, key, val) => tagsOf(html, /<meta\b[^>]*>/g).filter((t) => attr(t, key) === val).map((t) => attr(t, 'content'));
const text = (html) => decode(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
const FORBIDDEN_SCHEMA = ['"offers"', '"price"', '"priceCurrency"', '"aggregateRating"', '"review"', '"availability"', '"LocalBusiness"', '"HowTo"'];

export function checkDist(dist, { siteUrl } = {}) {
  const errors = [], warnings = [];
  const err = (m) => errors.push(m), warn = (m) => warnings.push(m);
  const read = (rel) => fs.readFileSync(path.join(dist, rel), 'utf8');
  const exists = (rel) => fs.existsSync(path.join(dist, rel));
  if (!exists('sitemap.xml')) { err('dist/sitemap.xml is missing.'); return { errors, warnings, pages: 0 }; }

  const sitemap = read('sitemap.xml');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
  const host = new URL(locs[0] || siteUrl || 'https://invalid.example').origin;
  if (siteUrl && host !== siteUrl.replace(/\/+$/, '')) err(`sitemap host ${host} differs from site.url ${siteUrl}.`);
  if (new Set(locs).size !== locs.length) err('sitemap.xml contains duplicate URLs.');
  const routePaths = new Set(locs.map((l) => new URL(l).pathname.replace(/\/+$/, '') || '/'));
  const fileFor = (p) => (p === '/' ? 'index.html' : path.join(p, 'index.html'));

  const titles = new Map(), descriptions = new Map();
  let homeIds = new Set();
  const pages = {};
  for (const loc of locs) {
    const p = new URL(loc).pathname.replace(/\/+$/, '') || '/';
    const where = p;
    if (p !== '/' && !loc.endsWith('/')) err(`${where}: sitemap URL lacks the trailing slash Cloudflare Pages serves (bare URLs 308 to it).`);
    if (!exists(fileFor(p))) { err(`${where}: no prerendered file ${fileFor(p)}.`); continue; }
    const html = read(fileFor(p)); pages[p] = html;
    const head = html.slice(0, html.indexOf('</head>'));
    const titleTags = head.match(/<title>[\s\S]*?<\/title>/g) || [];
    if (titleTags.length !== 1) err(`${where}: expected exactly one <title>, found ${titleTags.length}.`);
    const title = decode((titleTags[0] || '').replace(/<\/?title>/g, '')).trim();
    if (!title) err(`${where}: empty title.`); else if (title.length > 75) warn(`${where}: title is ${title.length} characters (Google typically shows ~60).`);
    const descs = metaContent(head, 'name', 'description');
    if (descs.length !== 1) err(`${where}: expected exactly one meta description, found ${descs.length}.`);
    const desc = descs[0] || '';
    if (desc.length < 70) warn(`${where}: meta description is only ${desc.length} characters.`); else if (desc.length > 165) warn(`${where}: meta description is ${desc.length} characters (may be truncated).`);
    (titles.get(title) || titles.set(title, []).get(title)).push(p);
    (descriptions.get(desc) || descriptions.set(desc, []).get(desc)).push(p);

    const canon = tagsOf(head, /<link\b[^>]*rel="canonical"[^>]*>/g).map((t) => attr(t, 'href'));
    if (canon.length !== 1) err(`${where}: expected exactly one canonical, found ${canon.length}.`);
    else if (canon[0] !== loc) err(`${where}: canonical ${canon[0]} does not match its sitemap URL ${loc}.`);
    const robots = metaContent(head, 'name', 'robots');
    if (robots.length !== 1 || /noindex/i.test(robots[0])) err(`${where}: sitemap page must have exactly one indexable robots meta (got ${JSON.stringify(robots)}).`);
    const alts = tagsOf(head, /<link\b[^>]*rel="alternate"[^>]*hreflang[^>]*>/g);
    for (const code of ['en', 'x-default']) if (!alts.some((t) => attr(t, 'hreflang') === code && attr(t, 'href') === loc)) err(`${where}: missing self-referencing hreflang="${code}".`);
    if (metaContent(head, 'property', 'og:url')[0] !== loc) err(`${where}: og:url does not equal the canonical URL.`);
    if (!metaContent(head, 'property', 'og:title')[0] || !metaContent(head, 'property', 'og:image')[0]) err(`${where}: og:title or og:image missing.`);
    if (metaContent(head, 'name', 'keywords').length) err(`${where}: meta keywords must not be emitted.`);

    const h1s = html.match(/<h1[\s>]/g) || [];
    if (h1s.length !== 1) err(`${where}: expected exactly one <h1>, found ${h1s.length}.`);
    if (!/<div id="root">[\s\S]*<main/.test(html)) err(`${where}: server-rendered body content is missing (page would depend on JavaScript).`);
    if (text(html).length < 400) warn(`${where}: very little server-rendered text (${text(html).length} characters).`);
    for (const img of tagsOf(html, /<img\b[^>]*>/g)) if (attr(img, 'alt') === null) err(`${where}: <img> without an alt attribute (${attr(img, 'src')}).`);

    // structured data
    const blocks = [...head.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    if (!blocks.length) err(`${where}: no JSON-LD found.`);
    for (const raw of blocks) {
      let data; try { data = JSON.parse(raw); } catch (e) { err(`${where}: invalid JSON-LD (${e.message}).`); continue; }
      for (const f of FORBIDDEN_SCHEMA) if (raw.includes(f)) err(`${where}: structured data contains ${f}, which this brand-showcase site must not publish.`);
      const nodes = data['@graph'] || [data];
      const types = nodes.map((n) => n['@type']);
      for (const t of ['Organization', 'WebSite']) if (!types.includes(t)) err(`${where}: JSON-LD graph lacks ${t}.`);
      const ids = new Set(nodes.map((n) => n['@id']).filter(Boolean));
      const refs = JSON.stringify(nodes).match(/"@id":"[^"]+"/g) || [];
      // every {"@id": ...} reference must resolve inside the same graph
      for (const n of nodes) for (const [k, v] of Object.entries(n)) {
        const vs = Array.isArray(v) ? v : [v];
        for (const x of vs) if (x && typeof x === 'object' && Object.keys(x).length === 1 && x['@id'] && !ids.has(x['@id'])) err(`${where}: ${k} references ${x['@id']}, which is not in the graph.`);
      }
      void refs;
      if (p.startsWith('/products/')) {
        const prod = nodes.find((n) => n['@type'] === 'Product');
        if (!prod) err(`${where}: product page has no Product schema.`); else {
          if (!prod.name || !prod.description) err(`${where}: Product schema missing name/description.`);
          if (!prod.image?.length) warn(`${where}: product has no image (Product schema and social previews are weaker without one).`);
          if (prod.url !== loc) err(`${where}: Product url ${prod.url} != ${loc}.`);
        }
        const bc = nodes.find((n) => n['@type'] === 'BreadcrumbList');
        if (!bc || bc.itemListElement.length !== 4 || bc.itemListElement.at(-1).item !== loc) err(`${where}: BreadcrumbList incomplete.`);
      }
      if (p === '/') {
        const faq = nodes.find((n) => n['@type'] === 'FAQPage');
        const visible = text(html);
        for (const q of faq?.mainEntity || []) if (!visible.includes(q.name)) err(`/: FAQ question "${q.name}" is in the schema but not visible on the page.`);
      }
    }
    if (p === '/') homeIds = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  }
  for (const [t, ps] of titles) if (ps.length > 1) warn(`Duplicate <title> "${t}" on ${ps.join(', ')}. Give each product its own seoTitle.`);
  for (const [d, ps] of descriptions) if (ps.length > 1) warn(`Duplicate meta description on ${ps.join(', ')}. Give each product its own seoDescription.`);

  // internal links: every link on every page must resolve (page, static file, or an anchor that exists on the home page)
  for (const [p, html] of Object.entries(pages)) {
    for (const a of tagsOf(html.slice(html.indexOf('<body')), /<a\b[^>]*>/g)) {
      const href = attr(a, 'href'); if (!href || /^(https?:|mailto:|tel:)/.test(href) || href === '#') continue;
      const [pathPart, hash] = href.split('#');
      const target = (pathPart || '/').replace(/\/+$/, '') || '/';
      const isHome = !pathPart || target === '/';
      if (pathPart && !routePaths.has(target) && !exists(target.replace(/^\//, ''))) err(`${p}: internal link ${href} points to a page that does not exist.`);
      if (hash && isHome && !homeIds.has(hash) && (pathPart || p === '/')) warn(`${p}: link ${href} points to an anchor that does not exist on the home page.`);
    }
  }
  // 404 shell
  if (!exists('404.html')) err('dist/404.html is missing: unknown URLs would be served as 200 (soft 404).');
  else {
    const h = read('404.html');
    if (!/noindex/i.test((metaContent(h, 'name', 'robots')[0] || ''))) err('404.html must be noindex.');
    if (/rel="canonical"/.test(h)) err('404.html must not declare a canonical.');
    if (!/data-ssr="404"/.test(h)) err('404.html lacks the data-ssr="404" marker (it would try to hydrate at arbitrary URLs).');
  }
  if (exists('_redirects') && /^\s*\/\*\s+\/index\.html\s+200/m.test(read('_redirects'))) err('_redirects contains a catch-all rewrite to /index.html, which turns every unknown URL into a 200 soft 404.');
  // robots.txt
  if (!exists('robots.txt')) err('robots.txt is missing.'); else {
    const r = read('robots.txt');
    if (!r.includes(`Sitemap: ${host}/sitemap.xml`)) err(`robots.txt must reference ${host}/sitemap.xml.`);
    if (/^\s*Disallow:\s*\/\s*$/m.test(r)) err('robots.txt blocks the whole site.');
  }
  return { errors, warnings, pages: Object.keys(pages).length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { opts, flags } = parseArgs(process.argv.slice(2));
  const root = rootDir(opts);
  const siteUrl = (fs.readFileSync(path.join(root, 'src/config/site.js'), 'utf8').match(/url:\s*'([^']*)'/) || [])[1] || '';
  const { errors, warnings, pages } = checkDist(path.join(root, 'dist'), { siteUrl });
  if (!flags.has('quiet')) console.log(`SEO check: ${pages} pages inspected`);
  warnings.forEach((w) => console.log('  SEO warning: ' + w)); // always shown, including during `npm run build`
  if (errors.length) { console.error(`\nSEO check FAILED (${errors.length}):`); errors.forEach((e) => console.error('  - ' + e)); process.exit(1); }
  if (!flags.has('quiet')) console.log('SEO check passed.');
}
void pathToFileURL;
