const { prisma } = require("../../../db");
// ── Profile ──────────────────────────────────────────────────
exports.getMyProfile = async (userId) => {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: {
      id: true,
      userid: true,
      email: true,
      name: true,
      role: true,
      department: true,
      job_title: true,
      phone_number: true,
      avatar_url: true,
      status: true,
      is_active: true,
      created_at: true,
    },
  });

  if (!user) {
    const err = new Error("User not found");
    err.status = 404;
    throw err;
  }

  return user;
};

exports.updateMyProfile = async (userId, data) => {
  const user = await prisma.users.findUnique({ where: { id: userId } });
  if (!user) throw { status: 404, message: "User not found" };

  return prisma.users.update({
    where: { id: userId },
    data: {
      name: data.fullName || user.name,
      phone_number: data.phone || user.phone_number,
      department: data.department || user.department,
      avatar_url: data.avatar_url ?? data.avatar ?? user.avatar_url,
    },
  });
};

// ── Availability ─────────────────────────────────────────────
exports.getAvailability = async (_employeeId, _date) => {
  return [];
};

exports.addAvailabilitySlot = async (_userId, _data) => {
  return { message: "Availability slot recorded" };
};

exports.updateAvailabilitySlot = async (_slotId, _userId, _data) => {
  return { message: "Availability slot updated" };
};

exports.deleteAvailabilitySlot = async (_slotId, _userId) => {
  return { message: "Slot deleted" };
};

// ── My Projects ──────────────────────────────────────────────
exports.getMyProjects = async (userId) => {
  const assignments = await prisma.project_assignments.findMany({
    where: { employee_id: Number(userId) },
    include: {
      projects: {
        include: {
          crm_company: { select: { id: true, name: true } },
          tasks: true,
        },
      },
    },
    orderBy: { id: "desc" },
  });

  return assignments.map((a) => a.projects).filter(Boolean);
};

// ── Login Logs ───────────────────────────────────────────────
exports.getMyLogs = async (userId) => {
  return prisma.login_logs.findMany({
    where: { userId: Number(userId) },
    orderBy: { loginTime: "desc" },
    take: 50,
  });
};

// ── Record GPS Location Ping ──────────────────────────────────
exports.recordLocation = async (userId, data) => {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: { is_location_tracking_enabled: true },
  });

  if (!user || !user.is_location_tracking_enabled) {
    return {
      recorded: false,
      message: "Location tracking disabled for this employee",
    };
  }

  const location = await prisma.employee_locations.create({
    data: {
      userId,
      latitude: data.latitude,
      longitude: data.longitude,
      accuracy: data.accuracy || null,
      source: data.source || "work_timer_30m",
    },
  });

  return { recorded: true, location };
};
