// Server entry used ONLY by scripts/prerender.mjs at build time (never shipped to the browser).
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';
import App from './App';

export const render = (url) => renderToString(<StaticRouter location={url}><App /></StaticRouter>);
export { metaForPath, listRoutes, absUrl, pageUrl } from './seo/meta';
export { renderHeadTags } from './seo/head';
export { products, categories } from './data/products';
