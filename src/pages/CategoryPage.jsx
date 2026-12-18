import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { categories } from '../data/products';
import { categorySlug } from '../utils/categorySlug';
import Collection from '../sections/Collection';
import { homeCrumb, productsCrumb, categoryCrumb, categoryIntro } from '../seo/meta';
import { trackCategoryView } from '../utils/analytics';

export default function CategoryPage() {
  const { categorySlug: slug } = useParams();
  const category = categories.find((c) => categorySlug(c) === slug);

  useEffect(() => { if (category) trackCategoryView(category); }, [category]);

  if (!category) {
    return (
      <section className="wrap sec">
        <h1>Category not found</h1>
        <p><Link to="/products">Browse all products</Link> or <Link to="/">go to the home page</Link>.</p>
      </section>
    );
  }
  return <Collection initialCategory={category} intro={categoryIntro(category)} trail={[homeCrumb, productsCrumb, categoryCrumb(category)]} />;
}
