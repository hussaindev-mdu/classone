import type { Metadata } from "next";
import { siteConfig } from "./site-config";
import { IS_STATIC_EXPORT } from "./base-path";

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
  const fullTitle = absoluteTitle ? title : `${title} | ${siteConfig.name}`;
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
