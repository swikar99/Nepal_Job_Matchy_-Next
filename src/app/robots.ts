import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/employer/",
        "/jobseeker/",
        "/settings/",
        "/set-password",
        "/no-internet",
        "/docs/",
        "/swagger/",
        "/api/",
      ],
    },
    sitemap: new URL("/sitemap.xml", SITE.url).href,
  };
}
