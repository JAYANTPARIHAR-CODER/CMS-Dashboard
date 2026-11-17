const { z } = require("zod");

const CreateDestinationSchema = z.object({
  blogId: z.string().uuid(),
  websiteId: z.string().uuid(),
});

const DestinationIdParamSchema = z.object({
  destinationId: z.string().uuid(),
});

module.exports = {
  CreateDestinationSchema,
  DestinationIdParamSchema,
};
