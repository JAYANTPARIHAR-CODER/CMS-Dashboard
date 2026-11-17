const { prisma } = require("../../../../db");

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.status = statusCode;
  return error;
};

// Generate a URL-friendly slug.
const generateSlug = (value) => {
  return String(value || "")
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// Generate a slug unique within the selected website.
const getUniqueDestinationSlug = async (
  slug,
  websiteId,
  tx
) => {
  const baseSlug = generateSlug(slug) || "untitled-blog";

  let uniqueSlug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await tx.cmsBlogDestination.findFirst({
      where: {
        websiteId,
        slug: uniqueSlug,
      },
      select: { id: true },
    });

    if (!existing) return uniqueSlug;

    uniqueSlug = `${baseSlug}-${counter++}`;
  }
};

// Create a destination for a blog on a selected website.
exports.createDestination = async (data) => {
  const { blogId, websiteId } = data;

  return prisma.$transaction(async (tx) => {
    // 1. Verify that the blog exists.
    const blog = await tx.cmsBlog.findUnique({
      where: { id: blogId },
      select: {
        id: true,
        slug: true,
        status: true,
      },
    });

    if (!blog) {
      throw createError("Blog not found", 404);
    }

    if (blog.status === "ARCHIVED") {
      throw createError(
        "Cannot create a destination for an archived blog",
        409
      );
    }

    // 2. Verify that the website exists and is active.
    const website = await tx.cmsWebsite.findUnique({
      where: { id: websiteId },
      select: {
        id: true,
        name: true,
        isActive: true,
      },
    });

    if (!website) {
      throw createError("Website not found", 404);
    }

    if (!website.isActive) {
      throw createError("Selected website is inactive", 409);
    }

    // 3. Prevent duplicate blog-website destinations.
    const existingDestination =
      await tx.cmsBlogDestination.findUnique({
        where: {
          blogId_websiteId: {
            blogId,
            websiteId,
          },
        },
      });

    if (existingDestination) {
      throw createError(
        "This blog already has a destination for the selected website",
        409
      );
    }

    // 4. Generate a website-specific unique slug.
    const destinationSlug = await getUniqueDestinationSlug(
      blog.slug,
      websiteId,
      tx
    );

    // 5. Create the destination.
    return tx.cmsBlogDestination.create({
      data: {
        blogId,
        websiteId,
        slug: destinationSlug,
        status: "DRAFT",
      },
      include: {
        website: true,
        blog: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });
  });
};
