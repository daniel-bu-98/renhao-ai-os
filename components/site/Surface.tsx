"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import type { DirectoryEntry, NavLink, Section } from "@/config/navigation";
import { read, subscribe, write } from "@/lib/browser-storage";
import { switchLanguage, useEnglish } from "./language";
import ModuleDrawer, { useDirectory } from "./ModuleDrawer";
import styles from "./surface.module.css";

type Props = {
  section: Section;
  directory?: readonly DirectoryEntry[];
  shortcuts?: readonly NavLink[];
  bilingual?: boolean;
  brand: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
};

const savedTheme = () => read("localStorage", "appearance") === "dark";

export default function Surface({ brand, actions, children, section, directory, shortcuts, bilingual }: Props) {
  const path = usePathname();
  const entries = useDirectory(directory);
  const preferEnglish = useEnglish();
  const english = !!bilingual && preferEnglish;
  const modules = entries.map(({ href, label, icon, english }) => ({ href, icon, label: preferEnglish ? english : label }));
  const home = modules.find(entry => entry.icon === "person");
  const personalNav = home && (directory || section.icon === "contact");
  const brandHref = home && section.icon !== "lab" && bilingual ? home.href : section.href;
  const dark = useSyncExternalStore(subscribe, savedTheme, () => false);
  const themeLabel = english ? (dark ? "Switch to light mode" : "Switch to dark mode") : (dark ? "切换到浅色模式" : "切换到深色模式");
  function switchTheme() {
    write("localStorage", "appearance", dark ? "light" : "dark");
  }

  return (
    <div className={styles.surface} id="top" data-dark={dark} lang={english ? "en" : "zh-CN"}>
      <header className={styles.header}>
        <div className={styles.bar} data-home={!!directory}>
          <ModuleDrawer section={section} shortcuts={shortcuts} modules={modules} home={!!directory} english={english} />
          <Link className={styles.brand} prefetch={false} href={path === brandHref ? "#top" : brandHref}>
            {brand}
          </Link>
          {actions}
          {personalNav && (
            <nav className={styles.sections} aria-label={english ? "Explore" : "个人空间"}>
              {modules.filter(entry => entry !== home).map(({ href, label, icon }) => icon === "apps"
                ? <a key={href} href={href}>{label}</a>
                : <Link key={href} href={href} prefetch={false} aria-current={path === href ? "page" : undefined}>{label}</Link>
              )}
            </nav>
          )}
          {bilingual && (
            <button className={styles.language} lang={english ? "zh-CN" : "en"} onClick={switchLanguage}
              title={english ? "切换到中文" : "Switch to English"} aria-label={english ? "切换到中文" : "Switch to English"}>
              {english ? "中文" : "EN"}
            </button>
          )}
          <button className={styles.appearance} title={themeLabel} aria-label={themeLabel} onClick={switchTheme}>
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      {children}
    </div>
  );
}
