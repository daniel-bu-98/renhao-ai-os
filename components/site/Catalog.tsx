import { notFound } from "next/navigation";
import type { Entry } from "@/content/work";
import SiteFrame from "./SiteFrame";
import { WorkGrid } from "./Work";

// Only the catalog uses the website shell. Its sibling tools own their layout.
export default function Catalog({ title, entries }: { title: string; entries: Entry[] }) {
  if (!entries.length) notFound();
  return (
    <SiteFrame>
      <main className="wrap catalog">
        <h1>{title}</h1>
        <WorkGrid entries={entries} catalog />
      </main>
    </SiteFrame>
  );
}
