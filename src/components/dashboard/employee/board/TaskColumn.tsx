"use client";

import { useState } from "react";
import TaskCard from "./TaskCard";

export default function Column({
  column,
  tasks,
  onDrop,
  onDragStart,
  userId,
  onDelete,
  onStatusChange,
  handleAddCardOpen,
  mode = "notes",
  showLabel = true,
}: any) {
  const [isDragOver, setIsDragOver] = useState(false);

  if (mode === "tasks") {
    return (
      <div
        className={`flex min-w-0 flex-1 flex-col gap-3 rounded-2xl transition-all duration-200 ${
          isDragOver ? "ring-2 ring-[#073933]/30 bg-[#f4f9fd]/60" : ""
        }`}
        onDrop={(e) => {
          setIsDragOver(false);
          onDrop(e, column);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (e.dataTransfer) {
            e.dataTransfer.dropEffect = "move";
          }
        }}
        onDragEnter={() => setIsDragOver(true)}
        onDragLeave={() => setIsDragOver(false)}
      >
        {showLabel ? (
          <div className="rounded-2xl bg-white p-3 border border-slate-100 shadow-2xs">
            <h2 className="text-xs font-bold text-[#073933] text-center">
              {column.label} ({tasks.length})
            </h2>
          </div>
        ) : null}

        <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs">
          <div className="flex-1 space-y-3 overflow-y-auto pe-1 scrollbar-hide">
            {tasks.length > 0 ? (
              tasks.map((task: any) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  draggable
                  onDragStart={() => onDragStart(task)}
                  userId={userId}
                  onDelete={onDelete}
                  onStatusChange={onStatusChange}
                  mode={mode}
                />
              ))
            ) : (
              <div className="flex min-h-[100px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center">
                <span className="text-xs font-medium text-slate-400">
                  Drop task here
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const emptyHint =
    mode === "notes" ? "No notes for this day" : "Drop task here";
  const addLabel = mode === "notes" ? "Add note" : "Add task";

  return (
    <div
      className="flex h-full min-h-0 min-w-0 w-full flex-1 flex-col rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs transition-all"
      onDrop={(e) => onDrop(e, column)}
      onDragOver={(e) => e.preventDefault()}
    >
      <div
        className={`mb-3 flex items-center justify-between rounded-xl px-3 py-2 border transition ${
          column.isToday
            ? "bg-[#eef7ff] border-blue-200"
            : column.isYesterday
              ? "bg-amber-50/70 border-amber-200"
              : "bg-slate-50 border-slate-100"
        }`}
      >
        <h2 className="text-xs font-bold text-[#073933] truncate">
          {column.label}
        </h2>
        {column.isToday ? (
          <span className="rounded-full bg-[#073933] px-2 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider shrink-0">
            Today
          </span>
        ) : column.isYesterday ? (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-800 uppercase tracking-wider shrink-0">
            Yesterday
          </span>
        ) : null}
      </div>

      <div className="grid min-h-0 min-w-0 flex-1 auto-rows-max gap-2.5 overflow-y-auto overflow-x-hidden pe-1 scrollbar-hide">
        {tasks.length === 0 ? (
          <div className="flex min-h-[80px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-3 py-4 text-center">
            <span className="text-xs font-medium text-slate-400">
              {emptyHint}
            </span>
          </div>
        ) : (
          tasks.map((task: any) => (
            <TaskCard
              key={task.id}
              task={task}
              draggable
              onDragStart={() => onDragStart(task)}
              userId={userId}
              onDelete={onDelete}
              mode={mode}
            />
          ))
        )}

        {handleAddCardOpen ? (
          <button
            type="button"
            className="flex min-h-[50px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 hover:bg-[#eef7ff] hover:border-[#073933]/30 px-3 py-2 text-xs font-semibold text-slate-500 hover:text-[#073933] transition"
            onClick={() => handleAddCardOpen(column.id)}
          >
            <span className="text-base font-bold leading-none">+</span>
            <span>{addLabel}</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
