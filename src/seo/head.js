// Turns a meta object (see meta.js) into <head> tags. Server: returns a string for the prerenderer to inject.
// Browser: replaces the previously injected tags on client-side navigation. Every managed tag carries data-seo.
import { pageUrl } from './meta';
import { site } from '../config/site';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

export function renderHeadTags(meta) {
  const tags = [];
  const name = (n, v) => v != null && v !== '' && tags.push(`<meta name="${n}" content="${esc(v)}" data-seo>`);
  const prop = (n, v) => v != null && v !== '' && tags.push(`<meta property="${n}" content="${esc(v)}" data-seo>`);
  const indexable = !/noindex/i.test(meta.robots || '');

  name('description', meta.description);
  name('robots', meta.robots);
  // Search Console ownership verification (HTML-tag method): rendered on every page, including the 404 shell.
  name('google-site-verification', site.googleVerification);
  if (indexable && meta.path != null) {
    const url = pageUrl(meta.path);
    tags.push(`<link rel="canonical" href="${esc(url)}" data-seo>`);
    // One URL serves English-language visitors in both Nepal and India: a self-referencing language hreflang plus
    // x-default is valid. Separate en-NP / en-IN entries would need separate regional URLs, which do not exist.
    tags.push(`<link rel="alternate" hreflang="en" href="${esc(url)}" data-seo>`);
    tags.push(`<link rel="alternate" hreflang="x-default" href="${esc(url)}" data-seo>`);
    prop('og:url', url);
  }
  prop('og:type', 'website');
  prop('og:site_name', 'Dermaclick');
  prop('og:title', meta.title);
  prop('og:description', meta.description);
  prop('og:locale', 'en_NP');
  prop('og:locale:alternate', 'en_IN');
  if (meta.og?.image) {
    prop('og:image', meta.og.image);
    prop('og:image:width', meta.og.imageWidth);
    prop('og:image:height', meta.og.imageHeight);
    prop('og:image:alt', meta.og.imageAlt);
    name('twitter:card', 'summary_large_image');
    name('twitter:image', meta.og.image);
    name('twitter:image:alt', meta.og.imageAlt);
  } else {
    name('twitter:card', 'summary');
  }
  name('twitter:title', meta.title);
  name('twitter:description', meta.description);
  if (meta.preloadImage) tags.push(`<link rel="preload" as="image" href="${esc(meta.preloadImage)}" fetchpriority="high" data-seo>`);
  if (meta.schema) tags.push(`<script type="application/ld+json" data-seo>${jsonLd(meta.schema)}</script>`);
  return tags.join('\n');
}

export function applyHead(meta) {
  if (typeof document === 'undefined') return;
  document.title = meta.title;
  document.head.querySelectorAll('[data-seo]').forEach((node) => node.remove());
  const tpl = document.createElement('template');
  tpl.innerHTML = renderHeadTags(meta);
  document.head.append(...tpl.content.children);
}
