const { prisma } = require("../../../../db");
const cloudinary = require("../../../config/cloudinary");

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.status = statusCode;
  return error;
};

// Upload image buffer to Cloudinary.
const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "obrive/cms",
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    uploadStream.end(file.buffer);
  });
};

// Create media record in PostgreSQL.
exports.uploadMedia = async (file, userId) => {
  if (!file) {
    throw createError("Please select an image to upload", 400);
  }

  let cloudinaryResult;

  try {
    // 1. Upload image to Cloudinary.
    cloudinaryResult = await uploadToCloudinary(file);

    // 2. Save image metadata in PostgreSQL.
    const media = await prisma.cmsMediaAsset.create({
      data: {
        fileName: cloudinaryResult.public_id.split("/").pop(),
        originalName: file.originalname,
        url: cloudinaryResult.secure_url,
        storageKey: cloudinaryResult.public_id,
        provider: "CLOUDINARY",
        mimeType: file.mimetype,
        sizeBytes: BigInt(file.size),
        width: cloudinaryResult.width,
        height: cloudinaryResult.height,
        uploadedBy: userId,
      },
    });

    return media;
  } catch (error) {
    // Remove Cloudinary image if database insertion fails.
    if (cloudinaryResult?.public_id) {
      await cloudinary.uploader
        .destroy(cloudinaryResult.public_id)
        .catch(() => {});
    }

    if (error.status) throw error;

    throw createError("Media upload failed", 500);
  }
};

// Get all uploaded media with pagination and search.
exports.getAllMedia = async ({
  page = 1,
  limit = 20,
  search,
}) => {
  // Convert query parameters into numbers.
  const currentPage = Number(page);
  const currentLimit = Number(limit);

  // Validate pagination values.
  if (
    !Number.isInteger(currentPage) ||
    currentPage < 1 ||
    !Number.isInteger(currentLimit) ||
    currentLimit < 1 ||
    currentLimit > 100
  ) {
    throw createError(
      "Invalid pagination parameters. Page must be positive and limit must be between 1 and 100.",
      400
    );
  }

  const where = search
    ? {
        OR: [
          {
            originalName: {
              contains: search.trim(),
              mode: "insensitive",
            },
          },
          {
            fileName: {
              contains: search.trim(),
              mode: "insensitive",
            },
          },
        ],
      }
    : {};

  const skip = (currentPage - 1) * currentLimit;

  const [media, total] = await prisma.$transaction([
    prisma.cmsMediaAsset.findMany({
      where,
      skip,
      take: currentLimit,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        uploader: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),

    prisma.cmsMediaAsset.count({ where }),
  ]);

  return {
    media,
    pagination: {
      total,
      page: currentPage,
      limit: currentLimit,
      totalPages: Math.ceil(total / currentLimit),
    },
  };
};


// Delete media from Cloudinary and PostgreSQL.
exports.deleteMedia = async (mediaId) => {
  // 1. Find the media record.
  const media = await prisma.cmsMediaAsset.findUnique({
    where: { id: mediaId },
    include: {
      featuredInBlogs: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  if (!media) {
    throw createError("Media not found", 404);
  }

  // 2. Prevent deletion if used as a featured image.
  if (media.featuredInBlogs.length > 0) {
    throw createError(
      "Cannot delete this image because it is being used as a featured image in one or more blogs.",
      409
    );
  }

  // 3. Find blogs containing this image in Tiptap JSON.
  const blogs = await prisma.cmsBlog.findMany({
    select: {
      id: true,
      title: true,
      content: true,
    },
  });

  const isImageReferenced = (node) => {
    if (!node || typeof node !== "object") return false;

    if (
      node.type === "image" &&
      node.attrs?.mediaId === mediaId
    ) {
      return true;
    }

    if (Array.isArray(node.content)) {
      return node.content.some(isImageReferenced);
    }

    return false;
  };

  const embeddedImageBlogs = blogs.filter((blog) =>
    isImageReferenced(blog.content)
  );

  if (embeddedImageBlogs.length > 0) {
    throw createError(
      "Cannot delete this image because it is embedded in one or more blogs.",
      409
    );
  }

  // 4. Verify Cloudinary storage key.
  if (!media.storageKey) {
    throw createError("Media storage key is missing", 400);
  }

  // 5. Delete image from Cloudinary.
  const cloudinaryResult = await cloudinary.uploader.destroy(
    media.storageKey,
    {
      resource_type: "image",
      invalidate: true,
    }
  );

  if (
    cloudinaryResult.result !== "ok" &&
    cloudinaryResult.result !== "not found"
  ) {
    throw createError("Failed to delete media from Cloudinary", 502);
  }

  // 6. Delete metadata from PostgreSQL.
  await prisma.cmsMediaAsset.delete({
    where: { id: mediaId },
  });

  return {
    id: media.id,
    message: "Media deleted successfully",
  };
};


// Update media alt text.
exports.updateMediaAltText = async (mediaId, altText) => {
  const media = await prisma.cmsMediaAsset.findUnique({
    where: { id: mediaId },
    select: { id: true },
  });

  if (!media) {
    throw createError("Media not found", 404);
  }

  return prisma.cmsMediaAsset.update({
    where: { id: mediaId },
    data: { altText },
  });
};
