export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
    // No `host`: that directive is Yandex-only and ignored by Google.
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
