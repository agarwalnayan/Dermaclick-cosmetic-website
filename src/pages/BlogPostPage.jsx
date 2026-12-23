import { Link, useParams } from 'react-router-dom';
import { blogPosts, blogPostBySlug } from '../data/blog';
import { products, categories } from '../data/products';
import { categorySlug } from '../utils/categorySlug';
import Breadcrumbs from '../components/Breadcrumbs';
import { WhatsAppCta } from '../components/Cta';
import { homeCrumb, blogCrumb } from '../seo/meta';
import { dateLabel } from './BlogPage';

// /blog/:slug — a fully server-rendered guide: headings, product links drawn from the live catalogue,
// visible FAQs that mirror the FAQPage schema, and internal links to related guides.
export default function BlogPostPage() {
  const { slug } = useParams();
  const post = blogPostBySlug(slug);

  if (!post) {
    return (
      <section className="wrap sec">
        <h1>Guide not found</h1>
        <p>We could not find that guide. <Link to="/blog">Browse all guides</Link> or <Link to="/products">explore the products</Link>.</p>
      </section>
    );
  }

  const referenced = (post.products || [])
    .map((ref) => ({ ...ref, product: products.find((p) => p.slug === ref.slug) }))
    .filter((x) => x.product);
  // Category links resolve against the live catalogue too, so guides never link to a category page that does not exist.
  const browsable = (post.categories || [])
    .map((c) => categories.find((x) => categorySlug(x) === c.slug))
    .filter(Boolean)
    .map((c) => ({ slug: categorySlug(c), name: c }));
  const related = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 2);
  const waMsg = `Hello Dermaclick, I read your guide "${post.title}" and would like a suggestion.`;

  return (
    <section className="sec blog-post"><div className="wrap blog-post-wrap">
      <Breadcrumbs trail={[homeCrumb, blogCrumb, { name: post.title, path: `/blog/${post.slug}` }]} />
      <header className="blog-post-head">
        <p className="blog-card-meta"><span className="blog-card-tag">{post.section}</span><time dateTime={post.datePublished}>{dateLabel(post.datePublished)}</time></p>
        <h1>{post.title}</h1>
      </header>
      <div className="blog-body">
        {post.intro.map((para, i) => <p key={i} className={i === 0 ? 'lead' : undefined}>{para}</p>)}
        {post.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {(s.p || []).map((para, i) => <p key={i}>{para}</p>)}
            {s.list ? <ul>{s.list.map((li, i) => <li key={i}>{li}</li>)}</ul> : null}
          </section>
        ))}

        {referenced.length > 0 && (
          <section>
            <h2>Products in this guide</h2>
            <ul className="blog-products">
              {referenced.map(({ slug: productSlug, name, note, product }) => (
                <li key={productSlug}>
                  <Link to={`/products/${productSlug}`}>{name}</Link>
                  <span>{note || product.shortDescription || product.description}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {browsable.length > 0 && (
          <p className="blog-browse">Browse the range:{' '}
            {browsable.map((c, i) => (
              <span key={c.slug}>{i > 0 && ', '}<Link to={`/category/${c.slug}`}>{c.name}</Link></span>
            ))}
          </p>
        )}

        {(post.faqs || []).length > 0 && (
          <section className="blog-faqs">
            <h2>Frequently asked questions</h2>
            <dl>
              {post.faqs.map((f) => (
                <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>
              ))}
            </dl>
          </section>
        )}

        <div className="blog-cta">
          <p>Want a suggestion for your skin type? Message us on WhatsApp — we reply to every enquiry.</p>
          <WhatsAppCta location="blog-post" msg={waMsg} variant="solid">Ask on WhatsApp</WhatsAppCta>
        </div>

        {related.length > 0 && (
          <aside className="blog-related">
            <h2>Keep reading</h2>
            <ul>
              {related.map((r) => <li key={r.slug}><Link to={`/blog/${r.slug}`}>{r.title}</Link></li>)}
            </ul>
          </aside>
        )}
      </div>
    </div></section>
  );
}
