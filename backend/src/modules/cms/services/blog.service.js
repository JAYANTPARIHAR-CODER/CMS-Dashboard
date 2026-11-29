const { prisma } = require("../../../../db");

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.status = statusCode;
  return error;
};

const obriveComDomainFilter = {
  OR: [
    { domain: { equals: "obrive.com", mode: "insensitive" } },
    { domain: { equals: "www.obrive.com", mode: "insensitive" } },
  ],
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

// Generate a unique slug.
// Database unique constraint remains the final protection
// against concurrent duplicate requests.
const getUniqueSlug = async (slug, tx = prisma, excludeId = null) => {
  const baseSlug = generateSlug(slug) || "untitled-blog";
  let uniqueSlug = baseSlug;
  let counter = 1;

  while (true) {
    const existingBlog = await tx.cmsBlog.findFirst({
      where: {
        slug: uniqueSlug,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (!existingBlog) return uniqueSlug;

    uniqueSlug = `${baseSlug}-${counter++}`;
  }
};

// Validate related records.
const validateBlogReferences = async (data, tx = prisma) => {
  if (data.categoryId) {
    const category = await tx.cmsCategory.findUnique({
      where: { id: data.categoryId },
      select: { id: true },
    });

    if (!category) {
      throw createError("Category not found", 404);
    }
  }

  if (data.authorId !== undefined) {
    const author = await tx.users.findUnique({
      where: { id: data.authorId },
      select: { id: true, is_active: true },
    });

    if (!author || !author.is_active) {
      throw createError("Valid active author not found", 404);
    }
  }

  if (data.featuredImageId) {
    const image = await tx.cmsMediaAsset.findUnique({
      where: { id: data.featuredImageId },
      select: { id: true },
    });

    if (!image) {
      throw createError("Featured image not found", 404);
    }
  }
};

// Validate content supports Tiptap JSON document integration


const SUPPORTED_NODES = new Set([
  "doc",
  "paragraph",
  "heading",
  "text",
  "bulletList",
  "orderedList",
  "listItem",
  "blockquote",
  "codeBlock",
  "horizontalRule",
  "hardBreak",
  "image",
]);

const SUPPORTED_MARKS = new Set([
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "link",
]);

const validateContent = (content) => {
  if (
    !content ||
    typeof content !== "object" ||
    Array.isArray(content) ||
    content.type !== "doc" ||
    !Array.isArray(content.content)
  ) {
    throw createError("Invalid Tiptap document", 400);
  }

  const validateNode = (node, isRoot = false) => {
    if (
      !node ||
      typeof node !== "object" ||
      Array.isArray(node) ||
      typeof node.type !== "string" ||
      !SUPPORTED_NODES.has(node.type)
    ) {
      throw createError("Unsupported or invalid Tiptap node", 400);
    }

    if (isRoot && node.type !== "doc") {
      throw createError("Root node must be a doc", 400);
    }

    if (
      node.content !== undefined &&
      !Array.isArray(node.content)
    ) {
      throw createError("Invalid Tiptap node content", 400);
    }

    if (node.type === "text" && typeof node.text !== "string") {
      throw createError("Invalid Tiptap text node", 400);
    }

    if (node.type === "heading") {
      const level = node.attrs?.level;
      if (![1, 2, 3, 4, 5, 6].includes(level)) {
        throw createError("Invalid heading level", 400);
      }
    }

    if (node.type === "image") {
      const mediaId = node.attrs?.mediaId;
      if (
        typeof mediaId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(mediaId)
      ) {
        throw createError("Image must contain a valid mediaId", 400);
      }
    }

    if (node.marks !== undefined) {
      if (!Array.isArray(node.marks)) {
        throw createError("Invalid Tiptap marks", 400);
      }

      for (const mark of node.marks) {
        if (
          !mark ||
          typeof mark !== "object" ||
          typeof mark.type !== "string" ||
          !SUPPORTED_MARKS.has(mark.type)
        ) {
          throw createError("Unsupported or invalid Tiptap mark", 400);
        }

        if (
          mark.type === "link" &&
          (typeof mark.attrs?.href !== "string" ||
            mark.attrs.href.trim() === "")
        ) {
          throw createError("Link must contain a valid href", 400);
        }
      }
    }

    if (node.content) {
      node.content.forEach((child) => validateNode(child));
    }
  };

  validateNode(content, true);
};

// for images (MediaID Integration)
const validateImageReferences = async (content, tx = prisma) => {
  const mediaIds = new Set();

  const collectImageIds = (node) => {
    if (!node || typeof node !== "object") return;

    if (node.type === "image") {
      mediaIds.add(node.attrs.mediaId);
    }

    if (Array.isArray(node.content)) {
      node.content.forEach(collectImageIds);
    }
  };

  collectImageIds(content);

  if (mediaIds.size === 0) return;

  const existingMedia = await tx.cmsMediaAsset.findMany({
    where: {
      id: { in: [...mediaIds] },
    },
    select: { id: true },
  });

  if (existingMedia.length !== mediaIds.size) {
    throw createError(
      "One or more images referenced in the blog do not exist in the CMS media library.",
      400
    );
  }
};

// Resolve embedded image media IDs into usable image URLs.
const resolveEmbeddedImages = async (content, tx = prisma) => {
  const mediaIds = new Set();

  // Collect all embedded image IDs.
  const collectImageIds = (node) => {
    if (!node || typeof node !== "object") return;

    if (node.type === "image" && node.attrs?.mediaId) {
      mediaIds.add(node.attrs.mediaId);
    }

    if (Array.isArray(node.content)) {
      node.content.forEach(collectImageIds);
    }
  };

  collectImageIds(content);

  // No embedded images: return original content.
  if (mediaIds.size === 0) {
    return content;
  }

  // Fetch image information from PostgreSQL.
  const mediaRecords = await tx.cmsMediaAsset.findMany({
    where: {
      id: { in: [...mediaIds] },
    },
    select: {
      id: true,
      url: true,
      altText: true,
    },
  });

  const mediaMap = new Map(
    mediaRecords.map((media) => [media.id, media])
  );

  // Create a new content object without modifying stored JSON.
  const resolveNode = (node) => {
    if (!node || typeof node !== "object") return node;

    const resolvedNode = {
      ...node,
    };

    if (node.type === "image" && node.attrs?.mediaId) {
      const media = mediaMap.get(node.attrs.mediaId);

      if (!media) {
        throw createError(
          "An embedded image referenced by this blog could not be found.",
          404
        );
      }

      resolvedNode.attrs = {
        ...node.attrs,
        src: media.url,
        alt: media.altText || "",
      };
    }

    if (Array.isArray(node.content)) {
      resolvedNode.content = node.content.map(resolveNode);
    }

    return resolvedNode;
  };

  return resolveNode(content);
};



// Check whether a document contains meaningful text.
const hasMeaningfulContent = (content) => {
  const extractText = (node) => {
    if (!node || typeof node !== "object") return "";

    let text = typeof node.text === "string" ? node.text : "";

    if (Array.isArray(node.content)) {
      text += node.content.map(extractText).join("");
    }

    return text;
  };

  return content.content
    .map(extractText)
    .join("")
    .trim().length > 0;
};


// 1. Create a blog.
exports.createBlog = async (data, userId) => {
  const {
    title,
    slug,
    excerpt,
    content,
    categoryId,
    authorId,
    featuredImageId,
  } = data;

  validateContent(content);
  await validateImageReferences(content);
  await validateBlogReferences(data);

  const finalSlug = await getUniqueSlug(slug || title);

  try {
    return await prisma.cmsBlog.create({
      data: {
        title,
        slug: finalSlug,
        excerpt,
        content,
        categoryId: categoryId || null,
        authorId: authorId || userId,
        createdBy: userId,
        featuredImageId: featuredImageId || null,
      },
      include: {
        category: true,
        featuredImage: true,
        tags: {
          include: { tag: true },
        },
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw createError(
        "A blog with this slug already exists. Please retry.",
        409
      );
    }
    throw error;
  }
};


// 2. Get all blogs with pagination and filters.
exports.getBlogs = async ({
  page = 1,
  limit = 10,
  search,
  status,
  categoryId,
}) => {
  const where = {
    ...(status ? { status } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { excerpt: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const skip = (page - 1) * limit;

  const [blogs, total] = await prisma.$transaction([
    prisma.cmsBlog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        featuredImage: true,
        tags: {
          include: { tag: true },
        },
        destinations: {
          include: { website: true },
        },
      },
    }),
    prisma.cmsBlog.count({ where }),
  ]);

  return {
    blogs,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get blogs that have reached PUBLISHED on Obrive.com.
exports.getPublishedBlogs = async ({ page = 1, limit = 10, search = "" } = {}) => {
  const currentPage = Math.max(1, Number(page) || 1);
  const currentLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (currentPage - 1) * currentLimit;
  const searchText = String(search || "").trim();

  const where = {
    destinations: {
      some: {
        status: "PUBLISHED",
        website: obriveComDomainFilter,
      },
    },
    ...(searchText
      ? {
          OR: [
            { title: { contains: searchText, mode: "insensitive" } },
            { excerpt: { contains: searchText, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [blogs, total] = await prisma.$transaction([
    prisma.cmsBlog.findMany({
      where,
      skip,
      take: currentLimit,
      orderBy: { updatedAt: "desc" },
      include: {
        category: true,
        featuredImage: true,
        author: {
          select: { id: true, name: true, email: true },
        },
        destinations: {
          where: {
            status: "PUBLISHED",
            website: obriveComDomainFilter,
          },
          include: { website: true },
        },
      },
    }),
    prisma.cmsBlog.count({ where }),
  ]);

  return {
    blogs,
    pagination: {
      total,
      page: currentPage,
      limit: currentLimit,
      totalPages: Math.ceil(total / currentLimit),
    },
  };
};

// 3. Get a single blog by ID.
exports.getBlogById = async (id) => {
  const blog = await prisma.cmsBlog.findUnique({
    where: { id },
    include: {
      category: true,
      featuredImage: true,
      tags: {
        include: { tag: true },
      },
      destinations: {
        include: {
          website: true,
          publishLogs: {
            orderBy: { createdAt: "desc" },
          },
        },
      },
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      creator: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      updater: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!blog) {
  throw createError("Blog not found", 404);
   }

   // Resolve embedded image URLs from the media library.
   blog.content = await resolveEmbeddedImages(blog.content);

 return blog;
};

// 4. Update a blog.
exports.updateBlog = async (id, data, userId) => {
  return prisma.$transaction(async (tx) => {
    const existingBlog = await tx.cmsBlog.findUnique({
      where: { id },
      include: {
        destinations: true,
      },
    });

    if (!existingBlog) {
      throw createError("Blog not found", 404);
    }

    // Only allow explicitly supported fields.
    const allowedFields = [
      "title",
      "excerpt",
      "content",
      "categoryId",
      "authorId",
      "featuredImageId",
      "slug",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    //This ensures that both newly created and subsequently edited blogs
    //  can only reference images present in the CMS media library.
    if (updateData.content !== undefined) {
     validateContent(updateData.content); 
     await validateImageReferences(updateData.content, tx);
    }

    await validateBlogReferences(updateData, tx);

    // Change slug only when explicitly provided.
    if (updateData.slug !== undefined) {
      const normalizedSlug = generateSlug(updateData.slug);

      if (!normalizedSlug) {
        throw createError("A valid slug is required", 400);
      }

      updateData.slug = await getUniqueSlug(
        normalizedSlug,
        tx,
        id
      );
    }

    updateData.updatedBy = userId;

    try {
      return await tx.cmsBlog.update({
        where: { id },
        data: updateData,
        include: {
          category: true,
          featuredImage: true,
          tags: {
            include: { tag: true },
          },
          destinations: {
            include: { website: true },
          },
        },
      });
    } catch (error) {
      if (error.code === "P2002") {
        throw createError(
          "A blog with this slug already exists.",
          409
        );
      }

      throw error;
    }
  });
};

// 5. Archive a blog.
exports.archiveBlog = async (id, userId) => {
  return prisma.$transaction(async (tx) => {
    const existingBlog = await tx.cmsBlog.findUnique({
      where: { id },
    });

    if (!existingBlog) {
      throw createError("Blog not found", 404);
    }

    if (existingBlog.status === "ARCHIVED") {
      throw createError("Blog is already archived", 409);
    }

    return tx.cmsBlog.update({
      where: { id },
      data: {
        status: "ARCHIVED",
        updatedBy: userId,
      },
    });
  });
};

// 6. Delete a blog.
exports.deleteBlog = async (id) => {
  return prisma.$transaction(async (tx) => {
    const existingBlog = await tx.cmsBlog.findUnique({
      where: { id },
      include: {
        destinations: true,
      },
    });

    if (!existingBlog) {
      throw createError("Blog not found", 404);
    }

    const hasActiveOrPublishedDestination =
      existingBlog.destinations.some((destination) =>
        ["PUBLISHED", "PUBLISHING", "SCHEDULED"].includes(
          destination.status
        ) || destination.publishedAt !== null
      );

    if (hasActiveOrPublishedDestination) {
      throw createError(
        "Cannot delete a blog with scheduled, publishing, or published destinations. Archive it instead.",
        409
      );
    }

    return tx.cmsBlog.delete({
      where: { id },
    });
  });
};

// 7. Get blog preview data.
exports.previewBlog = async (id) => {
  const blog = await prisma.cmsBlog.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      content: true,
      status: true,
      createdAt: true,
      updatedAt: true,

      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },

      author: {
        select: {
          id: true,
          name: true,
        },
      },

      featuredImage: {
        select: {
          id: true,
          url: true,
          altText: true,
          width: true,
          height: true,
        },
      },
    },
  });

  if (!blog) {
  throw createError("Blog not found", 404);
  }

   // Resolve embedded image URLs from the media library.
   blog.content = await resolveEmbeddedImages(blog.content);

 return blog;
};



