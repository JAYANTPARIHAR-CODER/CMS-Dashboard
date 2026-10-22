// backend/src/modules/supervisor/supervisor.service.js
const { prisma } = require("../../../db");
const bcrypt = require("bcrypt");

class SupervisorService {
  async getAllEmployees(_supervisorId) {
    try {
      // Get all employees (you can add team filtering logic here later)
      const employees = await prisma.users.findMany({
        where: {
          role: "employee",
        },
        select: {
          id: true,
          name: true,
          email: true,
          job_title: true,
          department: true,
          status: true,
          is_active: true,
          phone_number: true,
          date_of_birth: true,
          employee_locations: {
            orderBy: { recordedAt: "desc" },
            take: 1,
            select: {
              latitude: true,
              longitude: true,
              accuracy: true,
              source: true,
              recordedAt: true,
            },
          },
        },
        orderBy: {
          name: "asc",
        },
        take: 100, // Security/Performance: bound the query
      });

      return employees.map((emp) => {
        const latestLoc = emp.employee_locations?.[0] || null;
        return {
          id: emp.id,
          name: emp.name,
          email: emp.email,
          job_title: emp.job_title,
          department: emp.department,
          status: emp.status,
          is_active: emp.is_active,
          phone_number: emp.phone_number,
          date_of_birth: emp.date_of_birth,
          latest_location: latestLoc,
          latitude: latestLoc?.latitude ?? null,
          longitude: latestLoc?.longitude ?? null,
          last_ping_at: latestLoc?.recordedAt ?? null,
          location_source: latestLoc?.source ?? null,
        };
      });
    } catch (error) {
      throw new Error(`Failed to fetch employees: ${error.message}`);
    }
  }

  async getEmployeeProjects(employeeId) {
    try {
      const projects = await prisma.projects.findMany({
        where: {
          project_assignments: {
            some: {
              employee_id: employeeId,
            },
          },
        },
        include: {
          project_assignments: {
            include: {
              users: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
          tasks: true,
        },
        take: 50, // Security/Performance: bound the query
      });

      return projects.map((project) => {
        const projectTasks = project.tasks || [];
        const totalTasks = projectTasks.length;
        const completedTasks = projectTasks.filter(
          (t) => t.status === "completed" || t.status === "done",
        ).length;
        const computedProgress =
          totalTasks > 0
            ? Math.round((completedTasks / totalTasks) * 100)
            : project.progress
              ? Number(project.progress)
              : 0;

        return {
          ...project,
          total_tasks: totalTasks,
          completed_tasks: completedTasks,
          progress: computedProgress,
        };
      });
    } catch (error) {
      throw new Error(`Failed to fetch employee projects: ${error.message}`);
    }
  }

  async getEmployeeStatus(employeeId) {
    try {
      const employee = await prisma.users.findUnique({
        where: {
          id: employeeId,
        },
        select: {
          id: true,
          name: true,
          status: true,
          is_active: true,
          email: true,
          job_title: true,
        },
      });

      return employee;
    } catch (error) {
      throw new Error(`Failed to fetch employee status: ${error.message}`);
    }
  }

  async getSupervisorProjects(_supervisorId) {
    try {
      // Get all projects created by or assigned to this supervisor
      const projects = await prisma.projects.findMany({
        include: {
          project_assignments: {
            include: {
              users: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  job_title: true,
                },
              },
            },
          },
          tasks: {
            include: {
              assigned_user: {
                select: { id: true, name: true, email: true },
              },
            },
          },
        },
        orderBy: {
          created_at: "desc",
        },
        take: 50, // Security/Performance: bound the query
      });

      return projects.map((project) => {
        const rawTasks = project.tasks || [];
        const projectTasks = rawTasks.map((t) => ({
          ...t,
          assigned_to_name: t.assigned_user?.name || null,
        }));
        const totalTasks = projectTasks.length;
        const completedTasks = projectTasks.filter(
          (t) => t.status === "completed" || t.status === "done",
        ).length;
        const computedProgress =
          totalTasks > 0
            ? Math.round((completedTasks / totalTasks) * 100)
            : project.progress
              ? Number(project.progress)
              : 0;

        return {
          ...project,
          tasks: projectTasks,
          total_tasks: totalTasks,
          completed_tasks: completedTasks,
          progress: computedProgress,
        };
      });
    } catch (error) {
      throw new Error(`Failed to fetch supervisor projects: ${error.message}`);
    }
  }

  async blockEmployeeAccess(employeeId) {
    try {
      const employee = await prisma.users.findFirst({
        where: {
          id: employeeId,
          role: "employee",
        },
      });

      if (!employee) {
        throw new Error("Employee not found");
      }

      return await prisma.users.update({
        where: {
          id: employeeId,
        },
        data: {
          status: "inactive",
          is_active: false,
          updated_at: new Date(),
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          is_active: true,
        },
      });
    } catch (error) {
      throw new Error(`Failed to block employee access: ${error.message}`);
    }
  }

  async deleteEmployee(employeeId) {
    try {
      const employee = await prisma.users.findFirst({
        where: {
          id: employeeId,
          role: "employee",
        },
      });

      if (!employee) {
        throw new Error("Employee not found");
      }

      await prisma.$transaction(
        async (tx) => {
          await tx.events.updateMany({
            where: { created_by: employeeId },
            data: { created_by: null },
          });

          await tx.projects.updateMany({
            where: { leader_id: employeeId },
            data: { leader_id: null },
          });

          await tx.tasks.updateMany({
            where: { assigned_to: employeeId },
            data: { assigned_to: null, updated_at: new Date() },
          });

          await tx.tasks.updateMany({
            where: { created_by: employeeId },
            data: { created_by: null, updated_at: new Date() },
          });

          await tx.login_logs.deleteMany({
            where: { userId: employeeId },
          });

          await tx.leave_requests.deleteMany({
            where: { user_id: employeeId },
          });

          await tx.work_sessions.deleteMany({
            where: { userId: employeeId },
          });

          await tx.sticky_notes.deleteMany({
            where: { user_id: employeeId },
          });

          await tx.leaves.deleteMany({
            where: { user_id: employeeId },
          });

          await tx.project_assignments.deleteMany({
            where: { employee_id: employeeId },
          });

          await tx.conversation_unread.deleteMany({
            where: { user_id: employeeId },
          });

          await tx.conversation_participants.deleteMany({
            where: { user_id: employeeId },
          });

          await tx.messages.updateMany({
            where: { sender_id: employeeId },
            data: { sender_id: null },
          });

          await tx.conversations.updateMany({
            where: { created_by: employeeId },
            data: { created_by: 1 }, // Fallback to a system/admin user
          });

          await tx.room_configs.updateMany({
            where: { createdBy: employeeId },
            data: { createdBy: null },
          });

          await tx.users.delete({
            where: {
              id: employeeId,
            },
          });
        },
        {
          timeout: 30000, // 30 seconds timeout
          maxWait: 5000, // 5 seconds max wait for connection
        },
      );

      return { id: employeeId };
    } catch (error) {
      throw new Error(`Failed to delete employee: ${error.message}`);
    }
  }

  async getAllLeaveRequests() {
    try {
      const leaves = await prisma.leaves.findMany({
        include: {
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              job_title: true,
              department: true,
            },
          },
        },
        orderBy: [
          {
            start_date: "asc",
          },
          {
            created_at: "asc",
          },
        ],
        take: 100, // Security/Performance: bound the query
      });

      return leaves;
    } catch (error) {
      throw new Error(`Failed to fetch leave requests: ${error.message}`);
    }
  }

  async updateLeaveStatus(leaveId, status) {
    try {
      const validStatuses = ["approved", "rejected", "pending"];
      if (!validStatuses.includes(status)) {
        throw new Error(
          "Invalid status. Must be approved, rejected, or pending",
        );
      }

      const leave = await prisma.leaves.update({
        where: {
          id: leaveId,
        },
        data: {
          status: status,
          updated_at: new Date(),
        },
        include: {
          users: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return leave;
    } catch (error) {
      throw new Error(`Failed to update leave status: ${error.message}`);
    }
  }

  async deleteLeaveRequest(leaveId) {
    try {
      const leave = await prisma.leaves.findUnique({
        where: {
          id: leaveId,
        },
      });

      if (!leave) {
        throw new Error("Leave request not found");
      }

      await prisma.leaves.delete({
        where: {
          id: leaveId,
        },
      });

      return { id: leaveId };
    } catch (error) {
      throw new Error(`Failed to delete leave request: ${error.message}`);
    }
  }

  async addUser({ email, password, role, name, userid }) {
    try {
      if (!role || !email || !password) {
        throw new Error("Role, email, and password are required");
      }

      const existingUser = await prisma.users.findUnique({
        where: { email: email },
      });

      if (existingUser) {
        throw new Error("User already exists");
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = await prisma.users.create({
        data: {
          userid,
          email,
          name,
          password: hashedPassword,
          role,
          status: "online",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        select: {
          id: true,
          userid: true,
          name: true,
          email: true,
          role: true,
          status: true,
          is_active: true,
          created_at: true,
        },
      });

      return newUser;
    } catch (error) {
      throw new Error(`Failed to add user: ${error.message}`);
    }
  }
  async impersonateEmployee(adminId, employeeId) {
    try {
      const targetEmployee = await prisma.users.findFirst({
        where: { id: employeeId, role: "employee" },
      });

      if (!targetEmployee) {
        throw new Error("Employee not found or invalid role");
      }

      const adminUser = await prisma.users.findUnique({
        where: { id: adminId },
      });

      if (!adminUser || adminUser.role !== "super_admin") {
        throw new Error("Unauthorized impersonation attempt");
      }

      // Record impersonation in audit log
      await prisma.impersonation_logs.create({
        data: {
          original_admin_id: adminId,
          target_user_id: employeeId,
          action: "start",
        },
      });

      const { signAccessToken } = require("../../utils/jwt");

      const payload = {
        id: targetEmployee.id,
        role: targetEmployee.role,
        originalAdminId: adminId,
        impersonationStartedAt: new Date().toISOString(),
      };

      const accessToken = signAccessToken(payload);

      return {
        accessToken,
        impersonatedUser: {
          id: targetEmployee.id,
          userid: targetEmployee.userid,
          email: targetEmployee.email,
          name: targetEmployee.name,
          role: targetEmployee.role,
        },
      };
    } catch (error) {
      throw new Error(`Failed to impersonate employee: ${error.message}`);
    }
  }
  async exitImpersonation(originalAdminId, currentUserId) {
    try {
      const adminUser = await prisma.users.findUnique({
        where: { id: originalAdminId },
      });

      if (!adminUser) throw new Error("Original admin not found");

      await prisma.impersonation_logs.create({
        data: {
          original_admin_id: originalAdminId,
          target_user_id: currentUserId,
          action: "exit",
        },
      });

      const { signAccessToken } = require("../../utils/jwt");

      const payload = {
        id: adminUser.id,
        role: adminUser.role,
      };

      const accessToken = signAccessToken(payload);

      return { accessToken };
    } catch (error) {
      throw new Error(`Failed to exit impersonation: ${error.message}`);
    }
  }
}
module.exports = new SupervisorService();
