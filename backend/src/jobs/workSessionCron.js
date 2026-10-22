const cron = require("node-cron");
const workSessionService = require("../modules/work-sessions/work-sessions.service");
const attendanceService = require("../modules/attendance/attendance.service");

// =====================================================
// AUTO REAP INACTIVE & STALE SESSIONS
// =====================================================

function startWorkSessionCron() {
  console.log("🕒 Work session & attendance reaper cron initialized");

  const runReaper = async () => {
    try {
      await workSessionService.autoEndInactiveSessions();
      await attendanceService.reapStaleSessions();
    } catch (err) {
      console.error("❌ Session reaper cron failed:", err.message);
    }
  };

  // Run immediately on boot to clean up any past lingering sessions
  runReaper();

  // Run every 2 minutes
  cron.schedule("*/2 * * * *", runReaper);
}

module.exports = startWorkSessionCron;
