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

router.post("/:destinationId/publish", controller.publishDestination);
router.post("/:destinationId/schedule", controller.scheduleDestination);
router.post("/:destinationId/reschedule", controller.rescheduleDestination);
router.patch("/:destinationId/reschedule", controller.rescheduleDestination);
router.post("/:destinationId/cancel", controller.cancelDestination);

module.exports = router;
