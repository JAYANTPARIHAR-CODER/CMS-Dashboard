const { z } = require("zod");

const UpdateProfileSchema = z
  .object({
    fullName: z.string().optional().or(z.literal("")),
    email: z.string().email().optional().or(z.literal("")),
    department: z.string().optional().or(z.literal("")),
    jobTitle: z.string().optional().or(z.literal("")),
    phoneNumber: z.string().optional().or(z.literal("")),
    joinDate: z.string().optional().or(z.literal("")),
    biography: z.string().optional().or(z.literal("")),
    avatar: z.string().optional().or(z.literal("")),
    avatar_url: z.string().optional().or(z.literal("")),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

const ProfileIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

module.exports = { UpdateProfileSchema, ProfileIdSchema };
