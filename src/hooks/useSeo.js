import { useEffect } from 'react';
import { metaForPath } from '../seo/meta';
import { applyHead } from '../seo/head';

// Keeps <head> in step with the route during client-side navigation. The first paint of every URL already ships
// the correct head (see scripts/prerender.mjs); this only matters when the visitor moves between pages in the app.
export function useRouteSeo(pathname) {
  useEffect(() => { applyHead(metaForPath(pathname)); }, [pathname]);
}
