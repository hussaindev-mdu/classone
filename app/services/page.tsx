import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { intro } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { Services } from "@/components/sections/Services";
import { Industries } from "@/components/sections/Industries";
import { CtaBand } from "@/components/sections/CtaBand";

export const metadata: Metadata = pageMetadata({
  title: "HR Consulting Services in Chennai",
  description:
    "Complete HR services in Chennai: HR strategy, recruitment, HR policies, payroll processing, performance management, training, employee engagement and exits.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader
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
