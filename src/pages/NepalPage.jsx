import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { WhatsAppCta, CallCta } from '../components/Cta';
import { products, categories } from '../data/products';
import { blogPosts } from '../data/blog';
import { deliveryCities, nepalFaqs } from '../data/content';
import { distributorLine } from '../config/site';
import { homeCrumb, nepalCrumb } from '../seo/meta';
import { inCategory, humanList } from '../utils/catalogueViews';
import { categorySlug } from '../utils/categorySlug';

// /nepal — dedicated local landing page for Nepal searches. All product/category/guide data comes from the live
// catalogue and blog so links and copy never drift. Ordering, delivery and distributor details follow the same
// facts stated on the home page and FAQ; no prices, payment claims or medical promises are made here.
export default function NepalPage() {
  const guides = blogPosts.slice(0, 5);

  return (
    <section className="sec nepal-page">
      <div className="wrap">
        <Breadcrumbs trail={[homeCrumb, nepalCrumb]} />
        <header className="collection-heading blog-head">
          <p className="eyebrow">Nepal</p>
          <h1>Skincare &amp; Haircare in Nepal</h1>
          <p className="lead">
            Dermaclick brings face care, serums, sun care and hair care together in one range, delivered across Nepal
            including {deliveryCities}. Browse the products below and enquire directly on WhatsApp or by phone.
          </p>
        </header>

        <div className="nepal-features">
          <div className="nepal-feature">
            <h2>Order on WhatsApp or by phone</h2>
            <p>
              Tell us which products you want and we will confirm availability. This website does not take online
              payments or list prices.
            </p>
          </div>
          <div className="nepal-feature">
            <h2>Delivered across Nepal</h2>
            <p>
              Dermaclick delivers throughout Nepal, not only in the major cities. Message us with your location and
              the products you want to arrange delivery.
            </p>
          </div>
          <div className="nepal-feature">
            <h2>Nepal distributor</h2>
            <p>
              Dermaclick products are distributed in Nepal by {distributorLine()}. Product enquiries are handled on
              WhatsApp or by phone.
            </p>
          </div>
        </div>

        {categories.length > 0 && (
          <section className="nepal-range" aria-labelledby="nepal-range-title">
            <h2 id="nepal-range-title">Skincare and haircare range in Nepal</h2>
            <div className="nepal-range-grid">
              {categories.map((category) => {
                const items = inCategory(category);
                return (
                  <article key={category} className="blog-card">
                    <h3><Link to={`/category/${categorySlug(category)}`}>{category}</Link></h3>
                    <p className="blog-card-desc">
                      {items.length} {items.length === 1 ? 'product' : 'products'}: {humanList(items.map((p) => p.name))}.
                    </p>
                    <p className="blog-card-more">
                      <Link to={`/category/${categorySlug(category)}`}>View {category} →</Link>
                    </p>
                  </article>
                );
              })}
            </div>
            <p className="nepal-links">
              Browse all {products.length} products: <Link to="/products">Dermaclick products</Link>
            </p>
          </section>
        )}

        <section className="nepal-guides" aria-labelledby="nepal-guides-title">
          <h2 id="nepal-guides-title">Skincare guides for Nepal</h2>
          <p>Plain-language guides on sunscreen, serums, cleansing and routines for Nepal&apos;s weather and altitude.</p>
          <ul className="blog-products">
            {guides.map((post) => (
              <li key={post.slug}>
                <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                <span>{post.description}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="nepal-faqs" aria-labelledby="nepal-faqs-title">
          <h2 id="nepal-faqs-title">Nepal product questions</h2>
          <div className="faq">
            {nepalFaqs.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
        </section>

        <div className="blog-cta">
          <p>Ready to order or need help choosing? Message us on WhatsApp with the products you want.</p>
          <div className="row">
            <WhatsAppCta location="nepal-page" variant="solid">Enquire on WhatsApp</WhatsAppCta>
            <CallCta location="nepal-page" variant="line" />
          </div>
        </div>
      </div>
    </section>
  );
}
