import type { MetadataRoute } from "next";

// www is the canonical host (the apex redirects to it). Keep SEO URLs on
// www regardless of NEXT_PUBLIC_SITE_URL, which the app itself may use.
const SITE_URL = "https://www.askemall.com";

// Fixed last-modified date so the sitemap prerenders statically.
const LAST_MODIFIED = "2026-12-13";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
