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
  "/about",
  "/contact",
  "/privacy",
  "/docs",
  "/llms.txt",
  "/llms-full.txt",
  "/openapi.json",
  "/.well-known/agent-card.json",
  "/.well-known/ai-plugin.json",
  "/.well-known/ard.json",
  "/.well-known/ai-catalog.json",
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
          "Claude-SearchBot",
          "anthropic-ai",
          "PerplexityBot",
          "DuckAssistBot",
          "Google-Extended",
          "GoogleOther",
          "Applebot-Extended",
        ],
        allow: PUBLIC_ALLOW,
        disallow: ["/api/", "/cms-internal/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
