#!/usr/bin/env node
// Static prerender (SSG) for Cloudflare Pages. Runs after `vite build`:
//   1. builds src/entry-server.jsx with Vite's SSR build (same React tree, same catalogue, no extra framework),
//   2. renders every route to HTML and injects its own <title>/meta/canonical/hreflang/Open Graph/JSON-LD,
//   3. writes dist/<route>/index.html (Cloudflare Pages serves it at /<route>) plus dist/404.html,
//   4. generates dist/sitemap.xml from the same route list (so it can never drift from the catalogue).
// The browser then hydrates the markup (src/main.jsx), so the app behaves exactly as before.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { parseArgs, rootDir } from './_shared.mjs';

const { opts, flags } = parseArgs(process.argv.slice(2));
const root = rootDir(opts);
const dist = path.join(root, 'dist');
const say = (...a) => { if (!flags.has('quiet')) console.log(...a); };
const SITE_URL = (() => { const m = fs.readFileSync(path.join(root, 'src/config/site.js'), 'utf8').match(/url:\s*'([^']*)'/); return (m?.[1] || '').replace(/\/+$/, ''); })();

if (!fs.existsSync(path.join(dist, 'index.html'))) { console.error('prerender: dist/index.html not found. Run `vite build` first.'); process.exit(1); }
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
for (const marker of ['<!--seo-head-->', '<!--app-html-->']) if (!template.includes(marker)) { console.error(`prerender: index.html is missing the ${marker} placeholder.`); process.exit(1); }

// 1. SSR bundle (temporary, outside dist so it is never deployed)
// Kept inside the project (gitignored) so Node can resolve react/react-router from node_modules; removed afterwards.
const ssrOut = path.join(root, '.ssr-build');
try {
  await build({
    root, configFile: path.join(root, 'vite.config.js'), logLevel: 'error',
    build: { ssr: path.join(root, 'src/entry-server.jsx'), outDir: ssrOut, emptyOutDir: true, copyPublicDir: false, minify: false, rollupOptions: { output: { entryFileNames: 'entry-server.mjs', format: 'es' } } },
  });
  const server = await import(pathToFileURL(path.join(ssrOut, 'entry-server.mjs')).href);
  const { render, metaForPath, renderHeadTags, listRoutes, absUrl, pageUrl, products } = server;

  // 2. render
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const page = (urlPath, { notFound = false } = {}) => {
    const meta = metaForPath(notFound ? '/__not-found__' : urlPath);
    const html = render(notFound ? '/__not-found__' : urlPath);
    return template
      .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(meta.title)}</title>`)
      .replace('<!--seo-head-->', () => renderHeadTags(meta))
      .replace('<div id="root"><!--app-html--></div>', () => `<div id="root"${notFound ? ' data-ssr="404"' : ''}>${html}</div>`);
  };
  const write = (rel, content) => { const f = path.join(dist, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };

  const routes = listRoutes();
  for (const r of routes) write(r.path === '/' ? 'index.html' : path.join(r.path, 'index.html'), page(r.path));
  write('404.html', page('/', { notFound: true }));
  say(`prerender: wrote ${routes.length} pages + 404.html`);

  // 3. sitemap
  const gitDate = (...paths) => {
    try {
      if (execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() !== 'false') return null; // shallow clone: dates would be wrong
      return execFileSync('git', ['log', '-1', '--format=%cs', '--', ...paths], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null;
    } catch { return null; }
  };
  const catalogueDate = gitDate('src/data/products.json', 'public/products');
  const blogDate = gitDate('src/data/blog.js');
  const siteDate = gitDate('src', 'public', 'index.html');
  const lastmodFor = (r) => (r.kind === 'home' || r.kind === 'nepal' ? siteDate : r.kind === 'blog' || r.kind === 'blog-post' ? (blogDate || siteDate) : catalogueDate);
  const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const urls = routes.map((r) => {
    const lm = lastmodFor(r);
    const img = r.kind === 'product' && r.product.image ? `\n    <image:image><image:loc>${xml(absUrl(r.product.image))}</image:loc></image:image>` : '';
    return `  <url>\n    <loc>${xml(pageUrl(r.path))}</loc>${lm ? `\n    <lastmod>${lm}</lastmod>` : ''}${img}\n  </url>`;
  });
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`);
  say(`prerender: wrote sitemap.xml (${routes.length} URLs, host ${SITE_URL || '(none)'})`);
  if (!products.length) say('prerender: catalogue is empty, only the home page and /products were generated.');
} finally {
  fs.rmSync(ssrOut, { recursive: true, force: true });
}
