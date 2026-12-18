import React from 'react'; import { createRoot, hydrateRoot } from 'react-dom/client'; import { BrowserRouter } from 'react-router-dom';
import App from './App'; import { initAnalytics } from './utils/analytics'; import './styles.css';
initAnalytics();
const root = document.getElementById('root');
const app = <React.StrictMode><BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></BrowserRouter></React.StrictMode>;
// Every route is prerendered to static HTML (scripts/prerender.mjs), so hydrate it. The shared 404 shell is served at
// arbitrary URLs and `npm run dev` has no prerendered markup, so those mount fresh instead of hydrating.
if (root.firstElementChild && root.dataset.ssr !== '404') hydrateRoot(root, app); else createRoot(root).render(app);
