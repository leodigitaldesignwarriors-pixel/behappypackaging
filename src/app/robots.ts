import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";

// Explicitly welcome search and AI answer-engine crawlers (ChatGPT, Perplexity,
// Claude, Gemini training/grounding, Bing, Yandex, Apple) so Be Happy Packaging
// can be discovered and cited in AI search, alongside the general allow rule.
const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-User",
  "Google-Extended",
  "CCBot",
  "Bingbot",
  "YandexBot",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
      ...aiCrawlers.map((userAgent) => ({
        userAgent,
        allow: "/",
      })),
    ],
    sitemap: `https://${siteConfig.canonicalHost}/sitemap.xml`,
  };
}
