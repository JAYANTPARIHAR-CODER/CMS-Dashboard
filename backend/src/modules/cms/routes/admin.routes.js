const router = require("express").Router();

const requireMainAdmin = require("../middleware/requireMainAdmin");
const zodValidate = require("../../../middleware/zodValidate");

const {
  AssignCmsAdminSchema,
  CmsAdminUserIdParamSchema,
  UpdateCmsSettingsSchema,
} = require("../validators/admin.validation");

const controller = require("../controllers/admin.controller");

// All routes in this file require Main Admin permission.
router.use(requireMainAdmin);

// GET: List all CMS Admins.
router.get("/", controller.getCmsAdmins);

// POST: Assign a user as CMS Admin.
router.post(
  "/",
  zodValidate({
    part: "body",
    schema: AssignCmsAdminSchema,
  }),
  controller.assignCmsAdmin,
);

// DELETE: Revoke CMS Admin access.
router.delete(
  "/:userId",
  zodValidate({
    part: "params",
    schema: CmsAdminUserIdParamSchema,
  }),
  controller.revokeCmsAdmin,
);

// GET: Retrieve CMS settings.
router.get("/settings", controller.getCmsSettings);

// PATCH: Update CMS settings.
router.patch(
  "/settings",
  zodValidate({
    part: "body",
    schema: UpdateCmsSettingsSchema,
  }),
  controller.updateCmsSettings,
);

module.exports = router;