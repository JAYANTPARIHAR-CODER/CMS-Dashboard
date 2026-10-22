// backend/src/socket/handlers/presence.handler.js
const {
  addOnlineUser,
  removeOnlineUser,
  isUserOnline,
  getOnlineUsers,
} = require("../store/onlineUsers");
const attendanceService = require("../../modules/attendance/attendance.service");

// Grace period tracker for window close vs page reload (4 seconds)
const pendingSessionCloses = new Map();

function cancelPendingClose(userId) {
  if (pendingSessionCloses.has(userId)) {
    clearTimeout(pendingSessionCloses.get(userId));
    pendingSessionCloses.delete(userId);
  }
}

function scheduleSessionClose(io, userId) {
  cancelPendingClose(userId);

  const timeoutId = setTimeout(async () => {
    pendingSessionCloses.delete(userId);
    // Double check user didn't reconnect in another tab or window
    if (!isUserOnline(userId)) {
      try {
        await attendanceService.closeUserActiveSessions(userId);
        io.to("supervisors").emit("attendance_updated", { userId });
      } catch (err) {
        console.error(
          `Error auto-closing sessions on disconnect for user ${userId}:`,
          err.message,
        );
      }
    }
  }, 4000); // 4 seconds grace period for page refresh

  pendingSessionCloses.set(userId, timeoutId);
}

exports.scheduleSessionClose = scheduleSessionClose;
exports.cancelPendingClose = cancelPendingClose;

exports.registerPresenceHandler = (io, socket) => {
  const userId = socket.user?.id;
  if (!userId) return;

  // Cancel any pending disconnect session close if user refreshed page or opened new tab
  cancelPendingClose(userId);

  addOnlineUser(userId, socket.id);

  // Send current online users to the newly connected user
  socket.emit("initial_online_users", getOnlineUsers());

  io.emit("user_online", {
    userId,
  });

  socket.on("disconnect", () => {
    removeOnlineUser(userId, socket.id);

    // If user has no more open tabs / windows, mark offline and schedule session closure
    if (!isUserOnline(userId)) {
      io.emit("user_offline", {
        userId,
      });

      scheduleSessionClose(io, userId);
    }
  });
};
