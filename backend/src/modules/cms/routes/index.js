const router = require("express").Router();

const authenticate = require("../../../middleware/auth");
const requireCmsAccess = require("../middleware/requireCmsAccess");

// All CMS routes require authentication and CMS access.
router.use(authenticate, requireCmsAccess);

// Verify the currently authenticated user's CMS access.
router.get("/me", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "CMS access verified",
    data: {
      userId: req.cmsUser.id,
      role: req.cmsUser.role,
      isMainAdmin: req.cmsUser.isMainAdmin,
    },
  });
});
//CMS Admin management routes
router.use("/admins", require("./admin.routes"));

module.exports = router;