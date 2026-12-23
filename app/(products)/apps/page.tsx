import { products } from "@/content/products";
import { siteMetadata } from "@/config/site";
import ProductShelf from "./ProductShelf";

export const metadata = siteMetadata("/apps", "产品中心｜App Shelf", "学习工具与在线游戏。", {
  image: "/apps/share.jpg",
});

export default function ProductsPage() {
  return <ProductShelf products={products} />;
}
