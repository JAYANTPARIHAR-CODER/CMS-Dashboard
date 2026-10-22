// backend/src/modules/client/client.service.js
const { prisma } = require("../../../db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// ========== LOGIN SERVICE ==========
exports.clientLogin = async (clientId, password) => {
  // Find client by clientId using raw query
  const result = await prisma.$queryRaw`
    SELECT id, userid, name, email, role, status, password
    FROM users 
    WHERE userid = ${clientId} AND role = 'client'
    LIMIT 1
  `;

  const client = result[0];

  if (!client) {
    const error = new Error("Invalid Client ID or password");
    error.status = 401;
    throw error;
  }

  if (client.status !== "active" && client.status !== "offline") {
    const error = new Error("Account disabled. Contact admin.");
    error.status = 401;
    throw error;
  }

  // Verify password
  if (!password || !client.password) {
    const error = new Error("Invalid Client ID or password");
    error.status = 401;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, client.password);
  if (!isPasswordValid) {
    const error = new Error("Invalid Client ID or password");
    error.status = 401;
    throw error;
  }

  // Generate JWT token
  const token = jwt.sign(
    {
      id: client.id,
      clientId: client.userid,
      name: client.name,
      role: client.role,
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES || "24h" },
  );

  return {
    token,
    user: {
      clientId: client.userid,
      name: client.name,
      email: client.email,
      role: client.role,
    },
  };
};

// ========== CLIENT QUERIES (FIXED FOR PRISMA SCHEMA) ==========
exports.getMyProfile = async (userId) => {
  const client = await prisma.users.findUnique({
    where: { id: Number(userId) },
    select: {
      id: true,
      userid: true,
      name: true,
      email: true,
      phone_number: true,
      department: true,
      status: true,
      avatar_url: true,
      created_at: true,
    },
  });
  if (!client) throw { status: 404, message: "Client not found" };
  return {
    id: client.id,
    clientId: client.userid,
    companyName: client.department || client.name,
    contactName: client.name,
    email: client.email,
    phone: client.phone_number,
    status: client.status,
    avatarUrl: client.avatar_url,
    createdAt: client.created_at,
  };
};

exports.getMyProjects = async (userId) => {
  const user = await prisma.users.findUnique({
    where: { id: Number(userId) },
    select: { id: true, userid: true },
  });
  if (!user) throw { status: 404, message: "Client not found" };

  const clientIds = [String(user.id), user.userid].filter(Boolean);

  return prisma.projects.findMany({
    where: { client_id: { in: clientIds } },
    include: {
      project_assignments: {
        include: {
          employee: {
            select: { id: true, name: true, role: true, email: true },
          },
        },
      },
      tasks: {
        select: {
          id: true,
          task_number: true,
          title: true,
          status: true,
          deadline: true,
        },
      },
    },
    orderBy: { created_at: "desc" },
  });
};

exports.getProjectById = async (userId, projectId) => {
  const user = await prisma.users.findUnique({
    where: { id: Number(userId) },
    select: { id: true, userid: true },
  });
  if (!user) throw { status: 404, message: "Client not found" };

  const clientIds = [String(user.id), user.userid].filter(Boolean);

  const project = await prisma.projects.findFirst({
    where: {
      id: Number(projectId),
      client_id: { in: clientIds },
    },
    include: {
      project_assignments: {
        include: {
          employee: {
            select: { id: true, name: true, role: true, email: true },
          },
        },
      },
      tasks: true,
    },
  });
  if (!project) throw { status: 404, message: "Project not found" };
  return project;
};

exports.requestProject = async (userId, data) => {
  const user = await prisma.users.findUnique({
    where: { id: Number(userId) },
    select: { id: true, userid: true },
  });
  if (!user) throw { status: 404, message: "Client not found" };

  const count = await prisma.projects.count();
  const projectId = `PRJ-${String(count + 1).padStart(5, "0")}`;

  return prisma.projects.create({
    data: {
      project_id: projectId,
      name: data.title || data.name || "Untitled Project Request",
      description: data.description || null,
      client_id: user.userid || String(user.id),
      project_status: "PENDING",
      priority: data.priority || "Medium",
    },
  });
};

