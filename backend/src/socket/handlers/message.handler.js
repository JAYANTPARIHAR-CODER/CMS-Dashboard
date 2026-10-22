// backend/src/socket/handlers/message.handler.js
const { queueMessage } = require("../store/messageQueue");

exports.registerMessageHandler = (io, socket) => {
  socket.on("send_message", async (data) => {
    try {
      const { conversationId, content } = data;

      const convId = parseInt(conversationId, 10);
      if (Number.isNaN(convId)) {
        console.error("Invalid conversationId received:", conversationId);
        return;
      }

      const payload = {
        conversation_id: convId,
        sender_id: socket.user.id,
        content: content,
      };

      // Emit to everyone in the room
      io.to(`conversation:${convId}`).emit("message_received", {
        ...payload,
        sender_name: socket.user.name,
        sender_avatar: socket.user.avatar_url || null,
        created_at: new Date(),
      });

      // Emit notification event for toast push notifications
      socket.to(`conversation:${convId}`).emit("notification", {
        type: "info",
        title: socket.user.name || "New Message",
        message: content ? content.substring(0, 50) : "New message received",
      });

      queueMessage(payload);
    } catch (error) {
      console.error("Message handler error:", error);
    }
  });
};
