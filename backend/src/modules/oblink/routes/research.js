const express = require("express");
const { PrismaClient } = require("@prisma/client");
const fs = require("fs/promises");
const path = require("path");
const prisma = new PrismaClient();
const auth = require("../../../middleware/auth");
const { authorize } = require("../../../middleware/rbac");
const { createRateLimiter } = require("../../../middleware/rateLimit");

const { generateContentWithFallback } = require("../utils/aiFallback");

const router = express.Router();

// Apply auth, admin/supervisor authorization, and strict rate limiting (max 10 requests per 15 min per IP)
const prPackRateLimiter = createRateLimiter(15, 10);
router.use(auth, authorize("admin", "supervisor"));

/**
 * Loads the existing static canonical Knowledge Brain Phase 2.
 */
async function loadStaticKnowledgeBrain() {
  try {
    const kbPath = path.join(
      __dirname,
      "../../../../../public/ai/knowledge.json",
    );
    return await fs.readFile(kbPath, "utf-8");
  } catch (err) {
    console.error("Failed to load static knowledge brain:", err);
    return "";
  }
}

/**
 * POST /api/oblink/research/pr-pack
 * Generates a PR Research Pack strictly from DB verified statistics and the Knowledge Brain.
 */
router.post("/pr-pack", prPackRateLimiter, async (req, res) => {
  try {
    const { journalistRequest } = req.body;

    if (!journalistRequest || typeof journalistRequest !== "string") {
      return res.status(400).json({ error: "journalistRequest is required." });
    }

    // 1. Retrieve the Canonical Obrive Knowledge Brain
    const staticKnowledge = await loadStaticKnowledgeBrain();

    // 2. Retrieve Verified Research Assets and Statistics from the database
    // We only retrieve statistics from assets that are 'PUBLISHED' or 'READY' and have a 'VERIFIED' status.
    const verifiedAssets = await prisma.obrive_research_assets.findMany({
      where: {
        status: { in: ["PUBLISHED", "READY"] },
      },
      include: {
        statistics: {
          where: {
            verificationStatus: "VERIFIED",
          },
        },
      },
    });

    const dbContext = JSON.stringify(verifiedAssets, null, 2);

    // 3. Construct prompt strictly binding Groq to these facts
    const prompt = `
You are the Obrive PR Research Assistant.
Your task is to analyze a journalist's request and provide a PR Research Pack to assist a human PR professional.
CRITICAL RULES:
1. DO NOT WRITE A PITCH. You are writing an internal research brief.
2. DO NOT INVENT STATISTICS, customers, awards, or capabilities. 
3. Only use facts explicitly provided in the VERIFIED DATABASE STATISTICS or the CANONICAL KNOWLEDGE BRAIN below.
4. Output must be valid JSON matching the exact schema below.
5. All relatedCanonicalUrls must start with "https://obrive.com".

JOURNALIST REQUEST:
${journalistRequest.substring(0, 2000)} // truncate to prevent context injection abuse

=== CANONICAL KNOWLEDGE BRAIN ===
${staticKnowledge.substring(0, 8000)}

=== VERIFIED DATABASE STATISTICS ===
${dbContext}

OUTPUT JSON SCHEMA:
{
  "summary": "Brief summary of what the journalist wants",
  "topic": "The core topic extracted",
  "relevanceToObrive": "Why Obrive is relevant based ONLY on the Knowledge Brain",
  "verifiedFacts": ["Fact 1 from KB", "Fact 2 from KB"],
  "verifiedStatistics": [
    {
      "fact": "Exact statistic from DB",
      "sourceName": "Name of source",
      "sourceUrl": "URL"
    }
  ],
  "relatedCanonicalUrls": ["Relevant Obrive URLs from KB"],
  "expertKnowledgeGaps": ["Questions the human expert should answer before pitching"]
}
`;

    const aiResponse = await generateContentWithFallback(prompt, {
      type: "json_object",
    });
    let parsedPack;
    try {
      parsedPack = JSON.parse(aiResponse);
    } catch (parseErr) {
      console.error("Groq JSON parse error:", parseErr);
      return res
        .status(500)
        .json({ error: "Failed to parse PR Pack from AI." });
    }

    // Schema Validation
    if (
      typeof parsedPack !== "object" ||
      !parsedPack.summary ||
      !parsedPack.topic ||
      !Array.isArray(parsedPack.verifiedFacts) ||
      !Array.isArray(parsedPack.verifiedStatistics) ||
      !Array.isArray(parsedPack.relatedCanonicalUrls)
    ) {
      return res
        .status(500)
        .json({ error: "AI generated malformed output schema." });
    }

    // URL Allowlist Enforcement
    parsedPack.relatedCanonicalUrls = parsedPack.relatedCanonicalUrls.filter(
      (url) => {
        try {
          const parsedUrl = new URL(url);
          return (
            parsedUrl.hostname === "obrive.com" ||
            parsedUrl.hostname === "www.obrive.com"
          );
        } catch (e) {
          return false; // exclude invalid URLs
        }
      },
    );

    return res.json(parsedPack);
  } catch (error) {
    console.error("PR Pack Generation Error:", error);
    return res
      .status(500)
      .json({ error: "Internal server error during PR pack generation." });
  }
});

/**
 * GET /api/oblink/research/assets
 * Lists all research assets for the dashboard.
 */
router.get("/assets", async (req, res) => {
  try {
    const assets = await prisma.obrive_research_assets.findMany({
      include: {
        _count: {
          select: { statistics: true },
        },
      },
      orderBy: { updated_at: "desc" },
    });
    return res.json(assets);
  } catch (err) {
    console.error("Failed to fetch research assets:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
