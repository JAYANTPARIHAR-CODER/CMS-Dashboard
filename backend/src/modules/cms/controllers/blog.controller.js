const blogService = require("../services/blog.service");

exports.getPublishedBlogs = async (req, res, next) => {
  try {
    const result = await blogService.getPublishedBlogs(req.query);
    return res.status(200).json({
      success: true,
      message: "Published blogs fetched successfully",
      data: result.blogs,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/cms/blogs
exports.createBlog = async (req, res, next) => {
  try {
    const blog = await blogService.createBlog(
      req.body,
      req.cmsUser.id
    );

    return res.status(201).json({
      success: true,
      message: "Blog created successfully",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/cms/blogs
exports.getBlogs = async (req, res, next) => {
  try {
    const result = await blogService.getBlogs(req.query);

    return res.status(200).json({
      success: true,
      message: "Blogs fetched successfully",
      data: result.blogs,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/cms/blogs/:id
exports.getBlogById = async (req, res, next) => {
  try {
    const blog = await blogService.getBlogById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Blog fetched successfully",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/cms/blogs/:id
exports.updateBlog = async (req, res, next) => {
  try {
    const blog = await blogService.updateBlog(
      req.params.id,
      req.body,
      req.cmsUser.id
    );

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      data: blog,
    });
  } catch (error) {
    console.error("[CMS blog update failed]", {
      blogId: req.params.id,
      cmsUserId: req.cmsUser?.id,
      status: error.status || 500,
      code: error.code || null,
      message: error.message || "Unknown CMS blog update error",
    });
    next(error);
  }
};

// PATCH /api/cms/blogs/:id/archive
exports.archiveBlog = async (req, res, next) => {
  try {
    const blog = await blogService.archiveBlog(
      req.params.id,
      req.cmsUser.id
    );

    return res.status(200).json({
      success: true,
      message: "Blog archived successfully",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/cms/blogs/:id
exports.deleteBlog = async (req, res, next) => {
  try {
    await blogService.deleteBlog(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/cms/blogs/:id/preview
exports.previewBlog = async (req, res, next) => {
  try {
    const blog = await blogService.previewBlog(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Blog preview fetched successfully",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

