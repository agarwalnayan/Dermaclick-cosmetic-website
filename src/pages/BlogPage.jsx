import { Link } from 'react-router-dom';
import { blogPosts } from '../data/blog';
import Breadcrumbs from '../components/Breadcrumbs';
import { WhatsAppCta } from '../components/Cta';
import { homeCrumb, blogCrumb } from '../seo/meta';

// Deterministic date label (no locale/timezone drift between server render and hydration).
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const dateLabel = (iso) => {
  const [y, m, d] = String(iso).split('-').map(Number);
  return MONTHS[m - 1] ? `${d} ${MONTHS[m - 1]} ${y}` : iso;
};

// /blog: the guide index. Every card links to a fully prerendered guide page (see BlogPostPage).
export default function BlogPage() {
  return (
    <section className="sec blog-page"><div className="wrap">
      <Breadcrumbs trail={[homeCrumb, blogCrumb]} />
      <div className="collection-heading blog-head">
        <div><p className="eyebrow">Journal</p><h1>Skincare &amp; Haircare Guides</h1></div>
        <p className="lead">Plain-language guides from Dermaclick: how to read sunscreen labels, where a vitamin C serum fits, and routines that suit life in Nepal.</p>
      </div>
      <div className="blog-grid">
        {blogPosts.map((post) => (
          <article key={post.slug} className="blog-card">
            <p className="blog-card-meta"><span className="blog-card-tag">{post.section}</span><time dateTime={post.datePublished}>{dateLabel(post.datePublished)}</time></p>
            <h2><Link to={`/blog/${post.slug}`}>{post.title}</Link></h2>
            <p className="blog-card-desc">{post.description}</p>
            <p className="blog-card-more"><Link to={`/blog/${post.slug}`}>Read the guide →</Link></p>
          </article>
        ))}
      </div>
      <div className="blog-cta">
        <p>Unsure which products suit you? Tell us your skin type and concerns on WhatsApp and we will suggest options.</p>
        <WhatsAppCta location="blog-index" variant="solid">Ask on WhatsApp</WhatsAppCta>
      </div>
    </div></section>
  );
}
