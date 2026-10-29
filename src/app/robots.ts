import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin/",
          "/private/",
          "/client-login",
          "/employee-login",
          "/forgot-password",
          "/reset-password",
          "/dashboard/",
          "/client/",
          "/profile/",
        ],
      },
      {
        // Allow responsible AI search agents to index public pages and canonical AI endpoints
        userAgent: ["OAI-SearchBot", "GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"],
        allow: ["/", "/llms.txt", "/llms-full.txt", "/ai/knowledge.json"],
      },
    ],
    sitemap: [
      "https://obrive.com/sitemap.xml",
      "https://obrive.in/sitemap.xml",
    ],
  };
}
