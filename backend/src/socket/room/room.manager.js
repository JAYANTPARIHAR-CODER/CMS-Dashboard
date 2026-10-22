// backend/src/socket/room/room.manager.js
const { prisma } = require("../../../db");

exports.joinConversationRoom = async (socket, conversationId) => {
  const convId = parseInt(conversationId, 10);
  if (Number.isNaN(convId) || !socket.user?.id) return;

  try {
    const isParticipant = await prisma.conversation_participants.findFirst({
      where: {
        conversation_id: convId,
        user_id: socket.user.id,
      },
    });

    if (!isParticipant) {
      socket.emit("chat_error", {
        message: "Unauthorized to join this conversation",
      });
      return;
    }

    const roomId = `conversation:${convId}`;
    socket.join(roomId);
    console.log(`Socket ${socket.id} (user ${socket.user.id}) joined room ${roomId}`);
  } catch (error) {
    console.error("Error joining conversation room:", error);
  }
};

exports.leaveConversationRoom = (socket, conversationId) => {
  const convId = parseInt(conversationId, 10);
  if (Number.isNaN(convId)) return;
  const roomId = `conversation:${convId}`;
  socket.leave(roomId);
  console.log(`Socket ${socket.id} left room ${roomId}`);
};
