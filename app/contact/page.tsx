import type { Metadata } from "next";
import { pageMetadata, type PageSeo } from "@/lib/seo";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/ui/JsonLd";
import { Contact } from "@/components/sections/Contact";

const seo: PageSeo = {
  title: "Contact Our HR Consultants in Chennai",
  description:
    "Contact ClassOne Consulting in Thoraipakkam, Chennai. Call +91 90254 12330, WhatsApp or email info@class1consulting.com to book an HR consultation.",
  path: "/contact",
};

export const metadata: Metadata = pageMetadata(seo);

export default function ContactPage() {
  return (
    <div className="pt-12 md:pt-16">
      <WebPageJsonLd {...seo} type="ContactPage" />
      <BreadcrumbJsonLd trail={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <Contact index="" headingLevel="h1" />
    </div>
  );
}
