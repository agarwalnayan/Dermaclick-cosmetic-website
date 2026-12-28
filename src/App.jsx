import { Routes, Route, Link, useLocation } from 'react-router-dom'; import { useEffect, lazy, Suspense, useRef } from 'react';
import Navbar from './sections/Navbar'; import Footer from './sections/Footer'; import Home from './pages/Home'; import ProductDetail from './pages/ProductDetail'; import CategoryPage from './pages/CategoryPage';
import ProductsPage from './pages/ProductsPage'; import BlogPage from './pages/BlogPage'; import BlogPostPage from './pages/BlogPostPage'; import NepalPage from './pages/NepalPage';
import { useRouteSeo } from './hooks/useSeo';
import { WhatsAppCta, CallCta } from './components/Cta';
import { trackPageView, trackTimeOnPage } from './utils/analytics';
const LocalAdmin = import.meta.env.DEV ? lazy(() => import('./pages/LocalAdmin')) : null; // dev-only, excluded from production build
function NotFound() {
  return <section className="wrap sec"><h1>Page not found</h1><p>We could not find that page. <Link to="/products">Browse all products</Link> or <Link to="/">go to the home page</Link>.</p></section>;
}
export default function App() {
  const { hash, pathname } = useLocation();
  useRouteSeo(pathname); // declared before the page-view effect below so GA reads the updated document.title
  const pageStartTimeRef = useRef(Date.now());
  const previousPathRef = useRef(pathname);
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'instant' });
      }
    }
  }, [hash]);
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  useEffect(() => {
    // Track page view on route changes (exclude LocalAdmin)
    if (!(import.meta.env.DEV && pathname.startsWith('/local-admin'))) {
      const title = document.title;
      trackPageView(pathname, title);
    }
  }, [pathname]);
  useEffect(() => {
    // Track time on previous page when navigating away
    if (previousPathRef.current !== pathname) {
      const timeOnPage = Date.now() - pageStartTimeRef.current;
      if (timeOnPage > 1000) { // Only track if spent more than 1 second
        trackTimeOnPage(timeOnPage, previousPathRef.current);
      }
      pageStartTimeRef.current = Date.now();
      previousPathRef.current = pathname;
    }
  }, [pathname]);
  if (import.meta.env.DEV && LocalAdmin && pathname.startsWith('/local-admin')) return <Suspense fallback={null}><LocalAdmin /></Suspense>;
  return (<>
    <div className="site-frame">
      <a className="skip" href="#main">Skip to content</a><Navbar />
      <main id="main"><Routes><Route path="/" element={<Home />} /><Route path="/nepal" element={<NepalPage />} /><Route path="/products" element={<ProductsPage />} /><Route path="/category/:categorySlug" element={<CategoryPage />} /><Route path="/products/:slug" element={<ProductDetail />} /><Route path="/blog" element={<BlogPage />} /><Route path="/blog/:slug" element={<BlogPostPage />} /><Route path="*" element={<NotFound />} /></Routes></main>
      <Footer />
    </div>
  </>);
}
