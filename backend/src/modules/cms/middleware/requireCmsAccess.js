const { prisma } = require("../../../../db");
const { errorResponse } = require("../../../utils/apiResponse");

const requireCmsAccess = async (req, res, next) => {
  try {
    // 1. Check whether the existing authentication middleware
    // has attached a user to the request.
    if (!req.user?.id) {
      return errorResponse(res, "Unauthorized", 401);
    }

    // 2. Fetch the latest user information from the database.
    // We don't rely on the potentially outdated JWT role.
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        role: true,
        status: true,
        is_active: true,
      },
    });

    // 3. Verify that the account exists and is active.
    if (
      !user ||
      user.is_active === false ||
      user.status === "inactive"
    ) {
      return errorResponse(res, "Account blocked", 403);
    }

    // 4. Main Admin automatically receives full CMS access.
    const mainAdminRoles = ["admin", "super_admin","supervisor"];

    if (mainAdminRoles.includes(String(user.role || "").toLowerCase())) {
      req.cmsUser = {
        id: user.id,
        role: user.role,
        isMainAdmin: true,
      };

      return next();
    }

    // 5. Other users must have an active CMS Admin assignment.
    const cmsAdmin = await prisma.cmsAdmin.findFirst({
      where: {
        userId: user.id,
        isActive: true,
        revokedAt: null,
      },
      select: {
        id: true,
        userId: true,
      },
    });

    if (!cmsAdmin) {
      return errorResponse(res, "CMS access denied", 403);
    }

    // 6. Attach verified CMS identity for downstream controllers.
    req.cmsUser = {
      id: user.id,
      role: user.role,
      isMainAdmin: false,
      cmsAdminId: cmsAdmin.id,
    };

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = requireCmsAccess;
