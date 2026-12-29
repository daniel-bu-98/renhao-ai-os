import Image from "next/image";
import { contact, directory, personal } from "@/config/navigation";
import Surface from "./Surface";
import "./site.css";

export default function PersonalFrame({ section, children }: { section: "me" | "contact"; children: React.ReactNode }) {
  const home = section === "me";
  const brand = <Image src="/personal.svg" alt="Renhao Bu" width={36} height={36} />;
  return (
    <Surface section={home ? personal : contact} directory={home ? directory : undefined} bilingual brand={brand}>
      <div className="site-shell">{children}</div>
    </Surface>
  );
}
