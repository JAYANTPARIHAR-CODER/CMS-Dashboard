// backend/src/modules/tasks/tasks.analytics.js

/**
 * Normalizes task status to standard Obrive status keys: "pending" | "in-progress" | "completed"
 * @param {string} status 
 * @returns {"pending" | "in-progress" | "completed"}
 */
function normalizeTaskStatus(status) {
  if (!status) return "pending";
  const s = String(status).toLowerCase().trim();
  if (s === "done" || s === "completed") return "completed";
  if (s === "in_progress" || s === "in-progress" || s === "working") return "in-progress";
  return "pending";
}

/**
 * Checks whether a task is overdue relative to a reference time (default: now)
 * @param {Object} task
 * @param {Date} [referenceTime]
 * @returns {boolean}
 */
function isTaskOverdue(task, referenceTime = new Date()) {
  if (!task || !task.deadline) return false;
  const deadlineDate = new Date(task.deadline);
  if (Number.isNaN(deadlineDate.getTime())) return false;
  
  const status = normalizeTaskStatus(task.status);
  if (status === "completed") return false;

  return deadlineDate.getTime() < referenceTime.getTime();
}

/**
 * Computes top performer from a list of member statistics
 * @param {Array<Object>} memberStats
 * @returns {Object|null}
 */
function calculateTopPerformer(memberStats = []) {
  if (!Array.isArray(memberStats) || memberStats.length === 0) return null;

  // Filter members who have at least one assigned task
  const activeMembers = memberStats.filter((m) => m.total_tasks > 0);
  if (activeMembers.length === 0) return null;

  // Sort primarily by completed_tasks desc, secondarily by completion_rate desc, tertiarily by fewest overdue
  const sorted = [...activeMembers].sort((a, b) => {
    if (b.completed_tasks !== a.completed_tasks) {
      return b.completed_tasks - a.completed_tasks;
    }
    if (b.completion_rate !== a.completion_rate) {
      return b.completion_rate - a.completion_rate;
    }
    return a.overdue_tasks - b.overdue_tasks;
  });

  return sorted[0];
}

/**
 * Computes comprehensive team performance metrics
 * @param {Array<Object>} tasks
 * @param {Array<Object>} users
 * @param {Date} [referenceTime]
 * @returns {Object}
 */
function calculateTeamMetrics(tasks = [], users = [], referenceTime = new Date()) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const safeUsers = Array.isArray(users) ? users : [];

  const summary = {
    total: safeTasks.length,
    pending: 0,
    in_progress: 0,
    completed: 0,
    overdue: 0,
    completion_rate: 0,
    priority_distribution: {
      high: 0,
      medium: 0,
      low: 0,
    },
    member_stats: [],
    top_performer: null,
  };

  // Map to hold per-member accumulators
  const memberMap = new Map();

  for (const user of safeUsers) {
    const uid = Number(user.id);
    if (!memberMap.has(uid)) {
      memberMap.set(uid, {
        id: uid,
        name: user.name || "Team Member",
        email: user.email || "",
        avatar_url: user.avatar_url || null,
        job_title: user.job_title || "",
        total_tasks: 0,
        pending_tasks: 0,
        in_progress_tasks: 0,
        completed_tasks: 0,
        overdue_tasks: 0,
        completion_rate: 0,
      });
    }
  }

  for (const task of safeTasks) {
    const status = normalizeTaskStatus(task.status);
    const overdue = isTaskOverdue(task, referenceTime);

    if (status === "completed") {
      summary.completed++;
    } else if (status === "in-progress") {
      summary.in_progress++;
    } else {
      summary.pending++;
    }

    if (overdue) {
      summary.overdue++;
    }

    // Priority distribution
    const prio = String(task.priority || "medium").toLowerCase();
    if (prio === "high") {
      summary.priority_distribution.high++;
    } else if (prio === "low") {
      summary.priority_distribution.low++;
    } else {
      summary.priority_distribution.medium++;
    }

    // Member assignment stats
    const assigneeId = task.assigned_to != null ? Number(task.assigned_to) : null;
    if (assigneeId != null) {
      if (!memberMap.has(assigneeId)) {
        memberMap.set(assigneeId, {
          id: assigneeId,
          name: task.assigned_user?.name || `Member #${assigneeId}`,
          email: task.assigned_user?.email || "",
          avatar_url: task.assigned_user?.avatar_url || null,
          job_title: task.assigned_user?.job_title || "",
          total_tasks: 0,
          pending_tasks: 0,
          in_progress_tasks: 0,
          completed_tasks: 0,
          overdue_tasks: 0,
          completion_rate: 0,
        });
      }

      const m = memberMap.get(assigneeId);
      m.total_tasks++;
      if (status === "completed") {
        m.completed_tasks++;
      } else if (status === "in-progress") {
        m.in_progress_tasks++;
      } else {
        m.pending_tasks++;
      }

      if (overdue) {
        m.overdue_tasks++;
      }
    }
  }

  // Calculate completion rates
  summary.completion_rate =
    summary.total > 0
      ? Math.round((summary.completed / summary.total) * 1000) / 10
      : 0;

  const memberStatsList = Array.from(memberMap.values()).map((m) => {
    const rate =
      m.total_tasks > 0
        ? Math.round((m.completed_tasks / m.total_tasks) * 1000) / 10
        : 0;
    return {
      ...m,
      completion_rate: rate,
    };
  });

  // Sort members: highest completed tasks first, then total tasks
  memberStatsList.sort((a, b) => {
    if (b.completed_tasks !== a.completed_tasks) {
      return b.completed_tasks - a.completed_tasks;
    }
    return b.total_tasks - a.total_tasks;
  });

  summary.member_stats = memberStatsList;
  summary.top_performer = calculateTopPerformer(memberStatsList);

  return summary;
}

module.exports = {
  normalizeTaskStatus,
  isTaskOverdue,
  calculateTopPerformer,
  calculateTeamMetrics,
};
