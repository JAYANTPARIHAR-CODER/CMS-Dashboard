// the actual business logic and database operations for CMS Admin management.
const { prisma } = require("../../../../db");

// max cms admins we can  appoint is 5;
const MAX_CMS_ADMINS_KEY = "max_cms_admins";
const DEFAULT_MAX_CMS_ADMINS = 5;

// Helper to create errors understood by the application.
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.status = statusCode;
  return error;
};

// Read the configured CMS Admin limit.
const getMaxCmsAdmins = async (tx = prisma) => {
  const setting = await tx.cmsSetting.findUnique({
    where: {
      key: MAX_CMS_ADMINS_KEY,
    },
  });

  if (!setting) {
    return DEFAULT_MAX_CMS_ADMINS;
  }

  const limit = Number(setting.value);

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw createError("Invalid CMS Admin limit configuration", 500);
  }

  return limit;
};

// 1. Fetch all CMS Admins.
exports.getCmsAdmins = async () => {
  return prisma.cmsAdmin.findMany({
    orderBy: {
      assignedAt: "desc",
    },
    include: {
      user: {
        select: {
          id: true,
          userid: true,
          name: true,
          email: true,
          role: true,
          is_active: true,
        },
      },
      assigner: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

// 2. Assign a user as CMS Admin.
exports.assignCmsAdmin = async (userId, assignedBy) => {
  try {
    return await prisma.$transaction(
      async (tx) => {
        // Check whether the target user exists.
        const user = await tx.users.findUnique({
          where: {
            id: userId,
          },
          select: {
            id: true,
            role: true,
            is_active: true,
            status: true,
          },
        });

        if (!user) {
          throw createError("User not found", 404);
        }

        if (
          !user.is_active ||
          user.status === "inactive"
        ) {
          throw createError("Cannot assign an inactive user", 400);
        }

        // Main Admins already have full CMS access.
        const role = String(user.role || "").toLowerCase();

        if (["admin", "super_admin"].includes(role)) {
          throw createError(
            "This user already has Main Admin access",
            400,
          );
        }

        // Check whether this user already has a CMS Admin record.
        const existingRecord = await tx.cmsAdmin.findUnique({
          where: {
            userId,
          },
        });

        if (existingRecord?.isActive && !existingRecord.revokedAt) {
          throw createError("User is already a CMS Admin", 409);
        }

        // Enforce the configured maximum admin limit.
        const maxAdmins = await getMaxCmsAdmins(tx);

        const activeAdminCount = await tx.cmsAdmin.count({
          where: {
            isActive: true,
            revokedAt: null,
          },
        });

        if (activeAdminCount >= maxAdmins) {
          throw createError(
            `CMS Admin limit reached. Maximum allowed: ${maxAdmins}`,
            409,
          );
        }

        // Reactivate an old record or create a new one.
        if (existingRecord) {
          return tx.cmsAdmin.update({
            where: {
              userId,
            },
            data: {
              isActive: true,
              assignedBy,
              assignedAt: new Date(),
              revokedAt: null,
            },
          });
        }

        return tx.cmsAdmin.create({
          data: {
            userId,
            assignedBy,
            isActive: true,
          },
        });
      },
      {
        isolationLevel: "Serializable",
      },
    );
  } catch (error) {
    // Concurrent transactions may conflict under Serializable isolation.
    if (error.code === "P2034") {
      throw createError(
        "Another CMS Admin operation is in progress. Please retry.",
        409,
      );
    }

    throw error;
  }
};

// 3. Revoke CMS Admin access.
exports.revokeCmsAdmin = async (userId, revokedBy) => {
  const existingRecord = await prisma.cmsAdmin.findUnique({
    where: {
      userId,
    },
  });

  if (!existingRecord || !existingRecord.isActive) {
    throw createError("Active CMS Admin record not found", 404);
  }

  return prisma.cmsAdmin.update({
    where: {
      userId,
    },
    data: {
      isActive: false,
      revokedAt: new Date(),
    },
  });
};

// 4. Fetch CMS settings.
exports.getCmsSettings = async () => {
  const maxCmsAdmins = await getMaxCmsAdmins();

  return {
    maxCmsAdmins,
    defaultValue: DEFAULT_MAX_CMS_ADMINS,
  };
};

// 5. Update CMS settings.
exports.updateCmsSettings = async (maxCmsAdmins, updatedBy) => {
  try {
    return await prisma.$transaction(
      async (tx) => {
        const activeAdminCount = await tx.cmsAdmin.count({
          where: {
            isActive: true,
            revokedAt: null,
          },
        });

        if (maxCmsAdmins < activeAdminCount) {
          throw createError(
            `Cannot set the limit below the current active CMS Admin count (${activeAdminCount})`,
            400,
          );
        }

        return tx.cmsSetting.upsert({
          where: {
            key: MAX_CMS_ADMINS_KEY,
          },
          create: {
            key: MAX_CMS_ADMINS_KEY,
            value: maxCmsAdmins,
            updatedBy,
          },
          update: {
            value: maxCmsAdmins,
            updatedBy,
          },
        });
      },
      {
        isolationLevel: "Serializable",
      },
    );
  } catch (error) {
    if (error.code === "P2034") {
      throw createError(
        "Another CMS settings operation is in progress. Please retry.",
        409,
      );
    }

    throw error;
  }
};