export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { allServices } from "@/lib/content";
import { IS_STATIC_EXPORT } from "@/lib/base-path";

/**
 * No `lastModified`: the build time is not when a page's content changed, and
 * Google stops trusting lastmod that changes on every deploy. Add real per-page
 * dates here if they are ever tracked.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const slash = IS_STATIC_EXPORT ? "/" : "";
  const url = (path: string) => `${siteConfig.url}${path}${path === "" ? "/" : slash}`;
  return [
    { url: url(""), changeFrequency: "monthly", priority: 1 },
    ...["/services", "/about", "/process", "/careers", "/contact"].map((p) => ({
      url: url(p),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...allServices.map((s) => ({
      url: url(`/services/${s.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
