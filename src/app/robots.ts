import type { MetadataRoute } from "next";
import { siteUrl, indexingOn } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!indexingOn()) return { rules: { userAgent: "*", disallow: "/" } }; // staging/dev: never indexed
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/account", "/pay", "/login", "/register", "/media"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
