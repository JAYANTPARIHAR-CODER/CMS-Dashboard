const { prisma } = require("../../../prisma");
const { hashPassword } = require("../../utils/bcrypt");
exports.getAllUsers = async () => {
  const [users, clients] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        employee: {
          select: { fullName: true, department: true, designation: true },
        },
        hr: { select: { fullName: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.client.findMany({
      select: {
        id: true,
        clientId: true,
        companyName: true,
        contactName: true,
        email: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return { users, clients };
};

exports.createEmployee = async (data) => {
  const hash = await hashPassword(data.password);
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email: data.email, password: hash, role: "employee" },
    });
    const employee = await tx.employee.create({
      data: {
        userId: user.id,
        fullName: data.fullName,
        phone: data.phone,
        department: data.department,
        designation: data.designation,
        dateJoined: data.dateJoined ? new Date(data.dateJoined) : undefined,
      },
    });
    return {
      user: { id: user.id, email: user.email, role: user.role },
      employee: { id: employee.id, fullName: employee.fullName },
    };
  });
};

exports.createHr = async (data) => {
  const hash = await hashPassword(data.password);
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email: data.email, password: hash, role: "HR" },
    });
    const hr = await tx.hr.create({
      data: { userId: user.id, fullName: data.fullName, phone: data.phone },
    });
    return {
      user: { id: user.id, email: user.email, role: user.role },
      hr: { id: hr.id, fullName: hr.fullName },
    };
  });
};

exports.createClient = async (data) => {
  const hash = await hashPassword(data.password);
  const count = await prisma.client.count();
  const clientId = `CLT-${String(count + 1).padStart(4, "0")}`;

  const client = await prisma.client.create({
    data: {
      clientId,
      email: data.email,
      password: hash,
      companyName: data.companyName,
      contactName: data.contactName,
      phone: data.phone,
      industry: data.industry,
    },
    select: {
      id: true,
      clientId: true,
      companyName: true,
      email: true,
      contactName: true,
    },
  });
  return client;
};

exports.toggleUserActive = async (userId) => {
  const user = await prisma.users.findUnique({ where: { id: userId } });
  if (!user) throw { status: 404, message: "User not found" };

  return prisma.users.update({
    where: { id: userId },
    data: { is_active: !user.is_active },
    select: { id: true, email: true, role: true, is_active: true },
  });
};

exports.deleteUser = async (userId) => {
  await prisma.users.delete({ where: { id: userId } });
  return { message: "User deleted successfully" };
};

exports.getAllLogs = async ({ page = 1, limit = 50 }) => {
  const skip = (page - 1) * limit;
  return prisma.login_logs.findMany({
    include: { users: { select: { email: true, role: true } } },
    orderBy: { loginTime: "desc" },
    skip,
    take: Number(limit),
  });
};

exports.getDashboardStats = async () => {
  const [
    totalEmployees,
    totalClients,
    totalProjects,
    activeProjects,
    recentLogs,
  ] = await Promise.all([
    prisma.users.count({ where: { role: "employee" } }),
    prisma.users.count({ where: { role: "client" } }),
    prisma.projects.count(),
    prisma.projects.count({ where: { project_status: "in_progress" } }),
    prisma.login_logs.findMany({
      take: 10,
      orderBy: { loginTime: "desc" },
      include: { users: { select: { email: true, role: true } } },
    }),
  ]);

  return {
    totalEmployees,
    totalClients,
    totalProjects,
    activeProjects,
    recentLogs,
  };
};

exports.getUsersByDepartment = async () => {
  const usersList = await prisma.users.findMany({
    where: {
      role: { in: ["employee", "hr", "supervisor"] },
    },
    select: {
      id: true,
      userid: true,
      email: true,
      name: true,
      role: true,
      department: true,
      job_title: true,
      avatar_url: true,
      status: true,
    },
  });

  const grouped = {};
  for (const user of usersList) {
    const dept = user.department || "Unassigned";
    if (!grouped[dept]) grouped[dept] = [];
    grouped[dept].push(user);
  }
  return grouped;
};
