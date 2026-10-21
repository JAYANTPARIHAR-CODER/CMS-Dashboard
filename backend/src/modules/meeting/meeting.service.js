const { prisma } = require("../../../db");

exports.getMeetings = async (userId, role) => {
  try {
    const where = {
      event_type: "meeting",
    };
    if (role === "EMPLOYEE" && userId) {
      const numericUserId = parseInt(userId, 10);
      if (!isNaN(numericUserId)) {
        where.created_by = numericUserId;
      }
    }
    const events = await prisma.events.findMany({
      where,
      include: {
        users: { select: { id: true, name: true, email: true } },
      },
      orderBy: { event_date: "asc" },
    });
    return events.map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      date: e.event_date,
      startTime: e.event_time,
      endTime: e.end_time,
      location: e.location,
      status: "SCHEDULED",
      participants: e.users ? [{ employee: { fullName: e.users.name } }] : [],
    }));
  } catch (err) {
    console.error("meeting.service.getMeetings error:", err);
    return [];
  }
};

exports.scheduleMeeting = async (createdBy, data) => {
  try {
    const numericUserId = parseInt(createdBy, 10);
    const eventDate = data.date ? new Date(data.date) : new Date();
    const event = await prisma.events.create({
      data: {
        title: data.title || "Meeting",
        description: data.description || "",
        event_date: eventDate,
        event_type: "meeting",
        created_by: isNaN(numericUserId) ? null : numericUserId,
        priority: "medium",
      },
      include: {
        users: { select: { id: true, name: true, email: true } },
      },
    });
    return {
      id: event.id,
      title: event.title,
      description: event.description,
      date: event.event_date,
      participants: event.users ? [{ employee: { fullName: event.users.name } }] : [],
    };
  } catch (err) {
    console.error("meeting.service.scheduleMeeting error:", err);
    throw err;
  }
};

exports.updateMeetingStatus = async (meetingId, status) => {
  const numericId = parseInt(meetingId, 10);
  if (isNaN(numericId)) return null;
  return prisma.events.update({
    where: { id: numericId },
    data: { description: `Status: ${status}` },
  });
};

exports.cancelMeeting = async (meetingId) => {
  const numericId = parseInt(meetingId, 10);
  if (isNaN(numericId)) return null;
  return prisma.events.delete({ where: { id: numericId } });
};
