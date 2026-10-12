require("dotenv").config();
require("./config_validation");
// Fix for BigInt serialization
BigInt.prototype.toJSON = function () {
  return this.toString();
};

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { prisma, connectWithRetry } = require("./db");
const _bcrypt = require("bcrypt");
const _jwt = require("jsonwebtoken");
const startWorkSessionCron = require("./src/jobs/workSessionCron");
const startAudioRoomCron = require("./src/jobs/audioRoomCron");
const http = require("node:http");
const { initializeSocket } = require("./src/socket");
const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;
const cookieParser = require("cookie-parser");

// ── Middleware ───────────────────────────────────────────────
app.use(helmet());
<<<<<<< HEAD
app.use(cors({
    origin: [
      process.env.CLIENT_URL || "http://localhost:3000",
      "https://obrive.in",
      "https://www.obrive.in",
      "https://obrive.com",
      "https://www.obrive.com"
    ],
=======
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  "https://obrive.com",
  "https://www.obrive.com",
  "https://obrive.in",
  "https://www.obrive.in",
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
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
>>>>>>> 283ca91c0107152ba6ba7ae0fb9dd5714fa48a22
    credentials: true,
  }),
);
app.use(
  express.json({
    limit: "10mb",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
const morganFormat = process.env.NODE_ENV === "production" ? "combined" : "dev";
app.use(morgan(morganFormat));
// ============================================
// ✅ PUBLIC HEALTH CHECK
// ============================================
app.get("/api/health", async (_req, res) => {
  try {
    // Check DB
    await prisma.$queryRaw`SELECT 1`;
    // Optional: check queue if initialized. Since we might not have access to boss instance here easily, we'll assume DB is primary dependency for now, or check pg-boss tables.
    const bossCheck =
      await prisma.$queryRaw`SELECT count(*) FROM pgboss.job LIMIT 1`;
    res.json({
      status: "OK",
      db: "CONNECTED",
      worker: "CHECKED",
      timestamp: new Date(),
    });
  } catch (err) {
    res
      .status(503)
      .json({
        status: "ERROR",
        error: "Dependencies unavailable",
        details: err.message,
      });
  }
});

// ======================================================================================
// 🔒 PROTECTED ROUTES (Require Authentication)
// ======================================================================================

//CRM Routes ───────────────────────────────────────────────────────────
app.use("/api/auth", require("./src/modules/auth/auth.routes"));
app.use("/api/employee", require("./src/modules/employee/employee.routes"));
app.use("/api/clients", require("./src/modules/clients/client.routes"));
app.use("/api/client", require("./src/modules/clients/client.routes"));
app.use("/api/hr", require("./src/modules/hr/hr.routes"));
app.use("/api/admin", require("./src/modules/admin/admin.routes"));
app.use(
  "/api/supervisor",
  require("./src/modules/supervisor/supervisor.routes"),
);
// app.use('/api/adduser', require('./src/modules/supervisor/supervisor.routes'));
app.use("/api/meetings", require("./src/modules/meeting/meeting.routes"));
app.use("/api/projects", require("./src/modules/projects/projects.routes"));
app.use("/api/tasks", require("./src/modules/tasks/tasks.routes"));
app.use("/api/events", require("./src/modules/events/events.routes"));
app.use(
  "/api/sticky-notes",
  require("./src/modules/sticky-notes/sticky-notes.routes"),
); // Calendar routes ─────────────────────────────────────────────────────
app.use("/api/calendar", require("./src/modules/calendar/calendar.routes"));
// Vacations/Leaves routes ──────────────────────────────────────────────
app.use("/api/vacations", require("./src/modules/vacations/vacations.routes"));
app.use("/api/leaves", require("./src/modules/leaves/leaves.routes"));
app.use("/api/profile", require("./src/modules/profile/profile.routes"));
// Timer routes ─────────────────────────────────────────────────────────
app.use(
  "/api/work-sessions",
  require("./src/modules/work-sessions/work-sessions.routes"),
);
// Chat routes ──────────────────────────────────────────────────────────
app.use("/api/chat", require("./src/modules/chat/chat.routes"));
// AUDIO-ROOM Routes ===========================================================================
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/livekit/routes/livekit.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/room-config/roomConfig.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/room-start/roomStart.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/room-end/roomEnd.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/room-join/roomJoin.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/room-list/roomList.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/room-details/roomDetails.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/room-leave/roomLeave.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/room-raise-hand/roomRaiseHand.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/room-hand-requests/roomHandRequests.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/room-hand-action/roomHandAction.routes"),
); //  MODERATION ROUTES ─────────────────────────────────────────────
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/speaker-mute/speakerMute.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/speaker-downgrade/speakerDowngrade.routes"),
);
app.use(
  "/api/audio-room",
  require("./src/modules/AUDIO_ROOM/participant-remove/participantRemove.routes"),
);

// PAYMENT ROUTES ───────────────────────────────────────────────
app.use("/api/payments", require("./src/modules/payments/payment.routes"));

// OBLINK AI ROUTES ─────────────────────────────────────────────
app.use("/api/oblink", require("./src/modules/oblink/routes/dashboard"));
app.use(
  "/api/oblink/research",
  require("./src/modules/oblink/routes/research"),
);
app.use("/api/public/research", require("./src/routes/publicResearch"));

// ── Error handler ─────────────────────────────────────────────
app.use(require("./src/middleware/errorHandler"));

// ── Start ─────────────────────────────────────────────────────
async function bootstrap() {
  try {
    if (process.env.DATABASE_URL) {
      await connectWithRetry(5);
      console.log("✅ Database connected");
      // Start cron jobs
      startWorkSessionCron();
      startAudioRoomCron();

      // Start OBLINK Workers
      const { startWorkers } = require("./src/modules/oblink/workers/index");
      await startWorkers();
    } else {
      console.warn(
        "Database not configured; database-dependent modules are unavailable.",
      );
    }

    // Initialize Socket.io
    initializeSocket(server);
    // Start server
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("🔴 Failed to start:", err);
    process.exit(1);
  }
}

bootstrap();

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  console.log("🔌 DB disconnected. Shutting down.");
  process.exit(0);
});
