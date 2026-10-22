const test = require("node:test");
const assert = require("node:assert/strict");

function calculateProgress(project, tasks) {
  const taskList = Array.isArray(tasks)
    ? tasks
    : Array.isArray(project.tasks)
      ? project.tasks
      : null;

  const total = taskList
    ? taskList.length
    : typeof project.total_tasks === "number"
      ? project.total_tasks
      : typeof project.totalTasks === "number"
        ? project.totalTasks
        : typeof project.allTasks === "number"
          ? project.allTasks
          : 0;

  const completed = taskList
    ? taskList.filter((t) => t.status === "completed" || t.status === "done").length
    : typeof project.completed_tasks === "number"
      ? project.completed_tasks
      : typeof project.completedTasks === "number"
        ? project.completedTasks
        : 0;

  return total > 0
    ? Math.max(0, Math.min(100, Math.round((completed / total) * 100)))
    : typeof project.progress === "number" && Number.isFinite(project.progress)
      ? Math.max(0, Math.min(100, Math.round(project.progress)))
      : 0;
}

test("Project Progress Calculation", async (t) => {
  await t.test("returns 100% when all tasks are completed", () => {
    const project = { id: 1, progress: 0 };
    const tasks = [
      { id: 101, status: "completed" },
      { id: 102, status: "completed" },
    ];
    assert.equal(calculateProgress(project, tasks), 100);
  });

  await t.test("returns 100% when tasks are completed or done", () => {
    const project = { id: 2, progress: 0 };
    const tasks = [
      { id: 101, status: "completed" },
      { id: 102, status: "done" },
    ];
    assert.equal(calculateProgress(project, tasks), 100);
  });

  await t.test("returns exact percentage for partial completion", () => {
    const project = { id: 3, progress: 0 };
    const tasks = [
      { id: 1, status: "completed" },
      { id: 2, status: "pending" },
      { id: 3, status: "in-progress" },
      { id: 4, status: "done" },
    ];
    assert.equal(calculateProgress(project, tasks), 50);
  });

  await t.test("handles aggregated counts from backend SQL (supervisor view)", () => {
    const project = {
      id: 4,
      total_tasks: 5,
      completed_tasks: 5,
      progress: 0, // Stale DB progress
    };
    assert.equal(calculateProgress(project), 100);
  });

  await t.test("falls back to manual project.progress when 0 tasks exist", () => {
    const project = { id: 5, progress: 75, total_tasks: 0, completed_tasks: 0 };
    assert.equal(calculateProgress(project), 75);
  });

  await t.test("returns 0% when 0 tasks exist and progress is 0 or null", () => {
    const project = { id: 6, progress: null };
    assert.equal(calculateProgress(project), 0);
  });
});
