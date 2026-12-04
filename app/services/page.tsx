import type { Metadata } from "next";
import { pageMetadata, type PageSeo } from "@/lib/seo";
import { WebPageJsonLd } from "@/components/ui/JsonLd";
import { intro } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { Services } from "@/components/sections/Services";
import { Industries } from "@/components/sections/Industries";
import { CtaBand } from "@/components/sections/CtaBand";

const seo: PageSeo = {
  title: "HR Consultancy Services in Chennai",
  description:
    "HR consultancy services in Chennai across the employee lifecycle: HR strategy, recruitment, HR policies, payroll, training, POSH and employee exits.",
  path: "/services",
};

export const metadata: Metadata = pageMetadata(seo);

export default function ServicesPage() {
  return (
    <>
      <WebPageJsonLd {...seo} type="CollectionPage" />
      <PageHeader
        keywordLabel="HR consultancy services in Chennai"
        label="Services"
        title="Your complete HR consulting partner."
        intro={intro.positioningText}
        crumbs={[{ label: "Services" }]}
      />
      <Services index="01" id="all-services" />
      <Industries index="02" />
      <CtaBand />
    </>
  );
}
