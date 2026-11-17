const router = require("express").Router();

const zodValidate = require("../../../middleware/zodValidate");

const {
  CreateDestinationSchema,
} = require("../validators/destination.validation");

const controller = require("../controllers/destination.controller");

// POST /api/cms/destinations
router.post(
  "/",
  zodValidate({
    part: "body",
    schema: CreateDestinationSchema,
  }),
  controller.createDestination
);

module.exports = router;
