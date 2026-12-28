import { Link } from 'react-router-dom';
import Hero from '../sections/Hero';
import EnquiryBar from '../sections/EnquiryBar';
import BrandValues from '../sections/BrandValues';
import BrandPhilosophy from '../sections/BrandPhilosophy';
import BrandRange from '../sections/BrandRange';
import ProductSpotlight from '../sections/ProductSpotlight';
import { Faq, FinalCta } from '../sections/Sections';
import { WhatsAppCta } from '../components/Cta';
import { categories } from '../data/products';
import { deliveryCities } from '../data/content';
import { distributorLine } from '../config/site';
import { categorySlug } from '../utils/categorySlug';

// <title>, description, canonical, Open Graph and all JSON-LD for this page live in src/seo/meta.js (homeMeta).
export default function Home() {
  return (
    <>
      <Hero />
      <EnquiryBar />
      <BrandValues />
      <BrandRange />
      <ProductSpotlight />
      <BrandPhilosophy />
      <section className="wrap sec nepal-section" id="nepal" aria-labelledby="nepal-title">
        <div className="nepal-content">
          <h2 id="nepal-title">Dermaclick in Nepal</h2>
          <p className="lead">Skincare and haircare, delivered across Nepal</p>
          <p>Message us from anywhere in Nepal, including {deliveryCities}, and we will confirm availability and arrange delivery. Dermaclick products are distributed in Nepal by {distributorLine()}.</p>
          <div className="nepal-features">
            <div className="nepal-feature">
              <h3>Delivery across Nepal</h3>
              <p>Tell us which products you would like on WhatsApp or by phone. Dermaclick delivers throughout Nepal, not just in the major cities.</p>
            </div>
            <div className="nepal-feature">
              <h3>Skincare for face and sun</h3>
              <p>Face wash, cleanser, toner, moisturizer, serums and sunscreens, with key ingredients such as Niacinamide, Vitamin C and Kojic Acid listed on each product page.</p>
            </div>
            <div className="nepal-feature">
              <h3>Haircare with keratin and argan</h3>
              <p>Shampoos, hair masks and a hair serum featuring keratin and argan, with sizes and intended hair concerns stated per product.</p>
            </div>
            <div className="nepal-feature">
              <h3>Help choosing</h3>
              <p>Not sure where to start? Tell us your skin or hair concern and our team will suggest options from the range.</p>
            </div>
          </div>
          <p className="nepal-links">
            Browse: <Link to="/products">All products</Link>
            {categories.map((c) => <span key={c}> · <Link to={`/category/${categorySlug(c)}`}>{c}</Link></span>)}
            <span> · <Link to="/nepal">Skincare in Nepal</Link></span>
          </p>
          <div className="nepal-cta">
            <WhatsAppCta location="nepal" variant="gold">Enquire on WhatsApp</WhatsAppCta>
          </div>
        </div>
      </section>
      <Faq />
      <FinalCta />
    </>
  );
}
