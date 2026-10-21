// backend/src/socket/middleware/auth.middleware.js
const { verifyAccessToken } = require("../../utils/jwt");
const { prisma } = require("../../../db");
const cookie = require("cookie");

exports.socketAuthMiddleware = async (socket, next) => {
  try {
    let token =
      socket.handshake.auth.token ||
      socket.handshake.headers.authorization?.split(" ")[1];

    if (!token && socket.handshake.headers.cookie) {
      const cookies = cookie.parse(socket.handshake.headers.cookie);
      token = cookies.accessToken;
    }

    if (!token) {
      return next(new Error("Authentication error: No token provided"));
    }

    const decoded = verifyAccessToken(token);
    const user = await prisma.users.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        role: true,
        status: true,
        is_active: true,
        avatar_url: true,
      },
    });

    if (!user || user.is_active === false || user.status === "inactive") {
      return next(new Error("Authentication error: Account blocked"));
    }

    socket.user = user;
    next();
  } catch (_err) {
    next(new Error("Authentication error: Invalid token"));
  }
};
