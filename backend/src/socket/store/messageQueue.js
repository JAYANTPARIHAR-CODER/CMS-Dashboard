// backend/src/socket/store/messageQueue.js
const { prisma } = require("../../../db");

const messageQueue = [];

exports.queueMessage = (message) => {
  messageQueue.push(message);
};

setInterval(async () => {
  if (messageQueue.length === 0) return;

  const batch = messageQueue.splice(0, messageQueue.length);
  const messagesToInsert = batch.filter(
    (msg) => !Number.isNaN(msg.conversation_id),
  );

  if (messagesToInsert.length === 0) return;

  try {
    // 1. Batch insert messages
    await prisma.messages.createMany({
      data: messagesToInsert,
    });

    // 2. Count messages per conversation and track sender IDs
    const convStats = {};
    for (const msg of messagesToInsert) {
      if (!convStats[msg.conversation_id]) {
        convStats[msg.conversation_id] = { count: 0, senders: new Set() };
      }
      convStats[msg.conversation_id].count++;
      convStats[msg.conversation_id].senders.add(msg.sender_id);
    }

    for (const [convId, stats] of Object.entries(convStats)) {
      const conversationId = parseInt(convId, 10);
      const senderIds = Array.from(stats.senders);

      await prisma.conversation_participants.updateMany({
        where: {
          conversation_id: conversationId,
          user_id: { notIn: senderIds },
        },
        data: {
          is_hidden: false,
        },
      });

      await prisma.conversation_unread.updateMany({
        where: {
          conversation_id: conversationId,
          user_id: { notIn: senderIds },
        },
        data: {
          unread_count: { increment: stats.count },
        },
      });
    }

    console.log(
      `Inserted ${messagesToInsert.length} messages and updated unread counts`,
    );
  } catch (error) {
    console.error("Message batch insert or unread update failed, re-queueing:", error);
    messageQueue.unshift(...messagesToInsert);
  }
}, 3000);
