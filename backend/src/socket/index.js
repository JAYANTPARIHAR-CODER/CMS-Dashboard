// backend/src/socket/index.js
const { Server } = require("socket.io");
const { socketAuthMiddleware } = require("./middleware/auth.middleware");
const { registerConnectionHandler } = require("./handlers/connection.handler");

let io;

  exports.initializeSocket = (httpServer) => {
    const allowedOrigins = [
      process.env.FRONTEND_URL,
      process.env.CLIENT_URL,
      process.env.NODE_ENV !== "production"
        ? "http://localhost:3000"
        : null,
      "https://obrive.com",
      "https://www.obrive.com",
      "https://obrive.in",
      "https://www.obrive.in",
    ].filter(Boolean);

    io = new Server(httpServer, {
      cors: {
        origin: (origin, callback) => {
          if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
          }

          return callback(new Error("Origin not allowed by CORS"));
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
