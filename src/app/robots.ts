import type { MetadataRoute } from "next";
import { siteUrl, indexingOn } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!indexingOn()) return { rules: { userAgent: "*", disallow: "/" } }; // staging/dev: never indexed
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/account", "/pay", "/login", "/register", "/media"] },
      // AI-training and bulk-copy crawlers are asked to stay out (honoured by well-behaved bots only)
      { userAgent: ["GPTBot", "ChatGPT-User", "OAI-SearchBot", "CCBot", "ClaudeBot", "anthropic-ai", "Google-Extended", "PerplexityBot", "Bytespider", "Applebot-Extended", "cohere-ai", "Diffbot", "ImagesiftBot", "Omgilibot", "HTTrack", "WebCopier"], disallow: "/" },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
