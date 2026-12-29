// Some private browsers allow reads but reject writes. Keep this tab usable in either case.
type Area = "sessionStorage" | "localStorage";
const memory = new Map<string, string | null>();

export function read(area: Area, key: string) {
  const id = `${area}:${key}`;
  if (memory.has(id)) return memory.get(id) ?? null;
  try { return window[area].getItem(key); } catch { return null; }
}

export function write(area: Area, key: string, value: string | null) {
  const id = `${area}:${key}`;
  try {
    if (value === null) window[area].removeItem(key);
    else window[area].setItem(key, value);
    memory.delete(id);
  } catch { memory.set(id, value); }
  window.dispatchEvent(new Event("site-storage"));
}

export function subscribe(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener("site-storage", change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener("site-storage", change);
  };
}
