// backend/src/modules/tasks/tasks.service.js
const { prisma } = require("../../../db");
class TaskService {
  async createTask(projectId, taskData, creatorId) {
    // Get user to check role
    const user = await prisma.users.findUnique({ where: { id: creatorId } });
    const project = await prisma.projects.findUnique({ where: { id: projectId } });
    if (!project) throw new Error("Project not found");

    // Verify user is part of the project OR is a leader/supervisor/admin/hr
    const projectAssignment = await prisma.project_assignments.findFirst({
      where: {
        project_id: projectId,
        employee_id: creatorId,
      },
    });

    const isAuthorized =
      projectAssignment ||
      project.leader_id === creatorId ||
      ["supervisor", "admin", "hr"].includes(user?.role);

    if (!isAuthorized) {
      throw new Error(
        "You do not have permission to create tasks for this project",
      );
    }

    // Generate task number
    const lastTask = await prisma.tasks.findFirst({
      where: { project_id: projectId },
      orderBy: { id: "desc" },
    });

    const taskNumber = lastTask
      ? `TASK-${Number(lastTask.task_number.split("-")[1]) + 1}`
      : "TASK-1";

    // Create task
    const task = await prisma.tasks.create({
      data: {
        project_id: projectId,
        task_number: taskNumber,
        title: taskData.title,
        description: taskData.description || null,
        deadline: taskData.deadline ? new Date(taskData.deadline) : null,
        status: taskData.status || "pending",
        assigned_to: taskData.assigned_to || null,
        created_by: creatorId,
      },
    });

    // Fetch task with related user information
    const fullTask = await prisma.tasks.findUnique({
      where: { id: task.id },
      include: {
        assigned_user: {
          select: { id: true, name: true, email: true },
        },
        creator: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return fullTask;
  }

  async updateTask(taskId, userId, updateData) {
    const user = await prisma.users.findUnique({ where: { id: userId } });
    const task = await prisma.tasks.findUnique({
      where: { id: taskId },
      include: { projects: true },
    });

    if (!task) {
      throw new Error("Task not found");
    }

    // Allow if user is creator, assigned person, leader, OR supervisor/admin/hr
    const canUpdate =
      task.created_by === userId ||
      task.assigned_to === userId ||
      task.projects?.leader_id === userId ||
      ["supervisor", "admin", "hr"].includes(user?.role);

    if (!canUpdate) {
      throw new Error("You do not have permission to update this task");
    }

    // Update task
    const updatedTask = await prisma.tasks.update({
      where: { id: taskId },
      data: {
        ...(updateData.title && { title: updateData.title }),
        ...(updateData.description !== undefined && {
          description: updateData.description,
        }),
        ...(updateData.deadline && {
          deadline: new Date(updateData.deadline),
        }),
        ...(updateData.status && { status: updateData.status }),
        ...(updateData.assigned_to && {
          assigned_to: updateData.assigned_to,
        }),
        updated_at: new Date(),
      },
      include: {
        assigned_user: {
          select: { id: true, name: true, email: true },
        },
        creator: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return updatedTask;
  }

  async getTasksByProject(projectId, userId) {
    const user = await prisma.users.findUnique({ where: { id: userId } });
    const project = await prisma.projects.findUnique({ where: { id: projectId } });

    const isPrivileged =
      project?.leader_id === userId ||
      ["supervisor", "admin", "hr"].includes(user?.role);

    const where = isPrivileged
      ? { project_id: projectId }
      : {
          project_id: projectId,
          OR: [{ created_by: userId }, { assigned_to: userId }],
        };

    const tasks = await prisma.tasks.findMany({
      where,
      include: {
        assigned_user: {
          select: { id: true, name: true, email: true },
        },
        creator: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { created_at: "desc" },
    });

    return tasks;
  }

  async getTaskById(taskId, userId) {
    const user = await prisma.users.findUnique({ where: { id: userId } });
    const task = await prisma.tasks.findUnique({
      where: { id: taskId },
      include: {
        assigned_user: {
          select: { id: true, name: true, email: true },
        },
        creator: {
          select: { id: true, name: true, email: true },
        },
        projects: {
          select: { id: true, name: true, leader_id: true },
        },
      },
    });

    if (!task) {
      throw new Error("Task not found");
    }

    // Verify user has access to this task
    const canView =
      task.created_by === userId ||
      task.assigned_to === userId ||
      task.projects?.leader_id === userId ||
      ["supervisor", "admin", "hr"].includes(user?.role);

    if (!canView) {
      throw new Error("You do not have permission to view this task");
    }

    return task;
  }

  async deleteTask(taskId, userId) {
    const user = await prisma.users.findUnique({ where: { id: userId } });
    const task = await prisma.tasks.findUnique({
      where: { id: taskId },
      include: { projects: true },
    });

    if (!task) {
      throw new Error("Task not found");
    }

    // Creator, project leader, supervisor, admin, or hr can delete task
    const canDelete =
      task.created_by === userId ||
      task.projects?.leader_id === userId ||
      ["supervisor", "admin", "hr"].includes(user?.role);

    if (!canDelete) {
      throw new Error("You do not have permission to delete this task");
    }

    await prisma.tasks.delete({
      where: { id: taskId },
    });

    return { message: "Task deleted successfully" };
  }

  async getMyTasks(userId) {
    // Get all tasks assigned to or created by the user
    const tasks = await prisma.tasks.findMany({
      where: {
        OR: [{ created_by: userId }, { assigned_to: userId }],
      },
      include: {
        assigned_user: {
          select: { id: true, name: true, email: true },
        },
        creator: {
          select: { id: true, name: true, email: true },
        },
        projects: {
          select: { id: true, name: true },
        },
      },
      orderBy: { created_at: "desc" },
    });

    return tasks;
  }

  async getProjectTeamMembers(projectId) {
    const members = await prisma.project_assignments.findMany({
      where: { project_id: projectId },
      include: {
        users: {
          select: { id: true, name: true, email: true, job_title: true },
        },
      },
    });

    return members.map((m) => m.users);
  }

  async addTaskUpdate(taskId, userId, content) {
    const task = await prisma.tasks.findUnique({
      where: { id: parseInt(taskId, 10) },
    });
    if (!task) throw new Error("Task not found");

    return prisma.crm_activities.create({
      data: {
        user_id: parseInt(userId, 10),
        task_id: task.id,
        project_id: task.project_id,
        type: "task_update",
        content: String(content || "").trim(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            role: true,
            avatar_url: true,
            job_title: true,
          },
        },
      },
    });
  }

  async getTaskUpdates(taskId) {
    return prisma.crm_activities.findMany({
      where: { task_id: parseInt(taskId, 10) },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            role: true,
            avatar_url: true,
            job_title: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
    });
  }

  async getTeamPerformanceAnalytics({ userId, role, projectId }) {
    let whereTasks = {};
    if (projectId) {
      whereTasks.project_id = Number(projectId);
    } else if (role === "employee") {
      const assignments = await prisma.project_assignments.findMany({
        where: { employee_id: Number(userId) },
        select: { project_id: true },
      });
      const pids = assignments
        .map((a) => a.project_id)
        .filter((pid) => pid != null);

      whereTasks = {
        OR: [
          ...(pids.length > 0 ? [{ project_id: { in: pids } }] : []),
          { assigned_to: Number(userId) },
          { created_by: Number(userId) },
        ],
      };
    }

    const [tasks, users] = await Promise.all([
      prisma.tasks.findMany({
        where: whereTasks,
        include: {
          assigned_user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar_url: true,
              job_title: true,
            },
          },
        },
        orderBy: { created_at: "desc" },
      }),
      prisma.users.findMany({
        where: { is_active: true },
        select: {
          id: true,
          name: true,
          email: true,
          avatar_url: true,
          job_title: true,
          role: true,
        },
      }),
    ]);

    const { calculateTeamMetrics } = require("./tasks.analytics");
    return calculateTeamMetrics(tasks, users);
  }
}

module.exports = new TaskService();

