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
    next(error);
  }
};
