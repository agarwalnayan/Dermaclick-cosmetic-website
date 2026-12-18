import Collection from '../sections/Collection';
import { homeCrumb, productsCrumb } from '../seo/meta';

// /products: the full catalogue in one crawlable page (every product is a real link).
export default function ProductsPage() {
  return <Collection trail={[homeCrumb, productsCrumb]} />;
}
