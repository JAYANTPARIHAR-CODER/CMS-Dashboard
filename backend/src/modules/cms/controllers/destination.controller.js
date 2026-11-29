const destinationService = require("../services/destination.service");

// POST /api/cms/destinations
exports.createDestination = async (req, res, next) => {
  try {
    const destination = await destinationService.createDestination(
     req.body
    );

    return res.status(201).json({
      success: true,
      message: "Website destination created successfully",
      data: destination,
    });
  } catch (error) {
    console.error("[CMS destination create failed]", {
      blogId: req.body?.blogId,
      websiteId: req.body?.websiteId,
      cmsUserId: req.cmsUser?.id,
      status: error.status || 500,
      code: error.code || null,
      message: error.message || "Unknown CMS destination error",
    });
    next(error);
  }
};

exports.publishDestination = async (req, res, next) => {
  try {
    const destination = await destinationService.publishDestination(
      req.params.destinationId,
      req.cmsUser.id
    );
    return res.status(200).json({
      success: true,
      message: "Destination published successfully",
      data: destination,
    });
  } catch (error) {
    console.error("[CMS destination publish failed]", {
      destinationId: req.params.destinationId,
      cmsUserId: req.cmsUser?.id,
      status: error.status || 500,
      code: error.code || null,
      message: error.message || "Unknown CMS publishing error",
    });
    next(error);
  }
};

exports.scheduleDestination = async (req, res, next) => {
  try {
    const destination = await destinationService.scheduleDestination(
      req.params.destinationId,
      req.body.scheduledAt,
      req.cmsUser.id
    );
    return res.status(200).json({
      success: true,
      message: "Destination scheduled successfully",
      data: destination,
    });
  } catch (error) {
    next(error);
  }
};

exports.rescheduleDestination = async (req, res, next) => {
  try {
    const destination = await destinationService.scheduleDestination(
      req.params.destinationId,
      req.body.scheduledAt,
      req.cmsUser.id
    );
    return res.status(200).json({
      success: true,
      message: "Destination rescheduled successfully",
      data: destination,
    });
  } catch (error) {
    next(error);
  }
};

exports.cancelDestination = async (req, res, next) => {
  try {
    const destination = await destinationService.cancelDestination(
      req.params.destinationId
    );
    return res.status(200).json({
      success: true,
      message: "Scheduled destination cancelled successfully",
      data: destination,
    });
  } catch (error) {
    next(error);
  }
};
