"use client";

import { useSyncExternalStore } from "react";
import { read, subscribe, write } from "@/lib/browser-storage";

const key = "personal-language";
const inEnglish = () => read("localStorage", key) !== "zh";

export function useEnglish() {
  return useSyncExternalStore(subscribe, inEnglish, () => true);
}

export function switchLanguage() {
  write("localStorage", key, inEnglish() ? "zh" : "en");
}
