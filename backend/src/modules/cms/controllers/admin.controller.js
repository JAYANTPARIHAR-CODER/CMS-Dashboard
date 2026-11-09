const adminService = require("../services/admin.service");

// GET /api/cms/admins
exports.getCmsAdmins = async (req, res, next) => {
  try {
    const admins = await adminService.getCmsAdmins();

    return res.status(200).json({
      success: true,
      message: "CMS Admins fetched successfully",
      data: admins,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/cms/admins
exports.assignCmsAdmin = async (req, res, next) => {
  try {
    const { userId } = req.body;

    const result = await adminService.assignCmsAdmin(
      userId,
      req.cmsUser.id,
    );

    return res.status(201).json({
      success: true,
      message: "CMS Admin assigned successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/cms/admins/:userId
exports.revokeCmsAdmin = async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);

    const result = await adminService.revokeCmsAdmin(
      userId,
      req.cmsUser.id,
    );

    return res.status(200).json({
      success: true,
      message: "CMS Admin access revoked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/cms/admins/settings
exports.getCmsSettings = async (req, res, next) => {
  try {
    const settings = await adminService.getCmsSettings();

    return res.status(200).json({
      success: true,
      message: "CMS settings fetched successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/cms/admins/settings
exports.updateCmsSettings = async (req, res, next) => {
  try {
    const { maxCmsAdmins } = req.body;

    const settings = await adminService.updateCmsSettings(
      maxCmsAdmins,
      req.cmsUser.id,
    );

    return res.status(200).json({
      success: true,
      message: "CMS settings updated successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};