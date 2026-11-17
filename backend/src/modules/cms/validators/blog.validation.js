const { z } = require("zod");

// Validate blog creation.
const CreateBlogSchema = z.object({
  title: z.string().trim().min(1).max(300),
  slug: z.string().trim().min(1).max(300).optional(),
  excerpt: z.string().trim().optional(),
  content: z.record(z.string(), z.any()),
  categoryId: z.string().uuid().optional().nullable(),
  authorId: z.coerce.number().int().positive().optional(),
  featuredImageId: z.string().uuid().optional().nullable(),
});

// Validate blog ID in URL parameters.
const BlogIdParamSchema = z.object({
  id: z.string().uuid(),
});

// Validate blog listing filters.
const GetBlogsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
  categoryId: z.string().uuid().optional(),
});

// Validate blog updates.
const UpdateBlogSchema = CreateBlogSchema.partial().extend({
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
});

// Validate archive request.
const ArchiveBlogSchema = z.object({
  id: z.string().uuid(),
});

module.exports = {
  CreateBlogSchema,
  BlogIdParamSchema,
  GetBlogsQuerySchema,
  UpdateBlogSchema,
  ArchiveBlogSchema,
};
