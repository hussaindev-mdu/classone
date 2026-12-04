import { preload } from "react-dom";
import { ButtonLink } from "@/components/ui/Button";
import { intro } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { withBase } from "@/lib/base-path";

const highlights = ["14+ years of HR experience", "India & UAE", "Founder-led practice"];

/**
 * Home-page hero.
 * Desktop: building image on the right, fading into the page on the left.
 * Mobile: image on top, copy below.
 */
/** Hero image in three widths (public/hero-768.webp, hero-1280.webp, hero.webp = 1920). */
const HERO = {
  src: withBase("/hero.webp"),
  srcSet: [768, 1280]
    .map((w) => `${withBase(`/hero-${w}.webp`)} ${w}w`)
    .concat(`${withBase("/hero.webp")} 1920w`)
    .join(", "),
  sizes: "(min-width: 768px) 68vw, 100vw",
};

export function StaticHero() {
  // Largest-contentful-paint image: preload the right width in <head>, like next/image's priority.
  preload(HERO.src, { as: "image", imageSrcSet: HERO.srcSet, imageSizes: HERO.sizes, fetchPriority: "high" });
  return (
    <section aria-labelledby="home-title" className="relative overflow-hidden border-b border-line md:min-h-[100svh]">
      {/* Image */}
      <div className="relative mt-[72px] aspect-[16/10] w-full md:absolute md:inset-y-0 md:right-0 md:mt-0 md:aspect-auto md:w-[68%]">
        {/*
          Plain <img> with srcset: GitHub Pages can't resize images, so next/image would
          send the 1920px file to phones. Same box and fit as before (fill + object-cover).
        */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={HERO.src}
          srcSet={HERO.srcSet}
          sizes={HERO.sizes}
          width={1920}
          height={1080}
          alt="The ClassOne Consulting office building at night with red accent lighting"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Fade the image into the page background */}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent md:hidden" />
        <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-ink via-ink/60 to-transparent md:block" />
        <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-t from-ink via-transparent to-ink/40 md:block" />
      </div>

      {/* Copy */}
      <div className="container-site relative flex flex-col justify-center pb-16 pt-4 md:min-h-[100svh] md:pb-28 md:pt-32">
        <div className="max-w-2xl">
          <h1 id="home-title" className="display text-[clamp(2.5rem,5.5vw,5rem)] leading-[0.95]">
            {/* Eyebrow is part of the h1 so the main heading carries the search phrase. */}
            <span className="label mb-6 flex items-center gap-4 !leading-normal">
              <span aria-hidden className="h-px w-10 bg-red" />
              {intro.positioning} in {siteConfig.city}
            </span>{" "}
            {/* The {" "} spaces are invisible but stop search engines reading "ChennaiPeople.Performance." */}
            People<span className="text-red">.</span>{" "}
            <br />
            Performance<span className="text-red">.</span>{" "}
            <br />
            Progress<span className="text-red">.</span>
          </h1>
          <p className="mt-8 max-w-lg text-pretty text-base leading-relaxed text-fg-body md:text-lg">
            {intro.positioningText}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/contact">Book a consultation</ButtonLink>
            <ButtonLink href="/services" variant="outline" arrow={false}>
              Our services
            </ButtonLink>
          </div>
        </div>

        <ul className="mt-14 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6 md:mt-20 md:max-w-2xl">
          {highlights.map((h) => (
            <li key={h} className="flex items-center gap-3 font-sans text-[11px] font-medium uppercase tracking-wide2 text-fg-body">
              <span aria-hidden className="h-1.5 w-1.5 bg-red" />
              {h}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
