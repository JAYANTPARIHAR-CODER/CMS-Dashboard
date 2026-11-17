const mediaService = require("../services/media.service");

// POST /api/cms/media/upload
exports.uploadMedia = async (req, res, next) => {
  try {
    const media = await mediaService.uploadMedia(
      req.file,
      req.cmsUser.id
    );

    return res.status(201).json({
      success: true,
      message: "Media uploaded successfully",
      data: media,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/cms/media
exports.getAllMedia = async (req, res, next) => {
  try {
    const result = await mediaService.getAllMedia(req.query);

    return res.status(200).json({
      success: true,
      message: "Media fetched successfully",
      data: result.media,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/cms/media/:id
exports.deleteMedia = async (req, res, next) => {
  try {
    const result = await mediaService.deleteMedia(req.params.id);

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/cms/media/:id/alt-text
exports.updateMediaAltText = async (req, res, next) => {
  try {
    const media = await mediaService.updateMediaAltText(
      req.params.id,
      req.body.altText
    );

    return res.status(200).json({
      success: true,
      message: "Media alt text updated successfully",
      data: media,
    });
  } catch (error) {
    next(error);
  }
};