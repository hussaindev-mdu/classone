import type { Metadata } from "next";
import { siteConfig } from "./site-config";
import { IS_STATIC_EXPORT } from "./base-path";
import type { Service } from "./content";

/** Absolute URL: avoids the base path being applied twice on GitHub Pages. */
export const ogImage = {
  url: `${siteConfig.url}/og-image.jpg`,
  width: 1200,
  height: 630,
  alt: "The ClassOne Consulting office building at night with red LED lines and the illuminated C1 logo.",
};

/** Absolute URL for a site path, for structured data. Matches the canonical URLs (trailing slash on GitHub Pages). */
export const absoluteUrl = (path = "/") =>
  `${siteConfig.url}${path === "/" ? "/" : `${path}${IS_STATIC_EXPORT && !path.endsWith("/") ? "/" : ""}`}`;

/** The title as it appears in the browser tab (layout template applied). */
export const pageTitle = (title: string, absoluteTitle = false) =>
  absoluteTitle ? title : `${title} | ${siteConfig.name}`;

/** Page SEO inputs shared by pageMetadata() and <WebPageJsonLd>. */
export type PageSeo = { title: string; description: string; path: string; absoluteTitle?: boolean };

/**
 * Per-page metadata: title, description, canonical URL, and matching Open Graph /
 * Twitter tags. Next.js replaces (not merges) a parent's openGraph object, so each
 * page must set its own og:url, og:title and image or it would inherit the home page's.
 */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  /** Page title; the layout template appends "| ClassOne Consulting" unless absoluteTitle. */
  title: string;
  /** 140–160 characters, with the main search phrase near the start. */
  description: string;
  /** Site path, e.g. "/about". */
  path: string;
  absoluteTitle?: boolean;
}): Metadata {
  const fullTitle = pageTitle(title, absoluteTitle);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: siteConfig.name,
      url: path,
      title: fullTitle,
      description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage.url],
    },
  };
}

/** Title, description and path for a service page. Shorter "| ClassOne" suffix keeps titles ≤ ~60 chars. */
export function serviceSeo(service: Service) {
  return {
    title: `${service.seoTitle ?? `${service.name} in ${siteConfig.city}`} | ${siteConfig.shortName}`,
    description: service.seoDescription ?? service.description,
    path: `/services/${service.slug}`,
  };
}
