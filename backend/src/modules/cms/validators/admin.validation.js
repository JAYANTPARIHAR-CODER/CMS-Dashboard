const { z } = require("zod");

// Validate user ID in request body.
const AssignCmsAdminSchema = z.object({
  userId: z.coerce.number().int().positive(),
});

// Validate user ID in URL parameters.
const CmsAdminUserIdParamSchema = z.object({
  userId: z.coerce.number().int().positive(),
});

// Validate maximum CMS Admin limit.
const UpdateCmsSettingsSchema = z.object({
  maxCmsAdmins: z.coerce.number().int().min(1).max(100),
});

module.exports = {
  AssignCmsAdminSchema,
  CmsAdminUserIdParamSchema,
  UpdateCmsSettingsSchema,
};