import type { MetadataRoute } from "next";

// www is the canonical host (the apex redirects to it).
const SITE_URL = "https://www.askemall.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
