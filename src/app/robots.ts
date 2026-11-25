import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

/** /robots.txt */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Shaxsiy va boshqaruv sahifalari indekslanmasin
        disallow: ["/add-content", "/progress", "/admin"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
