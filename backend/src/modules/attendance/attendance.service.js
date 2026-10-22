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

const PRIVILEGED_ROLES = ["supervisor", "admin", "hr", "superadmin", "super_admin"];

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

    const { isUserOnline } = require("../../socket/store/onlineUsers");
    const now = new Date();
    const sessions = rows.map((r) => {
      const isOnline = isUserOnline(r.userId);
      const base = toSessionRow(r, now, isOnline);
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

    const { isUserOnline } = require("../../socket/store/onlineUsers");
    const now = new Date();
    const totalSessions = rows.length;
    let activeSessions = 0;
    let completedSessions = 0;

    // Check which users have active running work sessions
    const activeWorkSessions = await prisma.work_sessions.findMany({
      where: { status: "active" },
      select: { userId: true },
    });
    const activeWorkUserIds = new Set(activeWorkSessions.map((ws) => ws.userId));

    const userMap = new Map();

    for (const row of rows) {
      const isOnline = isUserOnline(row.userId);
      const hasActiveWork = activeWorkUserIds.has(row.userId);
      const isRowActive = !row.logoutTime && (isOnline || hasActiveWork);

      if (!isRowActive) {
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

    // totalActiveSeconds is computed per-employee after we build the employee map
    // We CANNOT merge all sessions together — that collapses concurrent work to one timeline

    const employees = Array.from(userMap.entries()).map(([userId, item]) => {
      const empSessions = item.sessions;
      const empActiveSeconds = mergedActiveSeconds(empSessions, now);
      const isOnline = isUserOnline(userId);
      const hasActiveWork = activeWorkUserIds.has(userId);
      const hasOpenLog = empSessions.some((s) => !s.logoutTime);
      const isActiveNow = isOnline || hasActiveWork || hasOpenLog;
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

    // Sum per-employee active seconds (avoids merging concurrent sessions into one timeline)
    const totalActiveSeconds = employees.reduce(
      (sum, e) => sum + e.totalActiveSeconds,
      0,
    );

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

  async closeUserActiveSessions(userId) {
    const numericUserId = Number(userId);
    if (!numericUserId) return;
    const now = new Date();

    // 1. Close open login_logs
    const openLogs = await prisma.login_logs.findMany({
      where: {
        userId: numericUserId,
        logoutTime: null,
      },
      orderBy: { loginTime: "desc" },
    });

    for (const log of openLogs) {
      const elapsed = Math.max(
        0,
        Math.floor((now.getTime() - new Date(log.loginTime).getTime()) / 1000),
      );
      // Clamp duration to at most 8 hours if left open
      const clampedDuration = Math.min(elapsed, 8 * 3600);
      const logoutTime = new Date(
        new Date(log.loginTime).getTime() + clampedDuration * 1000,
      );

      await prisma.login_logs.update({
        where: { id: log.id },
        data: {
          logoutTime,
          sessionDuration: clampedDuration,
        },
      });
    }

    // 2. Close active work_sessions
    const openWorkSessions = await prisma.work_sessions.findMany({
      where: {
        userId: numericUserId,
        status: "active",
      },
    });

    for (const ws of openWorkSessions) {
      let totalDuration = ws.totalActiveDuration || 0;
      if (ws.startedAt) {
        const elapsed = Math.max(
          0,
          Math.floor((now.getTime() - new Date(ws.startedAt).getTime()) / 1000),
        );
        totalDuration += Math.min(elapsed, 8 * 3600);
      }
      await prisma.work_sessions.update({
        where: { id: ws.id },
        data: {
          status: "ended",
          sessionEnd: now,
          startedAt: null,
          totalActiveDuration: totalDuration,
          updated_at: now,
        },
      });
    }
  }

  async reapStaleSessions() {
    try {
      const now = new Date();
      const cutoff12h = new Date(now.getTime() - 12 * 3600 * 1000);
      const cutoff15m = new Date(now.getTime() - 15 * 60 * 1000);

      // 1. Find all login_logs where logoutTime is null
      const openLogs = await prisma.login_logs.findMany({
        where: { logoutTime: null },
      });

      const { isUserOnline } = require("../../socket/store/onlineUsers");

      for (const log of openLogs) {
        const loginTime = new Date(log.loginTime);
        const isOnline = isUserOnline(log.userId);

        // Only close sessions that are:
        // - Older than 12 hours (truly runaway), OR
        // - User is offline AND session is older than 2 hours (generous grace period)
        //   NOTE: Do NOT use a 15-min cutoff on loginTime — login_logs has no heartbeat column,
        //   so loginTime would incorrectly kill sessions for users who have been active > 15 min
        const cutoff2h = new Date(now.getTime() - 2 * 60 * 60 * 1000);
        if (loginTime < cutoff12h || (!isOnline && loginTime < cutoff2h)) {
          const elapsed = Math.max(
            0,
            Math.floor((now.getTime() - loginTime.getTime()) / 1000),
          );
          const clampedDuration = Math.min(elapsed, 8 * 3600);
          const logoutTime = new Date(
            loginTime.getTime() + clampedDuration * 1000,
          );

          await prisma.login_logs.update({
            where: { id: log.id },
            data: {
              logoutTime,
              sessionDuration: clampedDuration,
            },
          });
        }
      }

      // 2. Auto-end active work_sessions older than 12h or inactive
      const openWs = await prisma.work_sessions.findMany({
        where: { status: "active" },
      });

      for (const ws of openWs) {
        const isOnline = isUserOnline(ws.userId);
        const lastHb = ws.lastHeartbeat
          ? new Date(ws.lastHeartbeat)
          : ws.startedAt
            ? new Date(ws.startedAt)
            : null;
        const isDead =
          !lastHb || now.getTime() - lastHb.getTime() > 15 * 60 * 1000;

        if (!isOnline && isDead) {
          let totalDuration = ws.totalActiveDuration || 0;
          if (ws.startedAt && lastHb) {
            const elapsed = Math.max(
              0,
              Math.floor(
                (lastHb.getTime() - new Date(ws.startedAt).getTime()) / 1000,
              ),
            );
            totalDuration += Math.min(elapsed, 8 * 3600);
          }
          await prisma.work_sessions.update({
            where: { id: ws.id },
            data: {
              status: "ended",
              sessionEnd: lastHb || now,
              startedAt: null,
              totalActiveDuration: totalDuration,
              isAutoEnded: true,
              updated_at: now,
            },
          });
        }
      }
    } catch (err) {
      console.error(
        "❌ Error reaping stale attendance sessions:",
        err.message,
      );
    }
  }
}

module.exports = new AttendanceService();
