// backend/src/modules/tasks/tasks.service.js
const { prisma } = require("../../../db");

async function syncProjectProgress(projectId) {
  if (!projectId) return;
  try {
    const pId = Number(projectId);
    const tasks = await prisma.tasks.findMany({
      where: { project_id: pId },
      select: { status: true },
    });
    if (tasks.length === 0) {
      await prisma.projects.update({
        where: { id: pId },
        data: { progress: 0 },
      });
      return;
    }
    const completed = tasks.filter(
      (t) => {
        const s = String(t.status || "").toLowerCase().trim();
        return s === "completed" || s === "done";
      },
    ).length;
    const progress = Math.round((completed / tasks.length) * 100);
    await prisma.projects.update({
      where: { id: pId },
      data: { progress },
    });
    try {
      const { getIO } = require("../../socket");
      const io = getIO();
      if (io) {
        io.emit("project_updated", { projectId: pId, progress });
        io.emit("task_updated", { projectId: pId });
      }
    } catch (_sockErr) {}
  } catch (err) {
    console.error("Failed to sync project progress:", err.message);
  }
}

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

    // Generate task number using regex to safely extract numeric part
    const lastTask = await prisma.tasks.findFirst({
      where: { project_id: projectId },
      orderBy: { id: "desc" },
    });

    let nextSeq = 1;
    if (lastTask?.task_number) {
      const match = lastTask.task_number.match(/\d+$/);
      if (match) nextSeq = parseInt(match[0], 10) + 1;
    }
    const taskNumber = `TASK-${nextSeq}`;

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

    await syncProjectProgress(projectId);
    return fullTask;
  }

  async updateTask(taskId, userId, updateData) {
    const numericTaskId = Number(taskId);
    const numericUserId = Number(userId);

    const user = await prisma.users.findUnique({ where: { id: numericUserId } });
    const task = await prisma.tasks.findUnique({
      where: { id: numericTaskId },
      include: { projects: true },
    });

    if (!task) {
      throw new Error("Task not found");
    }

    const isProjectMember = task.project_id
      ? await prisma.project_assignments.findFirst({
          where: {
            project_id: task.project_id,
            employee_id: numericUserId,
          },
        })
      : null;

    // Allow if user is creator, assigned person, leader, project member, OR supervisor/admin/hr/super_admin
    const isPrivileged =
      Number(task.created_by) === numericUserId ||
      Number(task.projects?.leader_id) === numericUserId ||
      ["supervisor", "admin", "hr", "super_admin", "superadmin"].includes(
        String(user?.role || "").toLowerCase(),
      );
    const isAssignee = Number(task.assigned_to) === numericUserId;
    const canUpdate = isPrivileged || isAssignee || Boolean(isProjectMember);

    if (!canUpdate) {
      throw new Error("You do not have permission to update this task");
    }

    if (!isPrivileged && !isAssignee) {
      if (updateData.title || updateData.deadline || updateData.assigned_to !== undefined) {
        throw new Error("Only assignees, project leaders, or supervisors can modify task details");
      }
    }

    const nextStatus = updateData.status
      ? updateData.status === "in_progress"
        ? "in-progress"
        : updateData.status
      : undefined;

    // Update task
    const updatedTask = await prisma.tasks.update({
      where: { id: numericTaskId },
      data: {
        ...(updateData.title && { title: updateData.title }),
        ...(updateData.description !== undefined && {
          description: updateData.description,
        }),
        ...(updateData.deadline && {
          deadline: new Date(updateData.deadline),
        }),
        ...(nextStatus && { status: nextStatus }),
        ...(updateData.assigned_to !== undefined && {
          assigned_to: updateData.assigned_to
            ? Number(updateData.assigned_to)
            : null,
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

    await syncProjectProgress(task.project_id);
    return updatedTask;
  }

  async getTasksByProject(projectId, userId) {
    const numericProjectId = Number(projectId);
    const numericUserId = Number(userId);

    const user = await prisma.users.findUnique({ where: { id: numericUserId } });
    const project = await prisma.projects.findUnique({
      where: { id: numericProjectId },
    });

    if (!project) {
      throw new Error("Project not found");
    }

    const isMember = await prisma.project_assignments.findFirst({
      where: {
        project_id: numericProjectId,
        employee_id: numericUserId,
      },
    });

    const isPrivileged =
      Number(project?.leader_id) === numericUserId ||
      Boolean(isMember) ||
      ["supervisor", "admin", "hr"].includes(user?.role);

    const where = isPrivileged
      ? { project_id: numericProjectId }
      : {
          project_id: numericProjectId,
          OR: [
            { created_by: numericUserId },
            { assigned_to: numericUserId },
          ],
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
    const numericTaskId = Number(taskId);
    const numericUserId = Number(userId);

    const user = await prisma.users.findUnique({ where: { id: numericUserId } });
    const task = await prisma.tasks.findUnique({
      where: { id: numericTaskId },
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

    const isMember = task.project_id
      ? await prisma.project_assignments.findFirst({
          where: {
            project_id: task.project_id,
            employee_id: numericUserId,
          },
        })
      : null;

    // Verify user has access to this task
    const canView =
      Number(task.created_by) === numericUserId ||
      Number(task.assigned_to) === numericUserId ||
      Number(task.projects?.leader_id) === numericUserId ||
      Boolean(isMember) ||
      ["supervisor", "admin", "hr"].includes(user?.role);

    if (!canView) {
      throw new Error("You do not have permission to view this task");
    }

    return task;
  }

  async deleteTask(taskId, userId) {
    const numericTaskId = Number(taskId);
    const numericUserId = Number(userId);

    const user = await prisma.users.findUnique({ where: { id: numericUserId } });
    const task = await prisma.tasks.findUnique({
      where: { id: numericTaskId },
      include: { projects: true },
    });

    if (!task) {
      throw new Error("Task not found");
    }

    // Creator, project leader, supervisor, admin, or hr can delete task
    const canDelete =
      Number(task.created_by) === numericUserId ||
      Number(task.projects?.leader_id) === numericUserId ||
      ["supervisor", "admin", "hr"].includes(user?.role);

    if (!canDelete) {
      throw new Error("You do not have permission to delete this task");
    }

    await prisma.tasks.delete({
      where: { id: numericTaskId },
    });

    await syncProjectProgress(task.project_id);
    return { message: "Task deleted successfully" };
  }

  async getMyTasks(userId) {
    const numericUserId = Number(userId);
    // Get all tasks assigned to or created by the user
    const tasks = await prisma.tasks.findMany({
      where: {
        OR: [{ created_by: numericUserId }, { assigned_to: numericUserId }],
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
    const numericProjectId = Number(projectId);
    const members = await prisma.project_assignments.findMany({
      where: { project_id: numericProjectId },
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

