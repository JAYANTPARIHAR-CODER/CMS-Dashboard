const { prisma } = require("../../../db");
const { hashPassword } = require("../../utils/bcrypt");

exports.getAllUsers = async () => {
  const [users, clients] = await Promise.all([
    prisma.users.findMany({
      where: { role: { not: "client" } },
      select: {
        id: true,
        userid: true,
        email: true,
        name: true,
        role: true,
        department: true,
        job_title: true,
        phone_number: true,
        is_active: true,
        status: true,
        created_at: true,
      },
      orderBy: { created_at: "desc" },
    }),
    prisma.users.findMany({
      where: { role: "client" },
      select: {
        id: true,
        userid: true,
        name: true,
        email: true,
        phone_number: true,
        department: true,
        is_active: true,
        status: true,
        created_at: true,
      },
      orderBy: { created_at: "desc" },
    }),
  ]);
  return { users, clients };
};

exports.createEmployee = async (data) => {
  const hash = await hashPassword(data.password);
  const count = await prisma.users.count({ where: { role: "employee" } });
  const userid = `EMP-${String(count + 1).padStart(4, "0")}`;

  const user = await prisma.users.create({
    data: {
      userid,
      email: data.email,
      name: data.fullName || data.name,
      password: hash,
      role: "employee",
      department: data.department || null,
      job_title: data.designation || data.job_title || null,
      phone_number: data.phone || data.phone_number || null,
      join_date: data.dateJoined ? new Date(data.dateJoined) : new Date(),
      updated_at: new Date(),
    },
    select: {
      id: true,
      userid: true,
      email: true,
      name: true,
      role: true,
      department: true,
      job_title: true,
    },
  });

  return { user, employee: user };
};

exports.createHr = async (data) => {
  const hash = await hashPassword(data.password);
  const count = await prisma.users.count({ where: { role: "hr" } });
  const userid = `HR-${String(count + 1).padStart(4, "0")}`;

  const user = await prisma.users.create({
    data: {
      userid,
      email: data.email,
      name: data.fullName || data.name,
      password: hash,
      role: "hr",
      phone_number: data.phone || data.phone_number || null,
      updated_at: new Date(),
    },
    select: {
      id: true,
      userid: true,
      email: true,
      name: true,
      role: true,
    },
  });

  return { user, hr: user };
};

exports.createClient = async (data) => {
  const hash = await hashPassword(data.password);
  const count = await prisma.users.count({ where: { role: "client" } });
  const clientId = `CLT-${String(count + 1).padStart(4, "0")}`;

  const client = await prisma.users.create({
    data: {
      userid: clientId,
      email: data.email,
      name: data.companyName || data.contactName || data.name,
      password: hash,
      role: "client",
      phone_number: data.phone || data.phone_number || null,
      department: data.industry || null,
      updated_at: new Date(),
    },
    select: {
      id: true,
      userid: true,
      name: true,
      email: true,
      role: true,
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
    totalCompanies,
    totalDeals,
    totalContacts,
    pipelineDeals,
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
    prisma.crm_companies.count().catch(() => 0),
    prisma.crm_deals.count().catch(() => 0),
    prisma.crm_contacts.count().catch(() => 0),
    prisma.crm_deals
      .findMany({
        select: { amount: true, stage: { select: { name: true } } },
      })
      .catch(() => []),
  ]);

  const pipelineValue = Array.isArray(pipelineDeals)
    ? pipelineDeals
        .filter((d) => d.stage?.name !== "Lost")
        .reduce((sum, d) => sum + (Number(d.amount) || 0), 0)
    : 0;

  return {
    totalEmployees,
    totalClients,
    totalProjects,
    activeProjects,
    recentLogs,
    crm: {
      totalCompanies,
      totalDeals,
      totalContacts,
      pipelineValue,
    },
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
