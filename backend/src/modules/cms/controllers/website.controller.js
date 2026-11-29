const websiteService = require("../services/website.service");

exports.getPublishingWebsites = async (_req, res, next) => {
  try {
    const websites = await websiteService.getPublishingWebsites();
    return res.status(200).json({
      success: true,
      message: "CMS publishing websites fetched successfully",
      data: websites,
    });
  } catch (error) {
    next(error);
  }
};
