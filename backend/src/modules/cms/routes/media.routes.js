const router = require("express").Router();
const zodValidate = require("../../../middleware/zodValidate");

const {
  MediaIdParamSchema,
  UpdateMediaAltTextSchema,
} = require("../validators/media.validation");
const uploadMedia = require("../middleware/uploadMedia");
const controller = require("../controllers/media.controller");

// POST /api/cms/media/upload
router.post(
  "/upload",
  uploadMedia.single("file"),
  controller.uploadMedia
);

// GET: Fetch all uploaded media.
router.get("/", controller.getAllMedia);
// DELETE: Delete media.
router.delete(
  "/:id",
  zodValidate({
    part: "params",
    schema: MediaIdParamSchema,
  }),
  controller.deleteMedia
);

// PATCH: Update media alt text.
router.patch(
  "/:id/alt-text",
  zodValidate({
    part: "params",
    schema: MediaIdParamSchema,
  }),
  zodValidate({
    part: "body",
    schema: UpdateMediaAltTextSchema,
  }),
  controller.updateMediaAltText
);

module.exports = router;
