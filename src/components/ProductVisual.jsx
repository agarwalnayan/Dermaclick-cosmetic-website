import { useState } from 'react';
import logo from '../assets/logo/logo-sm.webp';
// Shows the complete product photograph (never cropped; framing is done by the parent container).
// `decorative` is for images that sit beside text that already names the product.
// `useThumbnail` will use the thumbnail image if available (for collection cards).
export default function ProductVisual({ p, eager, priority, decorative, useThumbnail }) {
  const [failed, setFailed] = useState(false); // a missing/broken image falls back to the logo placeholder
  const imageSrc = useThumbnail && p.thumbnail ? p.thumbnail : p.image;
  if (imageSrc && !failed) {
    const alt = decorative ? '' : `${p.name}${p.size ? `, ${p.size}` : ''} - ${p.category} by Dermaclick`;
    // `priority` marks the page's main (LCP) image; everything else stays lazy so it cannot compete with it.
    return <img src={imageSrc} alt={alt} loading={eager ? 'eager' : 'lazy'} {...(priority ? { fetchpriority: 'high' } : {})} decoding="async" width="900" height="900" onError={() => setFailed(true)} />;
  }
  return (<div className="ph" role="img" aria-label={`${p.name}: product image unavailable`}><img src={logo} alt="Dermaclick Logo" width="90" height="71" loading="lazy" /></div>);
}