import { navigation } from "@/config/navigation";
import { SiteHeader, SiteFooter } from "./SiteChrome";
import "./site.css";

export default function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell" id="top">
      <SiteHeader links={navigation} />
      {children}
      <SiteFooter />
    </div>
  );
}
