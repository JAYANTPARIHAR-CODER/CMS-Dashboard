"use client";

import { AnimatePresence, motion } from "framer-motion";

import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Circle,
  ClipboardList,
  Clock3,
  FileText,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { ProjectItem } from "@/components/dashboard/ProjectCard";
import { apiFetch } from "@/lib/api";
import { showToast } from "@/lib/toast";

export type TaskStatus = "pending" | "in-progress" | "completed";

export type Task = {
  id: number;
  project_id: number;
  task_number: string;
  title: string;
  description?: string;
  deadline?: string;
  status: TaskStatus;
  created_at?: string;
};

type Props = {
  project: (ProjectItem & { tasks?: Task[] }) | null;
  onUpdate?: () => void;
};

const formatDateTime = (value?: string) => {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const statusStyles = {
  pending: {
    label: "Pending",
    pill: "bg-amber-100 text-amber-700",
    select: "border-amber-200 text-amber-700",
    icon: Circle,
    progress: 33,
  },
  "in-progress": {
    label: "In Progress",
    pill: "bg-sky-100 text-sky-700",
    select: "border-sky-200 text-sky-700",
    icon: Clock3,
    progress: 50,
  },
  completed: {
    label: "Completed",
    pill: "bg-emerald-100 text-emerald-700",
    select: "border-emerald-200 text-emerald-700",
    icon: CheckCircle2,
    progress: 100,
  },
};

const MyProjectTasksSection = ({ project, onUpdate }: Props) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<
    "all" | "pending" | "in-progress" | "completed" | "overdue"
  >("all");
  const [_loading, setLoading] = useState(false);
  const [_updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [updateText, setUpdateText] = useState("");
  const [taskActivities, setTaskActivities] = useState<Record<number, any[]>>({});
  const [savingUpdate, setSavingUpdate] = useState(false);

  const fetchTaskActivities = async (taskId: number) => {
    try {
      const res = await apiFetch(`/tasks/${taskId}/updates`);
      const json = await res.json();
      if (res.ok && Array.isArray(json.data)) {
        setTaskActivities((prev) => ({ ...prev, [taskId]: json.data }));
      }
    } catch (err) {
      console.error("Failed to fetch task updates:", err);
    }
  };

  const handleSelectTask = (task: Task) => {
    setSelectedTask(task);
    fetchTaskActivities(task.id);
  };

  const handleSaveUpdate = async () => {
    if (!selectedTask || !updateText.trim()) return;
    try {
      setSavingUpdate(true);
      const res = await apiFetch(`/tasks/${selectedTask.id}/updates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: updateText.trim() }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setTaskActivities((prev) => ({
          ...prev,
          [selectedTask.id]: [json.data, ...(prev[selectedTask.id] || [])],
        }));
        setUpdateText("");
      }
    } catch (err) {
      console.error("Failed to save task update:", err);
    } finally {
      setSavingUpdate(false);
    }
  };

  useEffect(() => {
    const projectId = project?.id ? Number(project.id) : null;

    if (!projectId) {
      setTasks([]);
      return;
    }

    if (project?.tasks) {
      setTasks(project.tasks);
    }

    const fetchTasks = async () => {
      try {
        setLoading(true);
        const res = await apiFetch(`/tasks/project/${projectId}`);

        if (res.ok) {
          const json = await res.json();
          setTasks(Array.isArray(json.data) ? json.data : []);
        } else {
          setTasks([]);
        }
      } catch (err) {
        console.error("Cannot fetch tasks", err);
        setTasks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [project]);

  const handleStatusChange = async (taskId: number, status: TaskStatus) => {
    const previousTasks = tasks;

    setTasks((current) =>
      current.map((task) => (task.id === taskId ? { ...task, status } : task)),
    );
    setSelectedTask((prev) =>
      prev && prev.id === taskId ? { ...prev, status } : prev,
    );
    setUpdatingTaskId(taskId);

    try {
      const res = await apiFetch(`/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.message || "Failed to update task status");
      }

      const json = await res.json();
      if (json?.data) {
        const nextStatus = (json.data.status === "in_progress"
          ? "in-progress"
          : json.data.status) as TaskStatus;

        setTasks((current) =>
          current.map((task) =>
            task.id === taskId ? { ...task, ...json.data, status: nextStatus } : task,
          ),
        );
        setSelectedTask((prev) =>
          prev && prev.id === taskId
            ? { ...prev, ...json.data, status: nextStatus }
            : prev,
        );
      }
      showToast.success(
        `Status updated to ${statusStyles[status]?.label || status}`,
      );
      onUpdate?.();
    } catch (err: any) {
      console.error(err);
      showToast.error(err, "Failed to update task status");
      setTasks(previousTasks);
      setSelectedTask((prev) => {
        const oldTask = previousTasks.find((t) => t.id === taskId);
        return prev && prev.id === taskId && oldTask ? oldTask : prev;
      });
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const isTaskOverdue = (t: Task) => {
    if (!t.deadline) return false;
    const status = String(t.status || "").toLowerCase();
    if (status === "completed" || status === "done") return false;
    const deadline = new Date(t.deadline);
    deadline.setHours(23, 59, 59, 999);
    return deadline.getTime() < Date.now();
  };

  const overdueCount = tasks.filter(isTaskOverdue).length;
  const pendingCount = tasks.filter((t) => t.status === "pending").length;
  const inProgressCount = tasks.filter(
    (t) => t.status === "in-progress" || (t.status as string) === "in_progress",
  ).length;
  const completedCount = tasks.filter(
    (t) => t.status === "completed" || (t.status as string) === "done",
  ).length;

  const filteredTasks = tasks.filter((t) => {
    if (filter === "all") return true;
    if (filter === "overdue") {
      return (
        t.deadline &&
        new Date(t.deadline).getTime() < Date.now() &&
        t.status !== "completed"
      );
    }
    if (filter === "in-progress") {
      return (
        t.status === "in-progress" || (t.status as string) === "in_progress"
      );
    }
    if (filter === "completed") {
      return t.status === "completed" || (t.status as string) === "done";
    }
    return t.status === filter;
  });

  if (!project) {
    return (
      <div className="flex h-full items-center justify-center rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-gray-400 text-sm">Select a project to view tasks</p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 w-full gap-4 overflow-hidden">
      {/* MAIN */}
      <div className="flex-1 rounded-2xl bg-[#f5f9ff] p-4 sm:p-6 min-h-0 overflow-y-auto scrollbar-hide">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Project Tasks
            </span>
            <h2 className="text-xl font-bold text-[#073933] leading-tight">
              {project.name}
            </h2>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white text-[#073933] border border-blue-200/60 shadow-2xs">
            {filteredTasks.length} / {tasks.length} {tasks.length === 1 ? "Task" : "Tasks"}
          </span>
        </div>

        {/* Filter Chips Bar */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === "all"
                ? "bg-[#073933] text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            All ({tasks.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("pending")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === "pending"
                ? "bg-amber-600 text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("in-progress")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === "in-progress"
                ? "bg-sky-600 text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            In Progress ({inProgressCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("completed")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === "completed"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            Completed ({completedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("overdue")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === "overdue"
                ? "bg-rose-600 text-white shadow-xs"
                : overdueCount > 0
                  ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Overdue ({overdueCount})
          </button>
        </div>

        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12 rounded-2xl bg-white border border-slate-200/70 shadow-2xs">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef7ff] text-[#073933] border border-blue-100">
                <ClipboardList className="h-7 w-7 stroke-[1.8]" />
              </div>
              <h3 className="mb-1 text-base font-bold text-[#073933]">
                {filter === "all" ? "No Tasks Assigned" : `No ${filter} tasks found`}
              </h3>
              <p className="text-xs text-slate-500">
                {filter === "all"
                  ? "You don't have any tasks for this project yet."
                  : `There are currently no tasks matching the "${filter}" filter.`}
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => {
              const status = statusStyles[task.status] || statusStyles.pending;
              const isActive = selectedTask?.id === task.id;

              return (
                <motion.div layout key={task.id} className="group">
                  <div
                    onClick={() => handleSelectTask(task)}
                    className={`cursor-pointer rounded-2xl bg-white p-4 sm:p-5 border transition-all duration-200 shadow-2xs ${
                      isActive
                        ? "border-[#073933] ring-2 ring-[#073933]/15 shadow-sm"
                        : "border-slate-200/80 hover:border-slate-300 hover:shadow-xs"
                    }`}
                  >
                    {/* Card Header: Task ID, Overdue Badge & Status */}
                    <div className="flex items-center justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded-md bg-[#eef7ff] text-[#073933] border border-blue-200/60">
                          {task.task_number || `TSK-${task.id}`}
                        </span>
                        {isTaskOverdue(task) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            Overdue
                          </span>
                        )}
                      </div>
                      <div
                        className="flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={task.status}
                          onChange={(e) =>
                            handleStatusChange(
                              task.id,
                              e.target.value as TaskStatus,
                            )
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border outline-none cursor-pointer transition ${status.pill}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    {/* Title & Description preview */}
                    <div className="mb-3">
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#073933] leading-snug">
                        {task.title}
                      </h4>
                      {task.description && (
                        <p className="text-xs text-slate-500 line-clamp-1 mt-1 leading-relaxed">
                          {task.description}
                        </p>
                      )}
                    </div>

                    {/* Card Footer: Metadata info with icons */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-[11px]">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-slate-400 font-medium">Created:</span>
                        <span className="font-semibold text-slate-700">
                          {formatDateTime(task.created_at)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Clock3 className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-slate-400 font-medium">Deadline:</span>
                        <span className="font-semibold text-slate-800">
                          {formatDateTime(task.deadline)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* EXPANDED DETAILS */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-slate-50/80 px-5 pb-5 pt-3 rounded-b-2xl border-x border-b border-slate-200/80 -mt-2 space-y-4"
                      >
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Task Description
                          </label>
                          <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200/60 shadow-2xs">
                            {task.description || "No full description provided for this task."}
                          </p>
                        </div>

                        {/* RECENT ACTIVITY */}
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                            Recent Activity
                          </p>
                          <div className="space-y-2">
                            {(taskActivities[task.id] && taskActivities[task.id].length > 0) ? (
                              taskActivities[task.id].map((u, i) => (
                                <div
                                  key={u.id || i}
                                  className="flex gap-3 items-center bg-white p-2.5 rounded-xl border border-slate-200/60 shadow-2xs"
                                >
                                  {u.user?.avatar_url ? (
                                    <img
                                      src={u.user.avatar_url}
                                      alt={u.user?.name || "User"}
                                      className="w-8 h-8 rounded-full object-cover border border-slate-100"
                                    />
                                  ) : (
                                    <div className="w-8 h-8 rounded-full bg-[#073933] text-white text-xs font-bold flex items-center justify-center shrink-0">
                                      {u.user?.name ? u.user.name.charAt(0).toUpperCase() : "U"}
                                    </div>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                      <p className="text-xs font-bold text-slate-800">
                                        {u.user?.name || "Team Member"}
                                      </p>
                                      <span className="text-[10px] text-slate-400 font-medium">
                                        {u.created_at
                                          ? new Date(u.created_at).toLocaleTimeString([], {
                                              hour: "2-digit",
                                              minute: "2-digit",
                                            })
                                          : ""}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-600 truncate mt-0.5">
                                      {u.content}
                                    </p>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-xs text-slate-400 italic bg-white p-2.5 rounded-xl border border-slate-200/60">
                                No activity updates yet.
                              </p>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT PANEL */}
      <AnimatePresence>
        {selectedTask && (
          <motion.div
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            className="w-[320px] bg-white rounded-2xl p-5 border border-slate-200/80 shadow-md relative flex flex-col"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <span className="font-mono text-[11px] font-bold text-[#073933] bg-[#eef7ff] border border-blue-200/60 px-2 py-0.5 rounded">
                  {selectedTask.task_number || `TSK-${selectedTask.id}`}
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">
                  Task Details
                </h3>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 flex-1 overflow-y-auto">
              <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200/60">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Task Title
                </p>
                <p className="text-xs font-bold text-slate-800">
                  {selectedTask.title}
                </p>
              </div>

              <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200/60">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Deadline
                </p>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Clock3 className="w-3.5 h-3.5 text-slate-400" />
                  {formatDateTime(selectedTask.deadline)}
                </div>
              </div>

              {selectedTask.deadline &&
                new Date(selectedTask.deadline).getTime() < Date.now() &&
                selectedTask.status !== "completed" && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs text-rose-800">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <p className="leading-snug">
                      <span className="font-bold">Overdue:</span> Deadline has passed. Please update status or follow up with the project lead.
                    </p>
                  </div>
                )}

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Update Status
                </label>
                <select
                  value={selectedTask.status}
                  onChange={(e) =>
                    handleStatusChange(
                      selectedTask.id,
                      e.target.value as TaskStatus,
                    )
                  }
                  className={`w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-[#073933]/15 transition-all ${
                    statusStyles[selectedTask.status]?.select || "border-slate-200 text-slate-700"
                  }`}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {/* ADD UPDATE */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Add Activity Note
                </label>
                <textarea
                  value={updateText}
                  onChange={(e) => setUpdateText(e.target.value)}
                  placeholder="Describe recent progress or notes..."
                  rows={3}
                  disabled={savingUpdate}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs outline-none focus:ring-2 focus:ring-[#073933]/15 focus:border-[#073933] transition-all resize-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <button
              className="mt-4 w-full bg-[#073933] hover:bg-[#0b534b] text-white py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-95 disabled:opacity-50"
              onClick={handleSaveUpdate}
              disabled={savingUpdate || !updateText.trim()}
            >
              {savingUpdate ? "Saving..." : "Save Update"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyProjectTasksSection;
