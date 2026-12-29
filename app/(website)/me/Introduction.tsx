"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useEnglish } from "@/components/site/language";
import Terrain from "./Terrain";

export default function Introduction() {
  const english = useEnglish();
  const router = useRouter();
  useEffect(() => {
    // Keep existing bookmarks to the former contact footer working.
    const followContact = () => { if (location.hash === "#contact") router.replace("/contact"); };
    followContact();
    window.addEventListener("hashchange", followContact);
    return () => window.removeEventListener("hashchange", followContact);
  }, [router]);

  return (
    <main className="hero">
      <Terrain english={english} />
      <div className="wrap intro">
        <span className="byline">{english ? "Renhao Bu" : "卜仁豪"}</span>
        <h1>{english ? "The world is still unfolding" : "世界，仍在展开"}<span>{english ? "." : "。"}</span></h1>
        <p>{english ? "Building AI products for everyday life." : "用 AI，创造新的生活与工作方式。"}</p>
      </div>
    </main>
  );
}
