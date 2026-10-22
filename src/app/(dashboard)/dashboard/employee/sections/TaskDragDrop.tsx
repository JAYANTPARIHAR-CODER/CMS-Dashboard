"use client";

import { useEffect, useState } from "react";
import Board from "@/components/dashboard/employee/board/Board";
import type { ProjectItem } from "@/components/dashboard/ProjectCard";
import { apiFetch } from "@/lib/api";
import { showToast } from "@/lib/toast";
import type { Task, TaskStatus } from "./MyProjectTasksSection";

const statusColumns = [
  { id: "pending", label: "Pending" },
  { id: "in-progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
];

function normalizeTaskStatus(status?: string): TaskStatus {
  if (!status) return "pending";
  const s = String(status).toLowerCase().trim();
  if (s === "completed" || s === "done") return "completed";
  if (s === "in_progress" || s === "in-progress" || s === "working") return "in-progress";
  return "pending";
}

type Props = {
  project: (ProjectItem & { tasks?: Task[] }) | null;
  onUpdate?: () => void;
};

export default function TaskDragDrop({ project, onUpdate }: Props) {
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    const projectId = project?.id ? Number(project.id) : null;

    if (!projectId) {
      setTasks([]);
      return;
    }

    if (project?.tasks) {
      setTasks(
        project.tasks.map((task) => ({
          ...task,
          id: String(task.id),
          status: normalizeTaskStatus(task.status),
        })),
      );
    }

    const fetchTasks = async () => {
      try {
        const res = await apiFetch(`/tasks/project/${projectId}`);
        if (res.ok) {
          const json = await res.json();
          const nextTasks = Array.isArray(json.data)
            ? json.data.map((task: Task) => ({
                ...task,
                id: String(task.id),
                status: normalizeTaskStatus(task.status),
              }))
            : [];
          setTasks(nextTasks);
        } else {
          setTasks([]);
        }
      } catch (error) {
        console.error("Failed to fetch project tasks:", error);
        setTasks([]);
      }
    };

    fetchTasks();
  }, [project]);

  const handleTaskDrop = async (task: any, nextStatus: string) => {
    try {
      const res = await apiFetch(`/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus as TaskStatus,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.message || "Failed to update task status");
      }

      const json = await res.json();
      showToast.success(`Task moved to ${nextStatus.replace("-", " ")}`);
      onUpdate?.();
      return json?.data
        ? {
            ...json.data,
            id: String(json.data.id),
            status: normalizeTaskStatus(json.data.status),
          }
        : { ...task, status: nextStatus };
    } catch (err: any) {
      showToast.error(err, "Could not update task status");
      throw err;
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    const task = tasks.find((t) => String(t.id) === String(taskId));
    if (!task) return;
    const previousTasks = tasks;
    setTasks((prev) =>
      prev.map((t) =>
        String(t.id) === String(taskId)
          ? { ...t, status: normalizeTaskStatus(newStatus) }
          : t,
      ),
    );
    try {
      await handleTaskDrop(task, newStatus);
    } catch {
      setTasks(previousTasks);
    }
  };

  if (!project) {
    return (
      <div className="flex h-full min-h-0 w-full items-center justify-center rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-slate-400">Select a project to view board</p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      <div className="w-full min-h-0 flex-1">
        <Board
          mode="tasks"
          tasks={tasks}
          setTasks={setTasks}
          columns={statusColumns}
          getTaskColumnId={(task) => normalizeTaskStatus(task.status)}
          onTaskDrop={handleTaskDrop}
          onStatusChange={handleStatusChange}
          showAddTask={false}
        />
      </div>
    </div>
  );
}
