const router = require("express").Router();

const zodValidate = require("../../../middleware/zodValidate");

const {
  CreateBlogSchema,
  BlogIdParamSchema,
  GetBlogsQuerySchema,
  UpdateBlogSchema,
} = require("../validators/blog.validation");

const controller = require("../controllers/blog.controller");

router.get("/published", controller.getPublishedBlogs);

// POST: Create a blog.
router.post(
  "/",
  zodValidate({
    part: "body",
    schema: CreateBlogSchema,
  }),
  controller.createBlog
);

// GET: List blogs.
router.get(
  "/",
  zodValidate({
    part: "query",
    schema: GetBlogsQuerySchema,
  }),
  controller.getBlogs
);

// GET: Get a single blog.
router.get(
  "/:id",
  zodValidate({
    part: "params",
    schema: BlogIdParamSchema,
  }),
  controller.getBlogById
);

// GET: Preview a blog.
router.get(
  "/:id/preview",
  zodValidate({
    part: "params",
    schema: BlogIdParamSchema,
  }),
  controller.previewBlog
);

// PATCH: Update a blog.
router.patch(
  "/:id",
  zodValidate({
    part: "params",
    schema: BlogIdParamSchema,
  }),
  zodValidate({
    part: "body",
    schema: UpdateBlogSchema,
  }),
  controller.updateBlog
);

// PATCH: Archive a blog.
router.patch(
  "/:id/archive",
  zodValidate({
    part: "params",
    schema: BlogIdParamSchema,
  }),
  controller.archiveBlog
);

// DELETE: Delete a blog.
router.delete(
  "/:id",
  zodValidate({
    part: "params",
    schema: BlogIdParamSchema,
  }),
  controller.deleteBlog
);

module.exports = router;
