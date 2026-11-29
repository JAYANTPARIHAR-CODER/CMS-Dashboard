const express = require("express");
const { prisma } = require("../../db");

const router = express.Router();

const obriveComDomainFilter = {
  OR: [
    { domain: { equals: "obrive.com", mode: "insensitive" } },
    { domain: { equals: "www.obrive.com", mode: "insensitive" } },
  ],
};

router.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const where = {
      destinations: {
        some: {
          status: "PUBLISHED",
          website: obriveComDomainFilter,
        },
      },
    };

    const [blogs, total] = await prisma.$transaction([
      prisma.cmsBlog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: "desc" },
        include: { featuredImage: true, category: true, author: { select: { id: true, name: true } } },
      }),
      prisma.cmsBlog.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        blogs,
        pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const destination = await prisma.cmsBlogDestination.findFirst({
      where: {
        slug: req.params.slug,
        status: "PUBLISHED",
        website: obriveComDomainFilter,
      },
      include: {
        blog: {
          include: { featuredImage: true, category: true, author: { select: { id: true, name: true } } },
        },
      },
    });

    if (!destination) return res.status(404).json({ success: false, message: "Published blog not found" });

    return res.status(200).json({
      success: true,
      data: { ...destination.blog, content: destination.blog.content },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
