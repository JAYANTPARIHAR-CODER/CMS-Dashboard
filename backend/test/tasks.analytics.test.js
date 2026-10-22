// backend/test/tasks.analytics.test.js
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  normalizeTaskStatus,
  isTaskOverdue,
  calculateTopPerformer,
  calculateTeamMetrics,
} = require("../src/modules/tasks/tasks.analytics");

describe("normalizeTaskStatus", () => {
  it("normalizes completed and done statuses", () => {
    assert.equal(normalizeTaskStatus("done"), "completed");
    assert.equal(normalizeTaskStatus("completed"), "completed");
    assert.equal(normalizeTaskStatus("COMPLETED"), "completed");
  });

  it("normalizes in_progress and working statuses", () => {
    assert.equal(normalizeTaskStatus("in_progress"), "in-progress");
    assert.equal(normalizeTaskStatus("in-progress"), "in-progress");
    assert.equal(normalizeTaskStatus("working"), "in-progress");
  });

  it("falls back to pending for unknown, null, or todo", () => {
    assert.equal(normalizeTaskStatus("todo"), "pending");
    assert.equal(normalizeTaskStatus("pending"), "pending");
    assert.equal(normalizeTaskStatus(null), "pending");
    assert.equal(normalizeTaskStatus(""), "pending");
  });
});

describe("isTaskOverdue", () => {
  const now = new Date("2026-10-22T10:00:00Z");

  it("flags past deadline tasks as overdue if not completed", () => {
    const task = {
      deadline: "2026-10-20T10:00:00Z",
      status: "in-progress",
    };
    assert.equal(isTaskOverdue(task, now), true);
  });

  it("does not flag completed tasks as overdue even if deadline was past", () => {
    const task = {
      deadline: "2026-10-20T10:00:00Z",
      status: "completed",
    };
    assert.equal(isTaskOverdue(task, now), false);
  });

  it("does not flag future deadline tasks as overdue", () => {
    const task = {
      deadline: "2026-10-25T10:00:00Z",
      status: "pending",
    };
    assert.equal(isTaskOverdue(task, now), false);
  });

  it("returns false if task has no deadline or invalid deadline", () => {
    assert.equal(isTaskOverdue({ status: "pending" }, now), false);
    assert.equal(isTaskOverdue({ deadline: "invalid-date", status: "pending" }, now), false);
    assert.equal(isTaskOverdue(null, now), false);
  });
});

describe("calculateTopPerformer", () => {
  it("returns null for empty members list", () => {
    assert.equal(calculateTopPerformer([]), null);
    assert.equal(calculateTopPerformer(null), null);
  });

  it("identifies the top performer by completed tasks and completion rate", () => {
    const members = [
      { id: 1, name: "Alice", total_tasks: 10, completed_tasks: 8, completion_rate: 80, overdue_tasks: 0 },
      { id: 2, name: "Bob", total_tasks: 5, completed_tasks: 5, completion_rate: 100, overdue_tasks: 0 },
      { id: 3, name: "Charlie", total_tasks: 12, completed_tasks: 9, completion_rate: 75, overdue_tasks: 1 },
    ];
    const top = calculateTopPerformer(members);
    assert.equal(top.id, 3); // Charlie has 9 completed tasks
  });

  it("ignores members with 0 assigned tasks", () => {
    const members = [
      { id: 1, name: "Idle", total_tasks: 0, completed_tasks: 0, completion_rate: 0, overdue_tasks: 0 },
    ];
    assert.equal(calculateTopPerformer(members), null);
  });
});

describe("calculateTeamMetrics", () => {
  const now = new Date("2026-10-22T10:00:00Z");
  const users = [
    { id: 1, name: "Alice", email: "alice@obrive.com", job_title: "Engineer" },
    { id: 2, name: "Bob", email: "bob@obrive.com", job_title: "Designer" },
  ];

  it("accurately computes metrics across tasks and members", () => {
    const tasks = [
      { id: 101, title: "T1", status: "completed", assigned_to: 1, priority: "high", deadline: "2026-10-20T10:00:00Z" },
      { id: 102, title: "T2", status: "in-progress", assigned_to: 1, priority: "medium", deadline: "2026-10-25T10:00:00Z" },
      { id: 103, title: "T3", status: "pending", assigned_to: 2, priority: "low", deadline: "2026-10-18T10:00:00Z" }, // overdue
      { id: 104, title: "T4", status: "completed", assigned_to: 2, priority: "high", deadline: "2026-10-21T10:00:00Z" },
    ];

    const result = calculateTeamMetrics(tasks, users, now);

    assert.equal(result.total, 4);
    assert.equal(result.completed, 2);
    assert.equal(result.in_progress, 1);
    assert.equal(result.pending, 1);
    assert.equal(result.overdue, 1);
    assert.equal(result.completion_rate, 50); // 2/4 = 50%

    assert.equal(result.priority_distribution.high, 2);
    assert.equal(result.priority_distribution.medium, 1);
    assert.equal(result.priority_distribution.low, 1);

    assert.equal(result.member_stats.length, 2);

    const alice = result.member_stats.find((m) => m.id === 1);
    assert.equal(alice.total_tasks, 2);
    assert.equal(alice.completed_tasks, 1);
    assert.equal(alice.in_progress_tasks, 1);
    assert.equal(alice.overdue_tasks, 0);
    assert.equal(alice.completion_rate, 50);

    const bob = result.member_stats.find((m) => m.id === 2);
    assert.equal(bob.total_tasks, 2);
    assert.equal(bob.completed_tasks, 1);
    assert.equal(bob.pending_tasks, 1);
    assert.equal(bob.overdue_tasks, 1);
    assert.equal(bob.completion_rate, 50);

    assert.ok(result.top_performer !== null);
  });

  it("handles empty arrays gracefully", () => {
    const result = calculateTeamMetrics([], []);
    assert.equal(result.total, 0);
    assert.equal(result.completion_rate, 0);
    assert.equal(result.top_performer, null);
    assert.deepEqual(result.member_stats, []);
  });
});
