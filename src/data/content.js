import { products, categories } from './products';
import { humanList, inCategory } from '../utils/catalogueViews';
import { shortName } from '../seo/text';

// Cities named only as places Dermaclick delivers to (the brand delivers across Nepal; no store locations are claimed).
export const deliveryCities = 'Kathmandu, Pokhara, Lalitpur and Biratnagar';

// Short category blurbs (shown on the home page category tiles and reused for category page copy).
export const categoryBlurbs = {
  'Face Care': 'Daily essentials for cleansing, hydration, and brightening.',
  'Serum': 'Targeted treatments for specific skin concerns.',
  'Sun Care': 'Broad-spectrum protection for everyday sun safety.',
  'Hair Care': 'Nourishing formulations for hair health and styling.',
};

// Search-friendly names for the category pages' <title>. Falls back to "<Category> Products" for new categories.
export const categoryTerms = {
  'face-care': 'Face Care Products',
  'serum': 'Face Serum Products',
  'sun-care': 'Sunscreen & Sun Care Products',
  'hair-care': 'Hair Care Products',
};

const namesIn = (category) => humanList(inCategory(category).map((p) => shortName(p.name)));
const rangeSummary = () => humanList(categories.map((c) => `${c.toLowerCase()} (${inCategory(c).length})`));

// Visible FAQ and the FAQPage structured data share this one list, so the markup always matches the page.
// No prices, shipping terms, reviews or efficacy claims appear here: only what the catalogue and the business model state.
export const faqs = [
  { q: 'How do I place an order?', a: 'Contact us on WhatsApp or phone with the products you want and we will guide you.' },
  { q: 'Can I get help choosing a product?', a: 'Yes. Tell us what you are looking for and our team will suggest options.' },
  { q: 'Do you offer bulk or retail enquiries?', a: 'Yes. Send us an enquiry with your requirements.' },
  { q: 'Is Dermaclick available in Nepal?', a: `Yes. Dermaclick delivers across Nepal, including ${deliveryCities}. Message us on WhatsApp to confirm availability for the products you want.` },
  { q: 'How can I buy Dermaclick products in Nepal?', a: 'This website does not take online payments or list prices. Message us on WhatsApp or call us with the products you want, and we will confirm availability and arrange delivery anywhere in Nepal.' },
  ...(products.length ? [{ q: 'Which products does Dermaclick offer?', a: `The range currently has ${products.length} products across ${rangeSummary()}. Each product page lists its size, key ingredients and what it is designed for.` }] : []),
  ...(categories.includes('Hair Care') ? [{ q: 'Does Dermaclick have haircare products?', a: `Yes. The Hair Care range includes ${namesIn('Hair Care')}.` }] : []),
  ...(categories.includes('Sun Care') ? [{ q: 'Does Dermaclick have sunscreen?', a: `Yes. The Sun Care range includes ${namesIn('Sun Care')}.` }] : []),
  { q: 'How do I know which Dermaclick product suits my skin or hair?', a: 'Each product page lists who it is designed for, as stated on the product packaging, along with its key ingredients. If you are unsure, message us on WhatsApp and our team will suggest options for your concern.' },
];
