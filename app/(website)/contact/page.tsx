import PersonalFrame from "@/components/site/PersonalFrame";
import { ContactDetails } from "@/components/site/SiteChrome";
import { siteMetadata } from "@/config/site";

export const metadata = siteMetadata("/contact", "Contact｜卜仁豪", "联系卜仁豪 · Renhao Bu", {
  icon: "/personal.svg", unlisted: true,
});

export default function ContactPage() {
  return (
    <PersonalFrame section="contact">
      <ContactDetails />
    </PersonalFrame>
  );
}
