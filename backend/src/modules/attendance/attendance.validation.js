const { z } = require("zod");

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD");

const AttendanceQuerySchema = z.object({
  from: dateString.optional(),
  to: dateString.optional(),
  employeeId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  status: z.enum(["active", "completed"]).optional(),
});

const AttendanceSummaryQuerySchema = z.object({
  from: dateString.optional(),
  to: dateString.optional(),
  employeeId: z.coerce.number().int().positive().optional(),
});

const AttendanceExportQuerySchema = z.object({
  // week: Monday date YYYY-MM-DD, or month: YYYY-MM
  week: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "week must be a Monday date YYYY-MM-DD")
    .optional(),
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/, "month must be YYYY-MM")
    .optional(),
  employeeId: z.coerce.number().int().positive().optional(),
});

module.exports = {
  AttendanceQuerySchema,
  AttendanceSummaryQuerySchema,
  AttendanceExportQuerySchema,
};
