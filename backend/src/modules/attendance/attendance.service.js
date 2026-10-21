const { prisma } = require("../../../db");
const {
  dayRange,
  mergedActiveSeconds,
  sessionDurationSeconds,
  toSessionRow,
} = require("./attendance.time");
const {
  AttendanceQuerySchema,
  AttendanceSummaryQuerySchema,
  AttendanceExportQuerySchema,
} = require("./attendance.validation");

const PRIVILEGED_ROLES = ["supervisor", "admin", "hr", "superadmin"];

function isPrivileged(role) {
  return PRIVILEGED_ROLES.includes(String(role).toLowerCase());
}

class AttendanceService {
  async getAttendanceLogs({ user, query }) {
    const validated = AttendanceQuerySchema.parse(query || {});
    const { gte, lt } = dayRange(validated.from, validated.to);

    const where = {
      loginTime: { gte, lt },
    };

    if (isPrivileged(user.role)) {
      if (validated.employeeId) {
        where.userId = Number(validated.employeeId);
      }
    } else {
      where.userId = Number(user.id);
    }

    if (validated.status === "active") {
      where.logoutTime = null;
    } else if (validated.status === "completed") {
      where.logoutTime = { not: null };
    }

    const page = validated.page;
    const limit = validated.limit;

    const [total, rows] = await Promise.all([
      prisma.login_logs.count({ where }),
      prisma.login_logs.findMany({
        where,
        include: {
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              department: true,
              job_title: true,
              avatar_url: true,
              role: true,
            },
          },
        },
        orderBy: { loginTime: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const now = new Date();
    const sessions = rows.map((r) => {
      const base = toSessionRow(r, now);
      return {
        ...base,
        ipAddress: r.ipAddress || null,
        userAgent: r.userAgent || null,
        user: r.users || null,
      };
    });

    return {
      sessions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async getAttendanceSummary({ user, query }) {
    const validated = AttendanceSummaryQuerySchema.parse(query || {});
    const { gte, lt } = dayRange(validated.from, validated.to);

    const where = {
      loginTime: { gte, lt },
    };

    if (isPrivileged(user.role)) {
      if (validated.employeeId) {
        where.userId = Number(validated.employeeId);
      }
    } else {
      where.userId = Number(user.id);
    }

    const rows = await prisma.login_logs.findMany({
      where,
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
            job_title: true,
            avatar_url: true,
            role: true,
          },
        },
      },
      orderBy: { loginTime: "desc" },
    });

    const now = new Date();
    const totalSessions = rows.length;
    let activeSessions = 0;
    let completedSessions = 0;

    const userMap = new Map();

    for (const row of rows) {
      if (row.logoutTime) {
        completedSessions++;
      } else {
        activeSessions++;
      }

      const uid = row.userId;
      if (!userMap.has(uid)) {
        userMap.set(uid, {
          user: row.users,
          sessions: [],
        });
      }
      userMap.get(uid).sessions.push(row);
    }

    const totalActiveSeconds = mergedActiveSeconds(rows, now);

    const employees = Array.from(userMap.entries()).map(([userId, item]) => {
      const empSessions = item.sessions;
      const empActiveSeconds = mergedActiveSeconds(empSessions, now);
      const isActiveNow = empSessions.some((s) => !s.logoutTime);
      const latestSession = empSessions[0];

      return {
        userId,
        name: item.user?.name || "Unknown",
        email: item.user?.email || "Unknown",
        department: item.user?.department || "General",
        jobTitle: item.user?.job_title || item.user?.role || "Staff",
        avatarUrl: item.user?.avatar_url || null,
        activeNow: isActiveNow,
        sessionCount: empSessions.length,
        totalActiveSeconds: empActiveSeconds,
        totalHoursFormatted: (empActiveSeconds / 3600).toFixed(1),
        lastSeen: latestSession?.logoutTime || latestSession?.loginTime || null,
      };
    });

    // Sort employees: active now first, then by total active seconds descending
    employees.sort((a, b) => {
      if (a.activeNow !== b.activeNow) return a.activeNow ? -1 : 1;
      return b.totalActiveSeconds - a.totalActiveSeconds;
    });

    return {
      timeframe: { from: gte, to: lt },
      totalSessions,
      activeSessions,
      completedSessions,
      totalActiveSeconds,
      totalHoursFormatted: (totalActiveSeconds / 3600).toFixed(1),
      headcount: userMap.size,
      employees,
    };
  }

  async exportAttendanceCsv({ user, query }) {
    const validated = AttendanceExportQuerySchema.parse(query || {});
    let gte, lt;

    if (validated.month) {
      const [year, month] = validated.month.split("-").map(Number);
      gte = new Date(Date.UTC(year, month - 1, 1));
      lt = new Date(Date.UTC(year, month, 1));
    } else if (validated.week) {
      gte = new Date(`${validated.week}T00:00:00.000Z`);
      lt = new Date(gte.getTime() + 7 * 24 * 60 * 60 * 1000);
    } else {
      const range = dayRange(undefined, undefined);
      gte = range.gte;
      lt = range.lt;
    }

    const where = {
      loginTime: { gte, lt },
    };

    if (isPrivileged(user.role)) {
      if (validated.employeeId) {
        where.userId = Number(validated.employeeId);
      }
    } else {
      where.userId = Number(user.id);
    }

    const rows = await prisma.login_logs.findMany({
      where,
      include: {
        users: {
          select: {
            name: true,
            email: true,
            department: true,
          },
        },
      },
      orderBy: { loginTime: "desc" },
      take: 2000,
    });

    const now = new Date();
    const headers = [
      "Session ID",
      "User ID",
      "Employee Name",
      "Employee Email",
      "Department",
      "Login Time (UTC)",
      "Logout Time (UTC)",
      "Status",
      "Duration (Minutes)",
      "IP Address",
    ];

    const csvRows = [headers.join(",")];

    for (const r of rows) {
      const durationSec = sessionDurationSeconds(r, now);
      const durationMin = Math.round(durationSec / 60);
      const status = r.logoutTime ? "Completed" : "Active";
      const empName = (r.users?.name || "").replace(/"/g, '""');
      const empEmail = (r.users?.email || "").replace(/"/g, '""');
      const dept = (r.users?.department || "").replace(/"/g, '""');

      csvRows.push(
        [
          r.id,
          r.userId,
          `"${empName}"`,
          `"${empEmail}"`,
          `"${dept}"`,
          r.loginTime ? new Date(r.loginTime).toISOString() : "",
          r.logoutTime ? new Date(r.logoutTime).toISOString() : "",
          status,
          durationMin,
          `"${r.ipAddress || ""}"`,
        ].join(","),
      );
    }

    return csvRows.join("\n");
  }
}

module.exports = new AttendanceService();
