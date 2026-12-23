import { ArrowUp, BookOpen, FlaskConical } from "lucide-react";
import Link from "next/link";
import "./site.css";

type FrameProps = {
  name: string;
  header: React.ReactNode;
  contact?: React.ReactNode;
  children: React.ReactNode;
};

export function SiteFrame({ name, header, contact, children }: FrameProps) {
  return (
    <div className="site-shell" id="top">
      {header}
      {children}
      <footer className="site-footer">
        <div className="wrap">
          {contact}
          <div className="colophon">
            <span>{name}</span>
            <a href="#top">回到顶部 <ArrowUp size={16} /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function Publication({ section, children }: { section: "blog" | "lab"; children: React.ReactNode }) {
  const name = section === "blog" ? "Writing" : "Lab";
  const header = (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link className="brand" href={`/${section}`}>
          {section === "blog" ? <BookOpen /> : <FlaskConical />} {name}
        </Link>
      </div>
    </header>
  );
  return <SiteFrame name={name} header={header}>{children}</SiteFrame>;
}
