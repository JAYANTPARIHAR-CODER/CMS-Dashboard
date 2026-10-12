// backend/src/socket/index.js
const { Server } = require("socket.io");
const { socketAuthMiddleware } = require("./middleware/auth.middleware");
const { registerConnectionHandler } = require("./handlers/connection.handler");

let io;

exports.initializeSocket = (httpServer) => {
  const allowedOrigins = [
    process.env.FRONTEND_URL,
    process.env.CLIENT_URL,
    "https://obrive.com",
    "https://www.obrive.com",
    "https://obrive.in",
    "https://www.obrive.in",
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
  ].filter(Boolean);

  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
          allowedOrigins.includes(origin) ||
          origin.endsWith(".obrive.com") ||
          origin.endsWith(".obrive.in") ||
          /^http:\/\/localhost:\d+$/.test(origin)
        ) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
    },
  });

  io.use(socketAuthMiddleware);

  io.on("connection", (socket) => {
    registerConnectionHandler(io, socket);
  });

  return io;
};

exports.getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};
