// backend/src/modules/tasks/tasks.controller.js
const taskService = require("./tasks.service");
const { successResponse, errorResponse } = require("../../utils/apiResponse");

exports.createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.user.id;
    const { title, description, deadline, status, assigned_to } = req.body;

    if (!title) {
      return errorResponse(res, "Task title is required", 400);
    }

    const task = await taskService.createTask(
      parseInt(projectId, 10),
      {
        title,
        description,
        deadline,
        status,
        assigned_to: assigned_to ? parseInt(assigned_to, 10) : null,
      },
      userId,
    );

    try {
      const { getIO } = require("../../socket");
      const io = getIO();
      if (io) {
        io.emit("task_updated", { taskId: task.id, projectId });
        io.emit("project_updated", { projectId });
      }
    } catch (_sockErr) {}

    successResponse(res, task, "Task created successfully", 201);
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const userId = req.user.id;
    const { title, description, deadline, status, assigned_to } = req.body;

    // Build update payload — only include assigned_to when explicitly sent
    const updatePayload = { title, description, deadline, status };
    if (assigned_to !== undefined) {
      updatePayload.assigned_to = assigned_to
        ? parseInt(assigned_to, 10)
        : null;
    }

    const task = await taskService.updateTask(
      parseInt(taskId, 10),
      userId,
      updatePayload,
    );

    try {
      const { getIO } = require("../../socket");
      const io = getIO();
      if (io) {
        io.emit("task_updated", { taskId: task.id, projectId: task.project_id });
        io.emit("project_updated", { projectId: task.project_id });
      }
    } catch (_sockErr) {}

    successResponse(res, task, "Task updated successfully");
  } catch (err) {
    errorResponse(
      res,
      err.message,
      err.message.includes("permission") ? 403 : 400,
    );
  }
};

exports.getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.user.id;

    const tasks = await taskService.getTasksByProject(
      parseInt(projectId, 10),
      userId,
    );

    successResponse(res, tasks, "Project tasks retrieved");
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const { taskId } = req.params;
    const userId = req.user.id;

    const task = await taskService.getTaskById(parseInt(taskId, 10), userId);

    successResponse(res, task, "Task details retrieved");
  } catch (err) {
    errorResponse(
      res,
      err.message,
      err.message.includes("permission") ? 403 : 404,
    );
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const userId = req.user.id;

    await taskService.deleteTask(parseInt(taskId, 10), userId);

    try {
      const { getIO } = require("../../socket");
      const io = getIO();
      if (io) {
        io.emit("task_updated", { taskId });
        io.emit("project_updated", {});
      }
    } catch (_sockErr) {}

    successResponse(res, null, "Task deleted successfully");
  } catch (err) {
    errorResponse(
      res,
      err.message,
      err.message.includes("permission") ? 403 : 404,
    );
  }
};

exports.getMyTasks = async (req, res) => {
  try {
    const userId = req.user.id;

    const tasks = await taskService.getMyTasks(userId);

    successResponse(res, tasks, "User tasks retrieved");
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.getProjectTeamMembers = async (req, res) => {
  try {
    const { projectId } = req.params;

    const members = await taskService.getProjectTeamMembers(
      parseInt(projectId, 10),
    );

    successResponse(res, members, "Project team members retrieved");
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.addTaskUpdate = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { content } = req.body;
    if (!content || !content.trim()) {
      return errorResponse(res, "Update content is required", 400);
    }

    const activity = await taskService.addTaskUpdate(
      taskId,
      req.user.id,
      content,
    );
    successResponse(res, activity, "Task update added successfully", 201);
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.getTaskUpdates = async (req, res) => {
  try {
    const { taskId } = req.params;
    const updates = await taskService.getTaskUpdates(taskId);
    successResponse(res, updates, "Task updates retrieved successfully");
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.getTeamPerformanceAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    const { projectId } = req.query;

    const analytics = await taskService.getTeamPerformanceAnalytics({
      userId,
      role,
      projectId: projectId ? parseInt(projectId, 10) : null,
    });

    successResponse(res, analytics, "Team performance analytics retrieved");
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};


