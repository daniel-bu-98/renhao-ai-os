import Image from "next/image";
import Surface from "@/components/site/Surface";
import { shelf } from "@/config/navigation";
import { products } from "@/content/products";
import { siteMetadata } from "@/config/site";
import ProductShelf from "./ProductShelf";

export const metadata = siteMetadata("/apps", "产品中心｜App Shelf", "学习工具与在线游戏。", {
  image: "/apps/share.jpg",
});

export default function ProductsPage() {
  const shortcuts = products.flatMap(({ href, title }) => href ? [{ href, label: title }] : []);
  return (
    <Surface section={shelf} shortcuts={shortcuts}
      brand={<><Image src="/apps.svg" alt="" width={26} height={26} />App Shelf</>}>
      <ProductShelf products={products} />
    </Surface>
  );
}
