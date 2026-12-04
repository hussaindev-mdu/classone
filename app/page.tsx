import type { Metadata } from "next";
import { pageMetadata, type PageSeo } from "@/lib/seo";
import { WebPageJsonLd } from "@/components/ui/JsonLd";
import { StaticHero } from "@/components/sections/StaticHero";
import { About } from "@/components/sections/About";
import { Services } from "@/components/sections/Services";
import { WhyClassOne } from "@/components/sections/WhyClassOne";
import { Numbers } from "@/components/sections/Numbers";
// import { Testimonials } from "@/components/sections/Testimonials";
import { CtaBand } from "@/components/sections/CtaBand";

const seo: PageSeo = {
  title: "HR Consulting Company in Chennai | ClassOne Consulting",
  absoluteTitle: true,
  description:
    "ClassOne Consulting is an HR consulting company in Chennai for startups and SMEs: recruitment, HR policies, payroll, performance management and compliance.",
  path: "/",
};

export const metadata: Metadata = pageMetadata(seo);

export default function Home() {
  return (
    <>
      <WebPageJsonLd {...seo} />
      <StaticHero />
      <About index="01" moreLink />
      <Services index="02" />
      <WhyClassOne index="03" />
      <Numbers />
      {/* <Testimonials sectionIndex="04" /> */}
      <CtaBand />
    </>
  );
}
