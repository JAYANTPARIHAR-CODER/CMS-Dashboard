// backend/src/modules/attendance/attendance.service.js (part 1: time helpers)
// Role-scoped attendance reads over the existing `login_logs` table.
// Every login already creates one row (auth.service); logout closes it by logId.
// No schema change required. All timestamps are server-generated (trusted clock).
const { prisma } = require("../../../db");

const DAY_MS = 24 * 60 * 60 * 1000;

function parseDay(value, fallback) {
  if (!value) return fallback;
  const d = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return fallback;
  return d;
}

function dayRange(from, to) {
  // Inclusive [from 00:00Z, to+1day 00:00Z). Defaults: last 30 days.
  const end = parseDay(to, new Date());
  end.setUTCHours(0, 0, 0, 0);
  const start = parseDay(from, new Date(end.getTime() - 29 * DAY_MS));
  start.setUTCHours(0, 0, 0, 0);
  const gte = start;
  const lt = new Date(end.getTime() + DAY_MS);
  return { gte, lt };
}

const MAX_SESSION_DURATION_SECONDS = 8 * 3600; // 8 hours max cap for abandoned sessions

// Merge overlapping [start,end) intervals so concurrent sessions do not
// inflate totals. Open (active) sessions clamp at `now` or max 8 hours.
function mergedActiveSeconds(sessions, now = new Date()) {
  const intervals = [];
  for (const s of sessions) {
    const start = new Date(s.loginTime).getTime();
    if (Number.isNaN(start)) continue;
    const endRaw = s.logoutTime
      ? new Date(s.logoutTime).getTime()
      : Math.min(now.getTime(), start + MAX_SESSION_DURATION_SECONDS * 1000);
    const end = Number.isNaN(endRaw) ? start : endRaw;
    if (end > start) intervals.push([start, end]);
  }
  intervals.sort((a, b) => a[0] - b[0]);
  let total = 0;
  let curS = null;
  let curE = null;
  for (const [s, e] of intervals) {
    if (curS === null) {
      curS = s;
      curE = e;
    } else if (s <= curE) {
      if (e > curE) curE = e;
    } else {
      total += Math.floor((curE - curS) / 1000);
      curS = s;
      curE = e;
    }
  }
  if (curS !== null) total += Math.floor((curE - curS) / 1000);
  return total;
}

function sessionDurationSeconds(s, now = new Date()) {
  const start = new Date(s.loginTime).getTime();
  if (Number.isNaN(start)) return 0;
  if (s.logoutTime) {
    const end = new Date(s.logoutTime).getTime();
    if (Number.isNaN(end) || end <= start) return 0;
    return Math.floor((end - start) / 1000);
  }
  const end = now.getTime();
  if (Number.isNaN(end) || end <= start) return 0;
  const elapsed = Math.floor((end - start) / 1000);
  return Math.min(elapsed, MAX_SESSION_DURATION_SECONDS);
}

function toSessionRow(s, now = new Date(), isOnline = true) {
  const isReallyActive = !s.logoutTime && Boolean(isOnline);
  return {
    id: s.id,
    userId: s.userId,
    employeeName: s.users ? s.users.name : null,
    employeeEmail: s.users ? s.users.email : null,
    loginTime: s.loginTime,
    logoutTime: s.logoutTime,
    status: isReallyActive ? "active" : "completed",
    durationSeconds:
      typeof s.sessionDuration === "number" && s.logoutTime
        ? s.sessionDuration
        : sessionDurationSeconds(s, now),
  };
}

module.exports = {
  prisma,
  DAY_MS,
  MAX_SESSION_DURATION_SECONDS,
  parseDay,
  dayRange,
  mergedActiveSeconds,
  sessionDurationSeconds,
  toSessionRow,
};
