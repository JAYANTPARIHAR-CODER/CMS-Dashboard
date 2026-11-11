// this is Only for super_admin - CMS Admin management and settings

const { prisma } = require("../../../../db");
const { errorResponse } = require("../../../utils/apiResponse");

const requireMainAdmin = async (req, res, next) => {
  try {
    if (!req.user?.id) {
      return errorResponse(res, "Unauthorized", 401);
    }

    // Fetch the latest user details from the database.
    const user = await prisma.users.findUnique({
      where: {
        id: req.user.id,
      },
      select: {
        id: true,
        role: true,
        status: true,
        is_active: true,
      },
    });

    // Verify that the account is active.
    if (
      !user ||
      user.is_active === false ||
      user.status === "inactive"
    ) {
      return errorResponse(res, "Account blocked", 403);
    }

    // Only super_admin can perform Main Admin operations.
    const mainAdminRoles = ["admin", "super_admin","supervisor" ];

    if (!mainAdminRoles.includes(String(user.role || "").toLowerCase())) {
      return errorResponse(
        res,
        "Main Admin access required",
        403
      );
    }

    req.cmsUser = {
      id: user.id,
      role: user.role,
      isMainAdmin: true,
    };

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = requireMainAdmin;