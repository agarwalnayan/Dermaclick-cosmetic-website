# Dermaclick
React + Vite product showcase. `npm install` -> `npm run dev` / `npm run build` (output `dist/`) / `npm test`.
Cloudflare Pages: build command `npm run build`, output directory `dist`.

**Products:** the live site shows `src/data/products.json` and images from `public/products/`. Edit products in `/local-admin` (dev only), export, then promote with `npm run catalogue:promote -- <export.json>`. Full steps, safety rules and recovery: [docs/CATALOGUE_WORKFLOW.md](docs/CATALOGUE_WORKFLOW.md). Other scripts: `npm run catalogue:audit`.

**SEO / rendering:** `npm run build` = `vite build` -> `scripts/prerender.mjs` (renders every route to static HTML with its own title, canonical, hreflang, Open Graph and JSON-LD, writes `404.html` and `sitemap.xml`) -> `scripts/check-seo.mjs` (fails the build on broken SEO invariants). Per-page SEO lives in `src/seo/meta.js`; product titles/descriptions come from `seoTitle`/`seoDescription` in `products.json`. No prices, offers, ratings or reviews are published anywhere. Run `npm run seo:check` after a build to re-inspect `dist/`.

**Blog / guides:** `/blog` and `/blog/<slug>` are prerendered guide pages with Article + FAQ schema, sourced from `src/data/blog.js` (plain data, no imports). Product references inside guides resolve against the live catalogue — removing a product from `products.json` automatically drops its link from guides. To add a guide: append a post object to `blogPosts` (slug, title, description 70–160 chars, datePublished, section, intro, sections, products, categories, faqs); routes, sitemap, schema and nav links follow automatically.

Replace later: contact + IDs in `src/config/site.js` (the domain `site.url` drives canonicals, the sitemap and robots; also update `public/robots.txt`); FAQs in `src/data/content.js`.
