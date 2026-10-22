const projectService = require("./projects.service");
const { successResponse, errorResponse } = require("../../utils/apiResponse");

exports.getUserProjects = async (req, res) => {
  try {
    const userId = req.user.id;
    const projects = await projectService.getUserProjects(userId);
    successResponse(res, projects, "User projects retrieved");
  } catch (err) {
    errorResponse(res, err.message, 500);
  }
};

exports.getProjects = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const projects = await projectService.getProjectsByRole(userId, userRole);
    successResponse(res, projects, "Projects retrieved");
  } catch (err) {
    errorResponse(res, err.message, 500);
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const projectId = parseInt(req.params.id, 10);
    const project = await projectService.getProjectById(projectId);
    successResponse(res, project, "Project details retrieved");
  } catch (err) {
    errorResponse(res, err.message, 404);
  }
};

exports.assignEmployeeToProject = async (req, res) => {
  try {
    const projectId = parseInt(req.params.id, 10);
    const { employeeId } = req.body;
    const assignment = await projectService.assignEmployeeToProject(
      projectId,
      employeeId,
    );
    successResponse(res, assignment, "Employee assigned to project");
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.removeEmployeeFromProject = async (req, res) => {
  try {
    const projectId = parseInt(req.params.id, 10);
    const employeeId = parseInt(req.params.employeeId, 10);
    await projectService.removeEmployeeFromProject(projectId, employeeId);
    successResponse(res, null, "Employee removed from project");
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.createProject = async (req, res) => {
  try {
    const project = await projectService.createProject(req.body);
    successResponse(res, project, "Project created successfully", 201);
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await projectService.deleteProject(id, userId);

    successResponse(res, null, "Project deleted successfully");
  } catch (err) {
    const statusCode = err.message.includes("permission") ? 403 : 404;
    errorResponse(res, err.message, statusCode);
  }
};

exports.updateProjectProgress = async (req, res) => {
  try {
    const { id } = req.params;
    const { progress } = req.body;
    const project = await projectService.updateProjectProgress(
      id,
      progress,
      req.user.id,
    );
    try {
      const { getIO } = require("../../socket");
      const io = getIO();
      if (io) {
        io.emit("project_updated", { projectId: Number(id), progress });
      }
    } catch (_sockErr) {}
    successResponse(res, project, "Project progress updated");
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.updateProjectStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { project_status, status } = req.body;
    const targetStatus = project_status || status;
    if (!targetStatus) {
      return errorResponse(res, "project_status or status is required", 400);
    }
    const project = await projectService.updateProject(
      id,
      { project_status: targetStatus },
      req.user.id,
    );
    try {
      const { getIO } = require("../../socket");
      const io = getIO();
      if (io) {
        io.emit("project_updated", { projectId: Number(id), status: targetStatus });
      }
    } catch (_sockErr) {}
    return successResponse(res, project, "Project status updated successfully");
  } catch (err) {
    const statusCode = err.message.includes("can update projects") ? 403 : 400;
    return errorResponse(res, err.message, statusCode);
  }
};

exports.getProjectStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await projectService.getProjectStatus(id, req.user.id);
    successResponse(res, project, "Project status retrieved");
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const projectData = req.body;

    // req.user.id aapke authentication middleware se aana chahiye
    const userId = req.user.id;

    const project = await projectService.updateProject(id, projectData, userId);

    return successResponse(res, project, "Project updated successfully");
  } catch (err) {
    // Agar authorization fail hui toh 403 (Forbidden), warna 400 (Bad Request)
    const statusCode = err.message.includes("can update projects") ? 403 : 400;
    return errorResponse(res, err.message, statusCode);
  }
};

exports.assignProjectLeader = async (req, res) => {
  try {
    const { id } = req.params;
    const { leaderId } = req.body;
    const project = await projectService.assignProjectLeader(
      id,
      leaderId,
      req.user.id,
    );
    successResponse(res, project, "Project leader assigned");
  } catch (err) {
    errorResponse(res, err.message, 400);
  }
};

exports.getClientProjects = async (req, res) => {
  try {
    const clientId = req.user.clientId || req.user.userid;
    const userId = req.user.id;
    const projects = await projectService.getClientProjects(clientId, userId);
    successResponse(res, projects, "Client projects retrieved");
  } catch (err) {
    errorResponse(res, err.message, 500);
  }
};

exports.getAllClients = async (_req, res) => {
  try {
    const clients = await projectService.getAllClients();
    successResponse(res, clients, "Clients retrieved");
  } catch (err) {
    errorResponse(res, err.message, 500);
  }
};
