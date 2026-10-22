const { z } = require("zod");

const TaskStatusEnum = z.enum([
  "pending",
  "in-progress",
  "in_progress",
  "completed",
  "done",
  "cancelled",
]);

const CreateTaskBodySchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().optional(),
  deadline: z.string().optional(),
  status: TaskStatusEnum.optional(),
  assigned_to: z.coerce.number().positive().nullable().optional(),
});

const UpdateTaskBodySchema = z.object({
  title: z.string().trim().min(1).optional(),
  description: z.string().nullable().optional(),
  deadline: z.string().optional(),
  status: TaskStatusEnum.optional(),
  assigned_to: z.coerce.number().positive().nullable().optional(),
});

const ProjectIdParamSchema = z.object({
  projectId: z.coerce.number().positive(),
});

const TaskIdParamSchema = z.object({
  taskId: z.coerce.number().positive(),
});

module.exports = {
  CreateTaskBodySchema,
  TaskIdParamSchema,
  UpdateTaskBodySchema,
  ProjectIdParamSchema,
};
