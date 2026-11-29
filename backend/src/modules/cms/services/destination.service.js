const { prisma } = require("../../../../db");

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.status = statusCode;
  return error;
};

const normalizeDomain = (value) =>
  String(value || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .split(/[/?#]/, 1)[0]
    .replace(/^www\./i, "")
    .toLowerCase();

const assertObriveWebsite = (website) => {
  if (normalizeDomain(website?.domain) !== "obrive.com") {
    throw createError("CMS publishing is restricted to Obrive.com", 403);
  }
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
        domain: true,
        isActive: true,
      },
    });

    if (!website) {
      throw createError("Website not found", 404);
    }

    assertObriveWebsite(website);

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

exports.publishDestination = async (destinationId, actorId) => {
  const destination = await prisma.cmsBlogDestination.findUnique({
    where: { id: destinationId },
    include: { website: true, blog: true },
  });

  if (!destination) throw createError("Destination not found", 404);
  assertObriveWebsite(destination.website);
  if (destination.blog.status === "ARCHIVED") {
    throw createError("Cannot publish an archived blog", 409);
  }
  if (!destination.website.isActive) {
    throw createError("This website destination is inactive", 409);
  }
  if (destination.status === "PUBLISHED") return destination;
  if (!["DRAFT", "FAILED", "SCHEDULED"].includes(destination.status)) {
    throw createError(
      `Destination cannot be published from ${destination.status} status`,
      409
    );
  }

  return prisma.$transaction(async (tx) => {
    const published = await tx.cmsBlogDestination.update({
      where: { id: destinationId },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        scheduledAt: null,
        lastError: null,
      },
      include: { website: true, blog: true },
    });

    await tx.cmsBlog.update({
      where: { id: published.blogId },
      data: { status: "ACTIVE", updatedBy: actorId },
    });

    await tx.cmsPublishLog.create({
      data: {
        destinationId,
        eventType: "PUBLISH_SUCCEEDED",
        attemptNumber: (destination.retryCount || 0) + 1,
        message: "CMS destination publishing completed",
        publishedUrl: published.canonicalUrl || `${destination.website.baseUrl}/blog/${published.slug}`,
        triggeredBy: actorId,
      },
    });

    return published;
  });
};

exports.scheduleDestination = async (destinationId, scheduledAt, actorId) => {
  if (!scheduledAt || Number.isNaN(new Date(scheduledAt).getTime())) {
    throw createError("A valid scheduledAt date is required", 400);
  }

  const date = new Date(scheduledAt);
  if (date <= new Date()) throw createError("Scheduled time must be in the future", 400);

  const destination = await prisma.cmsBlogDestination.findUnique({
    where: { id: destinationId },
    include: { website: true },
  });
  if (!destination) throw createError("Destination not found", 404);
  assertObriveWebsite(destination.website);
  if (!destination.website.isActive) {
    throw createError("This website destination is inactive", 409);
  }
  if (!["DRAFT", "FAILED", "SCHEDULED"].includes(destination.status)) {
    throw createError("Only draft or scheduled destinations can be scheduled", 409);
  }

  return prisma.cmsBlogDestination.update({
    where: { id: destinationId },
    data: { status: "SCHEDULED", scheduledAt: date, lastError: null },
    include: { website: true, blog: true },
  });
};

exports.cancelDestination = async (destinationId) => {
  const destination = await prisma.cmsBlogDestination.findUnique({
    where: { id: destinationId },
    include: { website: true },
  });
  if (!destination) throw createError("Destination not found", 404);
  assertObriveWebsite(destination.website);
  if (destination.status !== "SCHEDULED") {
    throw createError("Only scheduled destinations can be cancelled", 409);
  }

  return prisma.cmsBlogDestination.update({
    where: { id: destinationId },
    data: { status: "DRAFT", scheduledAt: null, lastError: null },
    include: { website: true, blog: true },
  });
};
