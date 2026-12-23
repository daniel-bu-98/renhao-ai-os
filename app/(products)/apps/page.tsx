import Catalog from "@/components/site/Catalog";
import { siteMetadata } from "@/config/site";
import { products } from "@/content/work";

export const metadata = siteMetadata("/apps", "产品｜BU Renhao", "BU Renhao 的独立产品。");

export default function ProductsPage() {
  return <Catalog title="产品" entries={products} />;
}
