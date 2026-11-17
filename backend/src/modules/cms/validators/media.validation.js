const { z } = require("zod");

// Validate media ID in URL parameters.
const MediaIdParamSchema = z.object({
  id: z.string().uuid(),
});

//Media Alt Text
const UpdateMediaAltTextSchema = z.object({
  altText: z.string().trim().max(500).nullable(),
});

module.exports = {
  MediaIdParamSchema,
  UpdateMediaAltTextSchema,
};
