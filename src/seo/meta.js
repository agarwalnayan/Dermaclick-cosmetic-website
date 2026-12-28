// Single source of truth for everything a search engine reads from <head>, per route.
// Used at build time (scripts/prerender.mjs, via entry-server.jsx) AND in the browser on client-side navigation
// (src/hooks/useSeo.js), so prerendered pages and SPA navigation can never disagree.
//
// Business rules honoured here: DermaClick is a brand-showcase site. There is NO Offer/price/availability,
// NO review or rating markup, and no invented address, store or shipping terms anywhere in this file.
// NSBS Traders is a Nepal distributor, not the legal entity, so it is shown on-page only and not emitted as the Organization's address.
import { site } from '../config/site';
import { products, categories } from '../data/products';
import { blogPosts } from '../data/blog';
import { faqs, nepalFaqs, deliveryCities, categoryTerms, categoryBlurbs } from '../data/content';
import { categorySlug } from '../utils/categorySlug';
import { inCategory, categoryCover, heroSlides, humanList } from '../utils/catalogueViews';
import { plain, fit, shortName, topIngredients } from './text';

export const origin = () => (site.url || (typeof window !== 'undefined' ? window.location.origin : '')).replace(/\/+$/, '');
export const absUrl = (path = '/') => (path === '/' ? `${origin()}/` : `${origin()}${path}`);
// Cloudflare Pages serves directory indexes at the trailing-slash URL (a bare /products 308s to /products/),
// so every page-level URL (canonical, hreflang, og:url, schema @ids, sitemap loc) uses that form. Assets keep absUrl.
export const pageUrl = (path = '/') => { const u = absUrl(path); return u.endsWith('/') ? u : `${u}/`; };
const asset = (src) => (src ? (/^https?:\/\//i.test(src) ? src : `${origin()}${src}`) : undefined);

export const ROBOTS_INDEX = 'index, follow, max-image-preview:large';
const BRAND = site.name; // "Dermaclick"
const DEFAULT_OG = { image: '/og-image.jpg', width: 1200, height: 630 };

/* ---------- reusable schema.org nodes (stable @ids so every page's graph links to the same entities) ---------- */
const ids = () => ({ org: `${origin()}/#organization`, brand: `${origin()}/#brand`, site: `${origin()}/#website` });

function organizationNode() {
  const i = ids();
  const sameAs = Object.values(site.socials || {}).filter(Boolean);
  const contactPoints = [
    ...(site.phone ? [{ '@type': 'ContactPoint', telephone: site.phone, contactType: 'customer service', availableLanguage: ['English'], areaServed: ['IN'] }] : []),
    ...(site.nepalPhone ? [{ '@type': 'ContactPoint', telephone: site.nepalPhone, contactType: 'customer service', availableLanguage: ['English'], areaServed: ['NP'] }] : []),
  ];
  return {
    '@type': 'Organization',
    '@id': i.org,
    name: BRAND,
    alternateName: 'DermaClick',
    url: absUrl('/'),
    logo: { '@type': 'ImageObject', url: `${origin()}/logo-256.png`, width: 256, height: 256 },
    description: 'Dermaclick is a skincare and haircare brand. The range covers face care, serums, sun care and hair care, with products delivered across Nepal.',
    brand: { '@id': i.brand },
    areaServed: [{ '@type': 'Country', name: 'Nepal' }, { '@type': 'Country', name: 'India' }],
    ...(site.email ? { email: site.email } : {}),
    ...(contactPoints.length ? { contactPoint: contactPoints } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}
const brandNode = () => ({ '@type': 'Brand', '@id': ids().brand, name: BRAND, url: absUrl('/'), logo: `${origin()}/logo-256.png` });
// The Nepal phone line serves Nepal enquiries and delivery is supported by the Nepal distributor.
const websiteNode = () => ({ '@type': 'WebSite', '@id': ids().site, url: absUrl('/'), name: BRAND, alternateName: 'DermaClick', inLanguage: 'en', publisher: { '@id': ids().org } });

function pageNode({ type = 'WebPage', path, name, description, about, image }) {
  const url = pageUrl(path);
  return {
    '@type': type, '@id': `${url}#webpage`, url, name, description, inLanguage: 'en',
    isPartOf: { '@id': ids().site },
    ...(about ? { about: { '@id': about } } : {}),
    ...(image ? { primaryImageOfPage: { '@type': 'ImageObject', url: image } } : {}),
    ...(path === '/' ? {} : { breadcrumb: { '@id': `${url}#breadcrumb` } }),
  };
}
function breadcrumbNode(path, trail) {
  return {
    '@type': 'BreadcrumbList', '@id': `${pageUrl(path)}#breadcrumb`,
    itemListElement: trail.map((t, idx) => ({ '@type': 'ListItem', position: idx + 1, name: t.name, item: pageUrl(t.path) })),
  };
}
const itemListNode = (path, name, list) => ({
  '@type': 'ItemList', '@id': `${pageUrl(path)}#list`, name, numberOfItems: list.length,
  itemListElement: list.map((p, idx) => ({ '@type': 'ListItem', position: idx + 1, url: pageUrl(`/products/${p.slug}`), name: p.name })),
});
const graph = (...nodes) => ({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) });

/* ---------- breadcrumb trails (also rendered visibly by <Breadcrumbs>) ---------- */
export const homeCrumb = { name: 'Home', path: '/' };
export const nepalCrumb = { name: 'Nepal', path: '/nepal' };
export const productsCrumb = { name: 'Products', path: '/products' };
export const blogCrumb = { name: 'Guides', path: '/blog' };
export const categoryCrumb = (category) => ({ name: category, path: `/category/${categorySlug(category)}` });

/* ---------- per-route meta ---------- */
const ogDefault = () => ({ image: absUrl(DEFAULT_OG.image).replace(/\/$/, ''), imageWidth: DEFAULT_OG.width, imageHeight: DEFAULT_OG.height, imageAlt: 'Dermaclick skincare and haircare' });

export function homeMeta() {
  const path = '/';
  const hero = heroSlides()[0];
  const title = 'Dermaclick Official Website | Skincare & Haircare in Nepal';
  const description = 'Official Dermaclick website: explore skincare and haircare products including face care, serums and sun care, delivered across Nepal. Enquire on WhatsApp.';
  return {
    kind: 'home', path, title, description, robots: ROBOTS_INDEX,
    og: ogDefault(),
    preloadImage: hero?.image ? asset(hero.image) : undefined,
    schema: graph(
      organizationNode(), brandNode(), websiteNode(),
      pageNode({ path, name: title, description, about: ids().org }),
      faqs.length ? { '@type': 'FAQPage', '@id': `${pageUrl(path)}#faq`, mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null,
    ),
  };
}

export function nepalMeta() {
  const path = '/nepal';
  const title = 'Skincare & Haircare in Nepal | Dermaclick';
  const description = fit(`Dermaclick skincare and haircare products are delivered across Nepal, including ${deliveryCities}. Browse the range and enquire on WhatsApp.`);
  const trail = [homeCrumb, nepalCrumb];
  const list = categories.map((category) => {
    const items = inCategory(category);
    return {
      '@type': 'ItemList', '@id': `${pageUrl(path)}#${categorySlug(category)}`, name: `${category} products in Nepal`,
      numberOfItems: items.length,
      itemListElement: items.map((p, idx) => ({ '@type': 'ListItem', position: idx + 1, url: pageUrl(`/products/${p.slug}`), name: p.name })),
    };
  });
  return {
    kind: 'nepal', path, title, description, robots: ROBOTS_INDEX,
    og: ogDefault(),
    schema: graph(
      organizationNode(), brandNode(), websiteNode(),
      pageNode({ type: 'CollectionPage', path, name: title, description }),
      breadcrumbNode(path, trail),
      ...list,
      nepalFaqs.length ? { '@type': 'FAQPage', '@id': `${pageUrl(path)}#faq`, mainEntity: nepalFaqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null,
    ),
  };
}

export function productsMeta() {
  const path = '/products';
  const title = 'All Dermaclick Products | Skincare & Haircare in Nepal';
  const description = fit(`Browse all ${products.length} Dermaclick products: ${humanList(categories.map((c) => c.toLowerCase()))}. Delivered across Nepal. Enquire on WhatsApp.`);
  const cover = products.find((p) => p.image);
  const trail = [homeCrumb, productsCrumb];
  return {
    kind: 'products', path, title, description, robots: ROBOTS_INDEX,
    og: cover?.image ? { image: asset(cover.image), imageAlt: `${cover.name} by Dermaclick` } : ogDefault(),
    schema: graph(
      organizationNode(), brandNode(), websiteNode(),
      pageNode({ type: 'CollectionPage', path, name: title, description }),
      { ...breadcrumbNode(path, trail) },
      itemListNode(path, 'Dermaclick products', products),
    ),
  };
}

export function categoryMeta(category) {
  const slug = categorySlug(category);
  const path = `/category/${slug}`;
  const list = inCategory(category);
  const term = categoryTerms[slug] || `${category} Products`;
  const title = `${term} in Nepal | ${BRAND}`;
  const sample = list.slice(0, 3).map((p) => shortName(p.name));
  const samples = list.length > sample.length ? `${sample.join(', ')} and more` : humanList(sample);
  const description = fit(`Explore ${list.length} Dermaclick ${category.toLowerCase()} ${list.length === 1 ? 'product' : 'products'}${samples ? `: ${samples}` : ''}. Delivered across Nepal. Enquire on WhatsApp.`);
  const cover = categoryCover(category);
  const trail = [homeCrumb, productsCrumb, categoryCrumb(category)];
  return {
    kind: 'category', path, title, description, robots: ROBOTS_INDEX,
    og: cover?.image ? { image: asset(cover.image), imageAlt: `${cover.name} by Dermaclick` } : ogDefault(),
    schema: graph(
      organizationNode(), brandNode(), websiteNode(),
      pageNode({ type: 'CollectionPage', path, name: title, description }),
      breadcrumbNode(path, trail),
      itemListNode(path, `${category} products`, list),
    ),
  };
}

export function productMeta(p) {
  const path = `/products/${p.slug}`;
  const url = pageUrl(path);
  const sizeText = p.size ? ` ${p.size}` : '';
  const title = plain(p.seoTitle) || `${p.name}${sizeText} | ${BRAND} \u2013 Skincare & Haircare in Nepal`;
  const description = plain(p.seoDescription) || fit(`${p.name}${sizeText}. ${p.shortDescription || p.description || ''} Delivered across Nepal.`);
  const images = [...new Set([p.image, p.thumbnail].filter(Boolean))].map(asset);
  const trail = [homeCrumb, productsCrumb, categoryCrumb(p.category), { name: p.name, path }];
  const suitable = (p.suitableFor || []).filter(Boolean);
  return {
    kind: 'product', path, title, description, robots: ROBOTS_INDEX,
    og: images.length ? { image: images[0], imageAlt: `${p.name}${sizeText ? `, ${p.size}` : ''} by Dermaclick` } : ogDefault(),
    preloadImage: images[0],
    schema: graph(
      organizationNode(), brandNode(), websiteNode(),
      pageNode({ type: 'ItemPage', path, name: title, description, about: `${url}#product`, image: images[0] }),
      // Brand-showcase Product: identity, description, images and attributes only. No offers, price, rating or review.
      {
        '@type': 'Product', '@id': `${url}#product`, url, name: p.name,
        ...(p.id ? { sku: p.id } : {}),
        category: p.category,
        brand: { '@id': ids().brand },
        description: plain(p.shortDescription || p.description),
        ...(images.length ? { image: images } : {}),
        ...(p.size ? { size: p.size } : {}),
        ...(suitable.length ? { additionalProperty: [{ '@type': 'PropertyValue', name: 'Suitable for', value: suitable.join(', ') }] } : {}),
        mainEntityOfPage: { '@id': `${url}#webpage` },
      },
      breadcrumbNode(path, trail),
    ),
  };
}

/* ---------- blog ---------- */
// Editorial guides live in src/data/blog.js. Each post is a crawlable static page with Article + FAQ schema,
// linked to the catalogue it references. No medical claims and no prices, consistent with the brand rules above.
const BLOG_OG = () => ogDefault();

function blogPostSchemaNodes(post, url) {
  return {
    '@type': 'Article', '@id': `${url}#article`, url,
    headline: post.title, description: post.description, inLanguage: 'en',
    datePublished: post.datePublished, ...(post.dateModified ? { dateModified: post.dateModified } : {}),
    image: BLOG_OG().image,
    articleSection: post.section,
    author: { '@id': ids().org },
    publisher: { '@id': ids().org },
    mainEntityOfPage: { '@id': `${url}#webpage` },
    isPartOf: { '@id': ids().site },
  };
}

export function blogMeta() {
  const path = '/blog';
  const title = 'Skincare Guides & Tips | Dermaclick Nepal';
  const description = fit(`Practical skincare and haircare guides from Dermaclick: sunscreen, vitamin C serums, oily-skin routines and more, written for Nepal. Enquire on WhatsApp.`);
  const list = {
    '@type': 'ItemList', '@id': `${pageUrl(path)}#list`, name: 'Dermaclick guides', numberOfItems: blogPosts.length,
    itemListElement: blogPosts.map((p, idx) => ({ '@type': 'ListItem', position: idx + 1, url: pageUrl(`/blog/${p.slug}`), name: p.title })),
  };
  return {
    kind: 'blog', path, title, description, robots: ROBOTS_INDEX,
    og: BLOG_OG(),
    schema: graph(
      organizationNode(), brandNode(), websiteNode(),
      pageNode({ type: 'CollectionPage', path, name: title, description }),
      breadcrumbNode(path, [homeCrumb, blogCrumb]),
      list,
    ),
  };
}

export function blogPostMeta(post) {
  const path = `/blog/${post.slug}`;
  const url = pageUrl(path);
  const title = `${post.title} | ${BRAND}`;
  const description = fit(post.description);
  const trail = [homeCrumb, blogCrumb, { name: post.title, path }];
  return {
    kind: 'blog-post', path, title, description, robots: ROBOTS_INDEX,
    og: BLOG_OG(),
    schema: graph(
      organizationNode(), brandNode(), websiteNode(),
      pageNode({ type: 'Article', path, name: title, description, about: `${url}#article` }),
      blogPostSchemaNodes(post, url),
      breadcrumbNode(path, trail),
      post.faqs?.length ? { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: post.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null,
    ),
  };
}

export const notFoundMeta = () => ({
  kind: 'notfound', path: null, title: `Page not found | ${BRAND}`,
  description: 'This page could not be found. Browse the Dermaclick skincare and haircare range.',
  robots: 'noindex, follow', og: null, schema: null,
});

// Pathname -> meta. Unknown paths and unknown slugs resolve to the noindex "not found" meta.
export function metaForPath(pathname) {
  const clean = (pathname || '/').split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (clean === '/') return homeMeta();
  if (clean === '/nepal') return nepalMeta();
  if (clean === '/products') return productsMeta();
  if (clean === '/blog') return blogMeta();
  let m = clean.match(/^\/blog\/([^/]+)$/);
  if (m) { const post = blogPosts.find((x) => x.slug === m[1]); return post ? blogPostMeta(post) : notFoundMeta(); }
  m = clean.match(/^\/category\/([^/]+)$/);
  if (m) { const c = categories.find((x) => categorySlug(x) === m[1]); return c ? categoryMeta(c) : notFoundMeta(); }
  m = clean.match(/^\/products\/([^/]+)$/);
  if (m) { const p = products.find((x) => x.slug === m[1]); return p ? productMeta(p) : notFoundMeta(); }
  return notFoundMeta();
}

// Every indexable URL, in sitemap order. The prerenderer, sitemap and checks all read this one list.
export function listRoutes() {
  return [
    { path: '/', kind: 'home' },
    { path: '/nepal', kind: 'nepal' },
    { path: '/products', kind: 'products' },
    ...categories.map((c) => ({ path: `/category/${categorySlug(c)}`, kind: 'category', category: c })),
    ...products.map((p) => ({ path: `/products/${p.slug}`, kind: 'product', product: p })),
    { path: '/blog', kind: 'blog' },
    ...blogPosts.map((p) => ({ path: `/blog/${p.slug}`, kind: 'blog-post', post: p })),
  ];
}

// Used by category pages for on-page copy that is derived from (never invented beyond) the catalogue.
export function categoryIntro(category) {
  const list = inCategory(category);
  const blurb = categoryBlurbs[category];
  const ingredients = topIngredients(list, 5);
  return [
    `${blurb ? `${blurb} ` : ''}Dermaclick ${category.toLowerCase()} includes ${humanList(list.map((p) => shortName(p.name)))}, delivered across Nepal.`,
    ingredients.length ? `Key ingredients across this range include ${humanList(ingredients)}.` : '',
    'Enquire on WhatsApp for availability.',
  ].filter(Boolean).join(' ');
}
