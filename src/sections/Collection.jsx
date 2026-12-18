import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { products, categories } from '../data/products';
import ProductCard from '../components/ProductCard';
import { useReveal } from '../hooks/useReveal';
import { useRevealGrid } from '../hooks/useRevealGrid';
import { categoryId } from '../utils/categoryId';
import { categorySlug } from '../utils/categorySlug';
import Breadcrumbs from '../components/Breadcrumbs';


export default function Collection({ initialCategory, intro, trail }) {
  const [cat, setCat] = useState(initialCategory || 'All');
  const ref = useReveal();
  const gridRef = useRevealGrid();
  const { hash } = useLocation();

  useEffect(() => {
    if (initialCategory) {
      setCat(initialCategory);
    }
  }, [initialCategory]);

  useEffect(() => {
    const selected = categories.find((category) => `#${categoryId(category)}` === hash);
    if (selected) setCat(selected);
  }, [hash]);

  useEffect(() => {
    const handleFilter = (e) => {
      setCat(e.detail);
      setTimeout(() => {
        document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    };
    window.addEventListener('filterCategory', handleFilter);
    return () => window.removeEventListener('filterCategory', handleFilter);
  }, []);

  const list = cat === 'All' ? products : products.filter((p) => p.category?.trim() === cat);

  return (
    <section id="products" className="sec collection-section">
      <div className="wrap reveal" ref={ref}>
        {trail && <Breadcrumbs trail={trail} />}
        <div className="collection-heading">
          <div>
            <p className="eyebrow">Product Range</p>
            <h1>{initialCategory ? `${initialCategory} Products` : 'The Complete Collection'}</h1>
          </div>
          <p className="lead">{intro || "Explore Dermaclick's thoughtfully formulated skincare and haircare products, delivered across Nepal."}</p>
        </div>
        {products.length > 0 && (
          <div className="collection-controls">
            <div className="chips" role="group" aria-label="Filter by category">
              {['All', ...categories].map((c) => (
                <button
                  id={c === 'All' ? undefined : categoryId(c)}
                  key={c}
                  className={c === cat ? 'on' : ''}
                  aria-pressed={c === cat}
                  onClick={() => setCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <span className="collection-count" aria-live="polite">
              {list.length} {list.length === 1 ? 'product' : 'products'}
            </span>
          </div>
        )}
        {products.length > 0 ? (
          <div className="pgrid reveal-grid" ref={gridRef}>
            {list.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        ) : (
          <p className="collection-empty">
            For product information, <a href="/#contact">get in touch</a> with the Dermaclick team.
          </p>
        )}
        {products.length > 0 && (
          <nav className="collection-more" aria-label="Browse by category">
            <Link to="/products">All products</Link>
            {categories.filter((c) => c !== initialCategory).map((c) => <Link key={c} to={`/category/${categorySlug(c)}`}>{c}</Link>)}
          </nav>
        )}
      </div>
    </section>
  );
}
