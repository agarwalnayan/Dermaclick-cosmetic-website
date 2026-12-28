// Public client details are kept in one place; optional links stay hidden when unset.
export const site = {
  name: 'Dermaclick',
  url: 'https://www.dermaclick.co.in',
  whatsapp: '918653562768',
  phone: '+918653562768',
  nepalPhone: '+9779717327526', // Nepal contact line, shown publicly alongside the India number
  email: '',
  // Nepal distributor (not the brand's legal entity/registered address; no street/ward number provided, so none is invented).
  nepalDistributor: {
    name: 'NSBS Traders',
    locality: 'Urlabari',
    region: 'Morang',
    country: 'Nepal',
  },
  socials: { instagram: '', facebook: 'https://www.facebook.com/people/Dermaclick/61578540052878/' },
  ga4Id: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GA_MEASUREMENT_ID) || '',
  // Google Search Console verification token (from the "HTML tag" verification method). Empty = tag not rendered.
  googleVerification: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_SITE_VERIFICATION) || '',
  gtmId: '',
  adsConversionId: '', // Google Ads Conversion ID (e.g., AW-123456789)
  adsConversionLabel: '', // Google Ads Conversion Label (e.g., AbcDefGhIjKlMnOpQrStUv)
};
export const distributorLine = () =>
  [site.nepalDistributor?.name, site.nepalDistributor?.locality, site.nepalDistributor?.region, site.nepalDistributor?.country].filter(Boolean).join(', ');
export const waLink = (t = "Hello Dermaclick, I'd like to enquire.") =>
  site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t)}` : '#contact';
export const telLink = () => (site.phone ? `tel:${site.phone}` : '#contact');
export const telLinkNepal = () => (site.nepalPhone ? `tel:${site.nepalPhone}` : telLink());
