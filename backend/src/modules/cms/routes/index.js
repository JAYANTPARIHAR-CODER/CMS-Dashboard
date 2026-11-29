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
router.use("/blogs", require("./blog.routes"));
router.use("/media", require("./media.routes"));
router.use("/destinations", require("./destination.routes"));
router.use("/websites", require("./website.routes"));

module.exports = router;