import type { Metadata } from "next";

// Unlisted pages are still public unless the page enforces access control.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function ShareLayout({ children }: { children: React.ReactNode }) {
  return children;
}
