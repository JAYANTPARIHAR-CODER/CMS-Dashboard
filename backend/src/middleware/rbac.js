const { errorResponse } = require("../utils/apiResponse");

exports.authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) return errorResponse(res, "Unauthorized", 401);

    const userRole = String(req.user.role || "").toLowerCase();
    const allowedRoles = roles.map((r) => String(r).toLowerCase());

    if (!allowedRoles.includes(userRole))
      return errorResponse(
        res,
        `Access denied. Required: ${roles.join(" or ")}`,
        403,
      );

    next();
  };
