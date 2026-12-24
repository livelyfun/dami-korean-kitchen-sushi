import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

const PUBLIC_ALLOW = [
  "/",
  "/menu",
  "/reservations",
  "/korean-bbq-bucharest",
  "/sushi-bar-dorobanti",
  "/lunch-special",
  "/korean-dining-guide",
  "/blog",
  "/llms.txt",
  "/llms-full.txt",
  "/openapi.json",
];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: PUBLIC_ALLOW,
        disallow: ["/api/", "/cms-internal/"],
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "anthropic-ai",
          "PerplexityBot",
          "Google-Extended",
          "Applebot-Extended",
        ],
        allow: PUBLIC_ALLOW,
        disallow: ["/api/", "/cms-internal/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
