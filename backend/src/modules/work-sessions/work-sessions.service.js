const { prisma } = require("../../../db");

class WorkSessionService {
  // =====================================================
  // INIT / START SESSION
  // =====================================================

  async startSession(userId) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Auto-end any older active sessions from previous days
      await prisma.work_sessions.updateMany({
        where: {
          userId,
          status: "active",
          created_at: { lt: today },
        },
        data: {
          status: "ended",
          sessionEnd: new Date(),
          startedAt: null,
          isAutoEnded: true,
        },
      });

      // Find today's session
      let session = await prisma.work_sessions.findFirst({
        where: {
          userId,
          workDate: {
            gte: today,
          },
        },
        orderBy: {
          created_at: "desc",
        },
      });

      // -------------------------------------------------
      // CREATE NEW SESSION IF NONE EXISTS
      // -------------------------------------------------

      if (!session) {
        session = await prisma.work_sessions.create({
          data: {
            userId,
            workDate: new Date(),

            sessionStart: new Date(),

            startedAt: new Date(),

            lastHeartbeat: new Date(),

            totalActiveDuration: 0,

            status: "active",

            isAutoEnded: false,
          },
        });

        console.log(`✅ New work session created for user ${userId}`);
      }

      // -------------------------------------------------
      // RESUME EXISTING ENDED SESSION
      // -------------------------------------------------
      else if (session.status === "ended") {
        session = await prisma.work_sessions.update({
          where: {
            id: session.id,
          },
          data: {
            status: "active",

            startedAt: new Date(),

            lastHeartbeat: new Date(),

            isAutoEnded: false,

            sessionEnd: null,
          },
        });

        console.log(`🔄 Existing session resumed for user ${userId}`);
      }

      // -------------------------------------------------
      // ENSURE SESSION IS ACTIVE
      // -------------------------------------------------
      else if (session.status !== "active") {
        console.warn(
          `⚠️ Session ${session.id} has unexpected status: ${session.status}. Reactivating.`,
        );

        session = await prisma.work_sessions.update({
          where: {
            id: session.id,
          },
          data: {
            status: "active",
            startedAt: new Date(),
            lastHeartbeat: new Date(),
            isAutoEnded: false,
            sessionEnd: null,
          },
        });
      }

      return this.buildSessionResponse(session);
    } catch (err) {
      console.error("❌ Error starting session:", err);

      throw err;
    }
  }

  // =====================================================
  // HEARTBEAT
  // =====================================================

  async recordHeartbeat(userId, sessionId) {
    try {
      let session = await prisma.work_sessions.findUnique({
        where: {
          id: sessionId,
        },
      });

      if (!session) {
        throw new Error("Session not found");
      }

      if (session.userId !== userId) {
        throw new Error("Unauthorized session access");
      }

      // Reject heartbeats on non-active sessions — don't silently reactivate
      if (session.status !== "active") {
        throw Object.assign(
          new Error("Session is no longer active. Please start a new session."),
          { status: 409 },
        );
      }

      // Update heartbeat
      const updatedSession = await prisma.work_sessions.update({
        where: {
          id: sessionId,
        },
        data: {
          lastHeartbeat: new Date(),
        },
      });

      return this.buildSessionResponse(updatedSession);
    } catch (err) {
      console.error("❌ Heartbeat error:", err);

      throw err;
    }
  }

  // =====================================================
  // END SESSION
  // =====================================================

  async endSession(userId, sessionId) {
    try {
      const session = await prisma.work_sessions.findUnique({
        where: {
          id: sessionId,
        },
      });

      if (!session) {
        throw new Error("Session not found");
      }

      if (session.userId !== userId) {
        throw new Error("Unauthorized");
      }

      // ---------------------------------------------
      // CALCULATE FINAL DURATION
      // ---------------------------------------------

      let totalDuration = session.totalActiveDuration;

      if (session.startedAt) {
        const elapsedSeconds = Math.floor(
          (Date.now() - new Date(session.startedAt).getTime()) / 1000,
        );

        totalDuration += elapsedSeconds;
      }

      const endedSession = await prisma.work_sessions.update({
        where: {
          id: session.id,
        },
        data: {
          totalActiveDuration: totalDuration,

          status: "ended",

          sessionEnd: new Date(),

          startedAt: null,

          updated_at: new Date(),
        },
      });

      console.log(`⏹️ Session ended for user ${userId}`);

      return this.buildSessionResponse(endedSession);
    } catch (err) {
      console.error("❌ End session error:", err);

      throw err;
    }
  }

  // =====================================================
  // GET TODAY SESSION
  // =====================================================

  async getTodaySession(userId) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const session = await prisma.work_sessions.findFirst({
        where: {
          userId,
          workDate: {
            gte: today,
          },
        },
        orderBy: {
          created_at: "desc",
        },
      });

      if (!session) {
        return null;
      }

      return this.buildSessionResponse(session);
    } catch (err) {
      console.error("❌ Error fetching session:", err);

      throw err;
    }
  }

  // =====================================================
  // AUTO END DEAD SESSIONS
  // =====================================================

  async autoEndInactiveSessions() {
    try {
      const cutoff = new Date(Date.now() - 15 * 60 * 1000);

      const sessions = await prisma.work_sessions.findMany({
        where: {
          status: "active",
          OR: [
            // Heartbeat exists but is stale (> 15 min old)
            {
              lastHeartbeat: {
                lt: cutoff,
              },
            },
            // No heartbeat AND session started > 15 min ago (never got first heartbeat)
            {
              AND: [
                { lastHeartbeat: null },
                { startedAt: { lt: cutoff } },
              ],
            },
          ],
        },
      });

      for (const session of sessions) {
        let totalDuration = session.totalActiveDuration || 0;

        if (session.startedAt) {
          const hbTime = session.lastHeartbeat
            ? new Date(session.lastHeartbeat).getTime()
            : session.startedAt
              ? new Date(session.startedAt).getTime()
              : Date.now();
          const startTime = new Date(session.startedAt).getTime();
          const elapsedSeconds = Math.max(
            0,
            Math.floor((hbTime - startTime) / 1000),
          );

          totalDuration += Math.min(elapsedSeconds, 8 * 3600);
        }

        await prisma.work_sessions.update({
          where: {
            id: session.id,
          },
          data: {
            totalActiveDuration: totalDuration,

            status: "ended",

            sessionEnd: session.lastHeartbeat || new Date(),

            startedAt: null,

            isAutoEnded: true,
          },
        });

        console.log(`⚠️ Auto-ended inactive session ${session.id}`);
      }
    } catch (err) {
      console.error("❌ Auto-end error:", err);
    }
  }

  // =====================================================
  // BUILD SESSION RESPONSE
  // =====================================================

  buildSessionResponse(session) {
    let liveDuration = session.totalActiveDuration || 0;

    if (session.status === "active" && session.startedAt) {
      const elapsedSeconds = Math.max(
        0,
        Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000),
      );

      // Clamp runaway live duration to at most 8 hours
      liveDuration += Math.min(elapsedSeconds, 8 * 3600);
    }

    return {
      id: session.id,

      userId: session.userId,

      status: session.status,

      startedAt: session.startedAt,

      sessionStart: session.sessionStart,

      sessionEnd: session.sessionEnd,

      lastHeartbeat: session.lastHeartbeat,

      totalActiveDuration: session.totalActiveDuration || 0,

      isAutoEnded: session.isAutoEnded,
    };
  }
}

module.exports = new WorkSessionService();
