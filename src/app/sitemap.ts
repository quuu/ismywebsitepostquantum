import type { MetadataRoute } from "next";
import { CONTENT_PAGES, HOME_LAST_MODIFIED, SITE_URL } from "@/lib/site-content";

export const dynamic = "force-static";

// Per-domain result pages are ephemeral (five-minute cache) and are intentionally not listed.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, lastModified: HOME_LAST_MODIFIED, changeFrequency: "weekly", priority: 1 },
    ...CONTENT_PAGES.map((page) => ({
      url: `${SITE_URL}${page.path}`,
      lastModified: page.lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
