"use client";

import { AlertTriangle, CheckCircle2, Circle, Clock3 } from "lucide-react";
import { useRef, useState } from "react";
import ConfirmationAlert from "@/components/ConfirmationAlert";
import { apiFetch } from "@/lib/api";
import { showToast } from "@/lib/toast";
import StickyNoteCard, { StickyNoteDetailModal } from "./StickyNoteCard";

type Task = {
  id: string;
  title: string;
  note_date?: string;
  color?: string;
  position?: number;
  user_id?: string;
  author_name?: string;
  status?: "pending" | "in-progress" | "completed";
  description?: string;
  task_number?: string;
  deadline?: string;
};

type Props = {
  task: Task;
  userId: string | null;
  onDelete: (id: string) => void;
  onStatusChange?: (
    taskId: string,
    newStatus: "pending" | "in-progress" | "completed",
  ) => void;
  mode?: "notes" | "tasks";
} & React.HTMLAttributes<HTMLDivElement>;

const statusConfig = {
  pending: {
    label: "Pending",
    icon: Circle,
    badge: "bg-amber-100 text-amber-700",
    border: "#f59e0b",
  },
  "in-progress": {
    label: "In Progress",
    icon: Clock3,
    badge: "bg-sky-100 text-sky-700",
    border: "#0ea5e9",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    badge: "bg-emerald-100 text-emerald-700",
    border: "#10b981",
  },
};

function readableNoteFooter(noteDateKey: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(noteDateKey)) {
    const d = new Date(`${noteDateKey}T12:00:00`);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
  }
  return noteDateKey;
}

const TAP_SQ_DIST = 10 * 10;

export default function TaskCard({
  task,
  userId,
  onDelete,
  onStatusChange,
  mode = "notes",
  className,
  ...props
}: Props) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const pointerOriginRef = useRef<{ x: number; y: number } | null>(null);

  const handleDelete = async () => {
    try {
      setLoading(true);

      const res = await apiFetch(`/sticky-notes/${task.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.message || "Failed to delete note");
      }

      onDelete(task.id);
      setShowConfirm(false);
      showToast.success("Sticky note deleted");
    } catch (err: unknown) {
      console.error(err);
      showToast.error(err, "Failed to delete note");
    } finally {
      setLoading(false);
    }
  };

  const taskStatus = task.status && statusConfig[task.status];
  const StatusIcon = taskStatus?.icon;

  const canDelete = Boolean(
    userId && task.user_id && String(userId) === String(task.user_id),
  );

  return (
    <>
      <div
        {...props}
        className={[
          mode === "tasks"
            ? "relative mb-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm cursor-grab select-none active:cursor-grabbing hover:shadow-md transition-shadow"
            : "relative mb-3 cursor-grab select-none active:cursor-grabbing",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        onPointerDown={(e) => {
          if (mode === "notes") {
            pointerOriginRef.current = { x: e.clientX, y: e.clientY };
          }
          props.onPointerDown?.(e);
        }}
        onDragStart={(e) => {
          pointerOriginRef.current = null;
          if (e.dataTransfer) {
            e.dataTransfer.setData("text/plain", String(task.id));
            e.dataTransfer.effectAllowed = "move";
          }
          props.onDragStart?.(e);
        }}
        onClick={(e) => {
          props.onClick?.(e);
          if (mode !== "notes") return;
          const start = pointerOriginRef.current;
          pointerOriginRef.current = null;
          if (!start) return;
          const dx = e.clientX - start.x;
          const dy = e.clientY - start.y;
          if (dx * dx + dy * dy > TAP_SQ_DIST) return;
          setDetailOpen(true);
        }}
      >
        {mode === "tasks" ? (
          <>
            {task.task_number ? (
              <p className="mb-2 text-[10px] text-gray-400">
                {task.task_number}
              </p>
            ) : null}
            <p className="font-semibold text-[13px] text-[#1a472a]">
              {task.title}
            </p>
            {task.description ? (
              <p className="mt-1 text-[10px] text-gray-500">
                {task.description}
              </p>
            ) : null}
            <div className="mt-3 flex items-center justify-between gap-1.5 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                {taskStatus && StatusIcon ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${taskStatus.badge}`}
                  >
                    <StatusIcon className="h-3.5 w-3.5" />
                    {taskStatus.label}
                  </span>
                ) : null}
                {task.deadline &&
                  new Date(task.deadline).getTime() < Date.now() &&
                  task.status !== "completed" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      <AlertTriangle className="w-3 h-3 text-rose-600" />
                      Overdue
                    </span>
                  )}
              </div>

              {onStatusChange && (
                <select
                  value={task.status || "pending"}
                  onChange={(e) => {
                    e.stopPropagation();
                    onStatusChange(
                      task.id,
                      e.target.value as "pending" | "in-progress" | "completed",
                    );
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="text-[10px] font-semibold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-600 hover:border-[#073933] outline-none cursor-pointer transition"
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              )}
            </div>
          </>
        ) : (
          <StickyNoteCard
            noteId={task.id}
            content={task.title}
            noteDateKey={task.note_date ?? ""}
            displayDate={readableNoteFooter(task.note_date ?? "")}
            color={task.color}
            position={task.position}
            canDelete={canDelete}
            onDeletePress={() => setShowConfirm(true)}
            authorName={task.author_name}
          />
        )}
      </div>

      {mode === "notes" ? (
        <StickyNoteDetailModal
          open={detailOpen}
          onClose={() => setDetailOpen(false)}
          noteId={task.id}
          content={task.title}
          noteDateKey={task.note_date ?? ""}
          displayDate={readableNoteFooter(task.note_date ?? "")}
          color={task.color}
          position={task.position}
          canDelete={canDelete}
          onDeletePress={() => setShowConfirm(true)}
          authorName={task.author_name}
        />
      ) : null}

      {mode === "notes" ? (
        <ConfirmationAlert
          isOpen={showConfirm}
          title="Delete Note"
          description="Are you sure you want to delete this note? This action cannot be undone."
          type="error"
          confirmLabel={loading ? "Deleting..." : "Delete"}
          cancelLabel="Cancel"
          onConfirm={handleDelete}
          onCancel={() => setShowConfirm(false)}
        />
      ) : null}
    </>
  );
}
