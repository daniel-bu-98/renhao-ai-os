import Image from "next/image";
import Surface from "@/components/site/Surface";
import { shelf } from "@/config/navigation";
import { products, tuneIn } from "@/content/products";
import { siteMetadata } from "@/config/site";
import ProductShelf from "./ProductShelf";
import CampusAudio from "./CampusAudio";
import styles from "./preview.module.css";

const preview = products.length === 1 && products[0] === tuneIn && !tuneIn.href;

export const metadata = preview
  ? siteMetadata("/apps", `${tuneIn.title}｜${tuneIn.subtitle}`, "在生活里听懂英语，也接得上话。试听 Tune In 的校园故事。", { image: tuneIn.cover })
  : siteMetadata("/apps", "产品中心｜App Shelf", "探索产品与应用。", { image: "/apps/share.jpg" });

export default function ProductsPage() {
  const shortcuts = products.flatMap(({ href, title }) => href ? [{ href, label: title }] : []);
  return (
    <Surface section={shelf} shortcuts={shortcuts}
      brand={<><Image src="/apps.svg" alt="" width={26} height={26} />{shelf.label}</>}>
      {preview ? (
        <main className={styles.preview}>
          <div className={styles.story}>
            <p className={styles.kicker}>{tuneIn.subtitle} · 即将推出</p>
            <h1 lang="en">{tuneIn.title}</h1>
            <p>刚下课，一位交换生指着校门叫住了你。<br />他想问什么？</p>
            <CampusAudio />
          </div>
          <Image className={styles.skyline} src="/apps/tune-in-shanghai.webp" width={2880} height={600} alt="" sizes="(max-width: 700px) 1050px, 100vw" />
        </main>
      ) : <ProductShelf products={products} />}
    </Surface>
  );
}
