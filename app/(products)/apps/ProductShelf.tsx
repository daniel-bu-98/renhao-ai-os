"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Clock3, LayoutGrid, List } from "lucide-react";
import type { Product } from "@/content/products";
import styles from "./shelf.module.css";

function ProductPreview({ product, list, first }: { product: Product; list: boolean; first: boolean }) {
  const preview = (
    <>
      <Image width={1280} height={768} alt="" src={product.cover} className={styles.cover}
        loading={first ? "eager" : "lazy"}
        sizes={list ? "(max-width: 660px) 23vw, 148px" : "(max-width: 660px) 94vw, (max-width: 1254px) 44vw, 538px"} />
      <div className={styles.caption}>
        <div><h2>{product.title}</h2><p lang="en">{product.subtitle}</p></div>
        {product.href ? <span className={styles.open}>打开<ArrowUpRight size={15} /></span> : <span><Clock3 size={15} />筹备中</span>}
      </div>
    </>
  );
  return product.href ? (
    <Link href={product.href} prefetch={false} className={styles.item}>{preview}</Link>
  ) : (
    <article className={styles.item}>{preview}</article>
  );
}

export default function ProductShelf({ products }: { products: Product[] }) {
  const [category, setCategory] = useState("全部");
  const [list, setList] = useState(false);
  const categories = ["全部", ...new Set(products.map(product => product.category))];
  const visible = products.filter(product => category === "全部" || category === product.category);

  return (
    <main className={styles.shelf}>
      <div className={styles.wrap}>
        <h1>产品中心</h1>
        {products.length === 0 ? <p>暂无公开产品。</p> : (
          <>
            <div className={styles.toolbar}>
              <div className={styles.categories} role="group" aria-label="产品分类">
                {categories.map(label => (
                  <button key={label} aria-pressed={category === label} onClick={() => setCategory(label)}>{label}</button>
                ))}
              </div>
              <div className={styles.views} role="group" aria-label="显示方式">
                <button aria-label="网格视图" title="网格视图" aria-pressed={!list} onClick={() => setList(false)}><LayoutGrid /></button>
                <button aria-label="列表视图" title="列表视图" aria-pressed={list} onClick={() => setList(true)}><List /></button>
              </div>
            </div>
            <section className={list ? styles.list : styles.grid} aria-label="产品" aria-live="polite">
              {visible.map((product, i) => <ProductPreview key={product.cover} product={product} list={list} first={i === 0} />)}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
