const express = require("express");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const router = express.Router();

/**
 * GET /api/public/research/:slug
 * Public route to fetch a single PUBLISHED research asset by slug.
 */
router.get("/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const asset = await prisma.obrive_research_assets.findUnique({
      where: { slug },
      include: {
        statistics: {
          where: {
            verificationStatus: { in: ["VERIFIED", "PENDING"] },
          },
          orderBy: {
            id: "asc",
          },
        },
      },
    });

    if (!asset || asset.status !== "PUBLISHED") {
      return res.status(404).json({ error: "Research asset not found" });
    }

    return res.json(asset);
  } catch (err) {
    console.error("Error fetching public research asset:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
