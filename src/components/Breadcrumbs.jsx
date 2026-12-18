import { Link } from 'react-router-dom';
// Visible breadcrumb trail. Mirrors the BreadcrumbList structured data built from the same trail in src/seo/meta.js.
export default function Breadcrumbs({ trail }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {trail.map((t, i) => (
          <li key={t.path}>{i === trail.length - 1 ? <span aria-current="page">{t.name}</span> : <Link to={t.path}>{t.name}</Link>}</li>
        ))}
      </ol>
    </nav>
  );
}
