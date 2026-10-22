const test = require("node:test");
const assert = require("node:assert");
const {
  DAY_MS,
  parseDay,
  dayRange,
  mergedActiveSeconds,
  sessionDurationSeconds,
  toSessionRow,
} = require("../src/modules/attendance/attendance.time");
const {
  AttendanceQuerySchema,
  AttendanceSummaryQuerySchema,
  AttendanceExportQuerySchema,
} = require("../src/modules/attendance/attendance.validation");

const NOW = new Date("2026-10-18T12:00:00.000Z");

test("sessionDurationSeconds", async (t) => {
  await t.test("completed session returns exact seconds", () => {
    const s = {
      loginTime: new Date("2026-10-18T10:00:00.000Z"),
      logoutTime: new Date("2026-10-18T12:30:00.000Z"),
    };
    assert.strictEqual(sessionDurationSeconds(s, NOW), 9000);
  });

  await t.test("active session clamps at now", () => {
    const s = { loginTime: new Date("2026-10-18T11:00:00.000Z") };
    assert.strictEqual(sessionDurationSeconds(s, NOW), 3600);
  });

  await t.test("invalid loginTime returns 0", () => {
    const s = { loginTime: "not-a-date", logoutTime: NOW };
    assert.strictEqual(sessionDurationSeconds(s, NOW), 0);
  });

  await t.test("invalid logoutTime returns 0", () => {
    const s = {
      loginTime: new Date("2026-10-18T10:00:00.000Z"),
      logoutTime: "garbage",
    };
    assert.strictEqual(sessionDurationSeconds(s, NOW), 0);
  });

  await t.test("logout before login returns 0", () => {
    const s = {
      loginTime: new Date("2026-10-18T10:00:00.000Z"),
      logoutTime: new Date("2026-10-18T09:00:00.000Z"),
    };
    assert.strictEqual(sessionDurationSeconds(s, NOW), 0);
  });

  await t.test("open session exceeding 8 hours is capped at 28800 seconds (8h)", () => {
    // Session opened 224 hours ago
    const s = { loginTime: new Date("2026-10-09T04:00:00.000Z") };
    assert.strictEqual(sessionDurationSeconds(s, NOW), 28800);
  });
});

test("mergedActiveSeconds", async (t) => {
  await t.test("non-overlapping sessions are summed", () => {
    const sessions = [
      {
        loginTime: new Date("2026-10-18T08:00:00.000Z"),
        logoutTime: new Date("2026-10-18T09:00:00.000Z"),
      },
      {
        loginTime: new Date("2026-10-18T10:00:00.000Z"),
        logoutTime: new Date("2026-10-18T10:30:00.000Z"),
      },
    ];
    assert.strictEqual(mergedActiveSeconds(sessions, NOW), 3600 + 1800);
  });

  await t.test("overlapping sessions are merged, not double counted", () => {
    const sessions = [
      {
        loginTime: new Date("2026-10-18T08:00:00.000Z"),
        logoutTime: new Date("2026-10-18T10:00:00.000Z"),
      },
      {
        loginTime: new Date("2026-10-18T09:00:00.000Z"),
        logoutTime: new Date("2026-10-18T11:00:00.000Z"),
      },
    ];
    // Union is 08:00 -> 11:00 = 10800s, not 14400s.
    assert.strictEqual(mergedActiveSeconds(sessions, NOW), 10800);
  });

  await t.test("identical ranges count once", () => {
    const sessions = [
      {
        loginTime: new Date("2026-10-18T08:00:00.000Z"),
        logoutTime: new Date("2026-10-18T09:00:00.000Z"),
      },
      {
        loginTime: new Date("2026-10-18T08:00:00.000Z"),
        logoutTime: new Date("2026-10-18T09:00:00.000Z"),
      },
    ];
    assert.strictEqual(mergedActiveSeconds(sessions, NOW), 3600);
  });

  await t.test("chained overlap merges into one interval", () => {
    const sessions = [
      {
        loginTime: new Date("2026-10-18T08:00:00.000Z"),
        logoutTime: new Date("2026-10-18T09:30:00.000Z"),
      },
      {
        loginTime: new Date("2026-10-18T09:00:00.000Z"),
        logoutTime: new Date("2026-10-18T10:00:00.000Z"),
      },
      {
        loginTime: new Date("2026-10-18T09:45:00.000Z"),
        logoutTime: new Date("2026-10-18T11:00:00.000Z"),
      },
    ];
    // Union 08:00 -> 11:00 = 10800s.
    assert.strictEqual(mergedActiveSeconds(sessions, NOW), 10800);
  });

  await t.test("open sessions clamp at now", () => {
    const sessions = [{ loginTime: new Date("2026-10-18T11:30:00.000Z") }];
    assert.strictEqual(mergedActiveSeconds(sessions, NOW), 1800);
  });

  await t.test("open sessions exceeding 8 hours clamp at 28800 seconds", () => {
    // Session opened 175 hours ago
    const sessions = [{ loginTime: new Date("2026-10-11T05:00:00.000Z") }];
    assert.strictEqual(mergedActiveSeconds(sessions, NOW), 28800);
  });

  await t.test("rows with invalid timestamps are skipped", () => {
    const sessions = [
      { loginTime: "bad-date", logoutTime: NOW },
      {
        loginTime: new Date("2026-10-18T08:00:00.000Z"),
        logoutTime: new Date("2026-10-18T08:15:00.000Z"),
      },
    ];
    assert.strictEqual(mergedActiveSeconds(sessions, NOW), 900);
  });

  await t.test("zero and negative length rows are ignored", () => {
    const sessions = [
      {
        loginTime: new Date("2026-10-18T08:00:00.000Z"),
        logoutTime: new Date("2026-10-18T08:00:00.000Z"),
      },
      {
        loginTime: new Date("2026-10-18T09:00:00.000Z"),
        logoutTime: new Date("2026-10-18T08:00:00.000Z"),
      },
    ];
    assert.strictEqual(mergedActiveSeconds(sessions, NOW), 0);
  });

  await t.test("empty session list returns 0", () => {
    assert.strictEqual(mergedActiveSeconds([], NOW), 0);
  });
});

test("parseDay and dayRange", async (t) => {
  await t.test("parseDay returns UTC midnight for YYYY-MM-DD", () => {
    const d = parseDay("2026-10-01", null);
    assert.strictEqual(d.toISOString(), "2026-10-01T00:00:00.000Z");
  });

  await t.test("parseDay falls back on invalid or empty input", () => {
    const fallback = new Date(0);
    assert.strictEqual(parseDay("nope", fallback), fallback);
    assert.strictEqual(parseDay("", fallback), fallback);
    assert.strictEqual(parseDay(undefined, fallback), fallback);
  });

  await t.test("dayRange is inclusive of the to-day", () => {
    const { gte, lt } = dayRange("2026-10-01", "2026-10-07");
    assert.strictEqual(gte.toISOString(), "2026-10-01T00:00:00.000Z");
    assert.strictEqual(lt.toISOString(), "2026-10-08T00:00:00.000Z");
    assert.strictEqual(lt.getTime() - gte.getTime(), 7 * DAY_MS);
  });

  await t.test("dayRange defaults to the last 30 days", () => {
    const { gte, lt } = dayRange(undefined, undefined);
    // lt is today 00:00Z; gte is 29 days before, so the span is 30 days.
    assert.strictEqual(lt.getTime() - gte.getTime(), 30 * DAY_MS);
  });
});

test("toSessionRow", async (t) => {
  await t.test("completed row prefers stored sessionDuration", () => {
    const row = toSessionRow(
      {
        id: 1,
        userId: 7,
        users: { name: "Ada", email: "ada@obrive.com" },
        loginTime: new Date("2026-10-18T10:00:00.000Z"),
        logoutTime: new Date("2026-10-18T10:05:00.000Z"),
        sessionDuration: 12345,
      },
      NOW,
    );
    assert.strictEqual(row.status, "completed");
    assert.strictEqual(row.durationSeconds, 12345);
    assert.strictEqual(row.employeeName, "Ada");
    assert.strictEqual(row.employeeEmail, "ada@obrive.com");
  });

  await t.test("completed row computes duration when column missing", () => {
    const row = toSessionRow(
      {
        id: 2,
        userId: 7,
        users: null,
        loginTime: new Date("2026-10-18T10:00:00.000Z"),
        logoutTime: new Date("2026-10-18T10:05:00.000Z"),
      },
      NOW,
    );
    assert.strictEqual(row.durationSeconds, 300);
    assert.strictEqual(row.employeeName, null);
  });

  await t.test("active row clamps duration at now", () => {
    const row = toSessionRow(
      {
        id: 3,
        userId: 7,
        users: null,
        loginTime: new Date("2026-10-18T11:00:00.000Z"),
        logoutTime: null,
      },
      NOW,
    );
    assert.strictEqual(row.status, "active");
    assert.strictEqual(row.durationSeconds, 3600);
  });
});

test("AttendanceQuerySchema", async (t) => {
  await t.test("applies defaults", () => {
    const parsed = AttendanceQuerySchema.parse({});
    assert.strictEqual(parsed.page, 1);
    assert.strictEqual(parsed.limit, 50);
  });

  await t.test("coerces numeric query params", () => {
    const parsed = AttendanceQuerySchema.parse({
      employeeId: "12",
      page: "2",
      limit: "100",
      status: "active",
    });
    assert.strictEqual(parsed.employeeId, 12);
    assert.strictEqual(parsed.page, 2);
    assert.strictEqual(parsed.limit, 100);
    assert.strictEqual(parsed.status, "active");
  });

  await t.test("rejects malformed dates", () => {
    assert.throws(() => AttendanceQuerySchema.parse({ from: "10/01/2026" }));
    assert.throws(() => AttendanceQuerySchema.parse({ to: "2026-1-1" }));
  });

  await t.test("rejects limit above 200 and invalid status", () => {
    assert.throws(() => AttendanceQuerySchema.parse({ limit: "201" }));
    assert.throws(() => AttendanceQuerySchema.parse({ status: "online" }));
  });
});

test("AttendanceSummaryQuerySchema", async (t) => {
  await t.test("accepts empty query", () => {
    const parsed = AttendanceSummaryQuerySchema.parse({});
    assert.strictEqual(parsed.employeeId, undefined);
  });

  await t.test("rejects invalid range", () => {
    assert.throws(() =>
      AttendanceSummaryQuerySchema.parse({ from: "x", to: "y" }),
    );
  });
});

test("AttendanceExportQuerySchema", async (t) => {
  await t.test("accepts a week date and employee filter", () => {
    const parsed = AttendanceExportQuerySchema.parse({
      week: "2026-10-12",
      employeeId: "3",
    });
    assert.strictEqual(parsed.week, "2026-10-12");
    assert.strictEqual(parsed.employeeId, 3);
  });

  await t.test("accepts a month and empty query", () => {
    assert.strictEqual(
      AttendanceExportQuerySchema.parse({ month: "2026-10" }).month,
      "2026-10",
    );
    const empty = AttendanceExportQuerySchema.parse({});
    assert.strictEqual(empty.week, undefined);
    assert.strictEqual(empty.month, undefined);
  });

  await t.test("rejects malformed week/month formats", () => {
    assert.throws(() => AttendanceExportQuerySchema.parse({ week: "2026-10" }));
    assert.throws(() =>
      AttendanceExportQuerySchema.parse({ month: "2026-10-12" }),
    );
    assert.throws(() =>
      AttendanceExportQuerySchema.parse({ month: "October" }),
    );
  });
});


