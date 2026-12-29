"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { read, subscribe, write } from "@/lib/browser-storage";
import ModuleDrawer, { type DrawerProps } from "./ModuleDrawer";
import styles from "./surface.module.css";

type Props = DrawerProps & {
  brand: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
};

const savedTheme = () => read("localStorage", "appearance") === "dark";

export default function Surface({ brand, actions, children, ...drawer }: Props) {
  const path = usePathname();
  const dark = useSyncExternalStore(subscribe, savedTheme, () => false);
  const themeLabel = dark ? "切换到浅色模式" : "切换到深色模式";
  function switchTheme() {
    write("localStorage", "appearance", dark ? "light" : "dark");
  }

  return (
    <div className={styles.surface} id="top" data-dark={dark}>
      <header className={styles.header}>
        <div className={styles.bar}>
          <ModuleDrawer {...drawer} />
          <Link className={styles.brand} prefetch={false} href={path === drawer.section.href ? "#top" : drawer.section.href}>
            {brand}
          </Link>
          {actions}
          <button className={styles.appearance} title={themeLabel} aria-label={themeLabel} onClick={switchTheme}>
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      {children}
    </div>
  );
}
