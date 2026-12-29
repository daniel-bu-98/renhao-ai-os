import { ArrowUp, BookOpen, FlaskConical } from "lucide-react";
import { lab, writing, type NavLink } from "@/config/navigation";
import { articles, experiments } from "@/content/work";
import Surface from "./Surface";
import "./site.css";

type FrameProps = {
  name: string;
  contact?: React.ReactNode;
  children: React.ReactNode;
};

export function SiteFrame({ name, contact, children }: FrameProps) {
  return (
    <div className="site-shell">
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

type PublicationProps = {
  section: "blog" | "lab";
  chapters?: NavLink[];
  children: React.ReactNode;
};

export function Publication({ section, chapters, children }: PublicationProps) {
  const name = section === "blog" ? "Writing" : "Lab";
  const entries = section === "blog" ? articles : experiments;
  return (
    <Surface section={section === "blog" ? writing : lab}
      shortcuts={chapters ?? entries.map(({ href, title }) => ({ href, label: title }))}
      brand={<>{section === "blog" ? <BookOpen /> : <FlaskConical />} {name}</>}>
      <SiteFrame name={name}>{children}</SiteFrame>
    </Surface>
  );
}
