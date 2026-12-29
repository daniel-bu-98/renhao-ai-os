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
        <h1>{english ? "Renhao Bu" : "卜仁豪"}<span>.</span></h1>
        <p>{english ? "What comes next?" : "接下来，会是什么？"}</p>
      </div>
    </main>
  );
}
