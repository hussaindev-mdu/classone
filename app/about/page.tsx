import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { intro } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { About } from "@/components/sections/About";
import { VisionMission } from "@/components/sections/VisionMission";
import { Founder } from "@/components/sections/Founder";
import { Partnership } from "@/components/sections/Partnership";
import { WhyClassOne } from "@/components/sections/WhyClassOne";
import { Numbers } from "@/components/sections/Numbers";
import { Industries } from "@/components/sections/Industries";
// import { Testimonials } from "@/components/sections/Testimonials";
import { CtaBand } from "@/components/sections/CtaBand";

export const metadata: Metadata = pageMetadata({
  title: "About Us: HR Consultants in Chennai",
  description:
    "Meet ClassOne Consulting, a founder-led HR consulting firm in Chennai led by Kumaran Ilangovan, with 14+ years of HR experience across India and the UAE.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHeader
        label="About ClassOne"
        title="Practical HR partnership."
        intro={intro.experience}
        crumbs={[{ label: "About" }]}
      />
      <About index="01" />
      <VisionMission />
      <Founder index="02" />
      <Partnership index="03" />
      <WhyClassOne index="04" />
      <Numbers />
      <Industries index="05" />
      {/* <Testimonials sectionIndex="06" /> */}
      <CtaBand />
    </>
  );
}
