import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Contact } from "@/components/sections/Contact";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us: Book an HR Consultation in Chennai",
  description:
    "Contact ClassOne Consulting in Thoraipakkam, Chennai. Call +91 90254 12330, WhatsApp or email info@class1consulting.com to book an HR consultation.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="pt-12 md:pt-16">
      <Contact index="" headingLevel="h1" />
    </div>
  );
}
