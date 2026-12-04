import Image from "next/image";
import { founder } from "@/lib/content";
import { withBase } from "@/lib/base-path";
import { siteConfig } from "@/lib/site-config";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";

export function Founder({ index = "02" }: { index?: string }) {
  return (
    <section aria-labelledby="founder-title" className="py-28 md:py-40">
      <div className="container-site">
        <SectionHeader id="founder-title" index={index} label="Founder and principal consultant" title={founder.name} />
        <div className="grid gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-4">
            <div className="relative mb-8 aspect-square w-full max-w-[320px] overflow-hidden bg-charcoal">
              <Image
                src={withBase(founder.photo)}
                alt={`${founder.name}, ${founder.role} of ClassOne Consulting`}
                fill
                sizes="(min-width: 768px) 320px, 100vw"
                className="object-cover"
              />
              {/* 45° corner accent, matching the contact form */}
              <span aria-hidden className="absolute right-0 top-0 h-0 w-0 border-l-[28px] border-t-[28px] border-l-transparent border-t-red" />
            </div>
            <p className="label !text-fg">{founder.role}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {founder.credentials.map((c) => (
                <li
                  key={c}
                  className="inline-flex items-center gap-2 border border-red/60 px-3 py-1.5 font-sans text-[11px] font-medium uppercase tracking-wide2 text-fg"
                >
                  <span aria-hidden className="h-1.5 w-1.5 bg-red" />
                  {c}
                </li>
              ))}
            </ul>
            <a
              href={`mailto:${siteConfig.founderEmail}`}
              className="mt-4 inline-block text-[15px] text-fg-body hover:text-red-bright"
            >
              {siteConfig.founderEmail}
            </a>
          </Reveal>
          <Reveal delay={0.1} className="space-y-6 text-base leading-relaxed md:col-span-8 md:text-lg">
            {founder.bio.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
