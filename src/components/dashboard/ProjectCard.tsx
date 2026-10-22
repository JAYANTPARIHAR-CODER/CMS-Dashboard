"use client";

import { Calendar, ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import Image from "next/image";

export type ProjectPriority = "Low" | "Medium" | "High";
type ProjectCardVariant = "dashboard" | "projects";

export interface ProjectAssignee {
  id: string;
  name: string;
  avatarUrl?: string;
  role?: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  name: string;
  createdAtLabel: string;
  priority: ProjectPriority;
  allTasks: number;
  activeTasks: number;
  assignees: ProjectAssignee[];
  extraAssigneesCount?: number;
  progress?: number;
  completedTasks?: number;
  description?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function priorityUI(priority: ProjectPriority) {
  switch (priority) {
    case "High":
      return { label: "High", icon: ChevronUp, color: "text-red-500" };
    case "Medium":
      return { label: "Medium", icon: ChevronUp, color: "text-amber-500" };
    default:
      return { label: "Low", icon: ChevronDown, color: "text-green-500" };
  }
}

export default function ProjectCard({
  project,
  variant,
  onSelectProject,
}: {
  project: ProjectItem;
  variant: ProjectCardVariant;
  onSelectProject?: (project: ProjectItem) => void;
}) {
  const p = priorityUI(project.priority);
  const PriorityIcon = p.icon;

  const visibleAssignees = project.assignees.slice(0, 3);
  const extra =
    (project.extraAssigneesCount ?? 0) +
    Math.max(0, project.assignees.length - visibleAssignees.length);

  const total =
    project.allTasks > 0
      ? project.allTasks
      : Array.isArray((project as any).tasks)
        ? (project as any).tasks.length
        : 0;

  const completed =
    typeof project.completedTasks === "number"
      ? project.completedTasks
      : Array.isArray((project as any).tasks)
        ? (project as any).tasks.filter(
            (t: any) => t.status === "completed" || t.status === "done",
          ).length
        : Math.max(0, total - (project.activeTasks || 0));

  const calculatedProgress =
    total > 0
      ? Math.max(0, Math.min(100, Math.round((completed / total) * 100)))
      : typeof project.progress === "number" && Number.isFinite(project.progress)
        ? Math.max(0, Math.min(100, Math.round(project.progress)))
        : 0;

  if (variant === "dashboard") {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-3.5 transition-all hover:border-slate-200 hover:shadow-md">
        <div className="flex flex-col md:flex-row">
          {/* LEFT SECTION: Project Identity & Metadata */}
          <div className="flex-[1.1] p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex items-start gap-3 sm:gap-4">
              {/* Distinct Code Badge */}
              <div className="relative w-12 h-12 rounded-xl bg-[#F4F9FD] border border-blue-100/60 flex items-center justify-center flex-shrink-0">
                <span className="font-extrabold text-xs text-[#073933] font-michroma">
                  {project.code?.slice(-3) || "PRJ"}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                {/* Project Code Pill */}
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-[#F4F9FD] text-[10px] font-bold text-[#073933] border border-slate-200/50 uppercase tracking-wider">
                    {project.code}
                  </span>
                  {project.status && (
                    <span className="text-[10px] text-slate-400 capitalize">
                      • {project.status.replace("_", " ")}
                    </span>
                  )}
                </div>

                {/* Project Title */}
                <h3 className="text-sm sm:text-base font-bold text-[#073933] leading-snug mb-2.5 truncate">
                  {project.name}
                </h3>

                {/* Sub-elements: Due Date & Priority */}
                <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
                  <div className="flex items-center gap-1.5 text-slate-500 text-xs bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{project.createdAtLabel}</span>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-semibold bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                    <PriorityIcon className={`w-3.5 h-3.5 ${p.color}`} />
                    <span className={p.color}>{p.label}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* VERTICAL DIVIDER */}
          <div className="hidden md:block w-px bg-slate-100 my-3" />

          {/* RIGHT SECTION: Progress & Work Metrics */}
          <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between bg-slate-50/40">
            {/* Progress Header & Bar */}
            <div className="mb-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold text-[#073933] uppercase tracking-wider">
                  Progress
                </span>
                <span className="text-xs font-extrabold text-[#073933]">
                  {calculatedProgress}%
                </span>
              </div>
              <div className="w-full bg-slate-200/70 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#073933] h-full rounded-full transition-all duration-500"
                  style={{ width: `${calculatedProgress}%` }}
                />
              </div>
            </div>

            {/* Metrics Grouped in Structured Containers */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-white p-2 text-center border border-slate-100 shadow-2xs">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-tight">
                  All Tasks
                </p>
                <p className="text-sm font-extrabold text-[#073933] mt-0.5">
                  {project.allTasks}
                </p>
              </div>

              <div className="rounded-xl bg-white p-2 text-center border border-slate-100 shadow-2xs">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-tight">
                  Active
                </p>
                <p className="text-sm font-extrabold text-[#073933] mt-0.5">
                  {project.activeTasks}
                </p>
              </div>

              <div className="rounded-xl bg-white p-2 flex flex-col items-center justify-center border border-slate-100 shadow-2xs">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-tight mb-1">
                  Team
                </p>
                <div className="flex items-center justify-center">
                  {visibleAssignees.map((a, idx) => (
                    <div
                      key={a.id}
                      className="relative w-5 h-5 rounded-full border-2 border-white overflow-hidden shadow-2xs"
                      style={{ marginLeft: idx === 0 ? 0 : -6 }}
                    >
                      {a.avatarUrl ? (
                        <Image
                          src={a.avatarUrl}
                          alt={a.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#eef7ff] flex items-center justify-center text-[8px] font-bold text-[#073933]">
                          {initials(a.name)}
                        </div>
                      )}
                    </div>
                  ))}

                  {extra > 0 && (
                    <div
                      className="w-5 h-5 rounded-full bg-[#073933] text-white flex items-center justify-center text-[8px] font-bold border-2 border-white shadow-2xs"
                      style={{ marginLeft: -6 }}
                    >
                      +{extra}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "projects") {
    return (
      <div
        onClick={() => onSelectProject?.(project)}
        className="rounded-2xl p-4 flex flex-col justify-between cursor-pointer transition-all
                   bg-white border border-slate-100 shadow-sm
                   hover:border-r-4 hover:border-r-[#073933] hover:shadow-md"
      >
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="px-2 py-0.5 rounded-md bg-[#F4F9FD] text-[10px] font-bold text-[#073933] border border-slate-200/50 uppercase">
              {project.code}
            </span>
            <div className="flex items-center gap-1 text-[11px] font-semibold">
              <PriorityIcon className={`w-3.5 h-3.5 ${p.color}`} />
              <span className={p.color}>{p.label}</span>
            </div>
          </div>
          <p className="text-sm font-bold text-[#073933] truncate">
            {project.name}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="my-2">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-slate-400 font-medium">Progress</span>
            <span className="font-bold text-[#073933]">
              {calculatedProgress}%
            </span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#073933] h-full rounded-full transition-all duration-300"
              style={{ width: `${calculatedProgress}%` }}
            />
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelectProject?.(project);
          }}
          className="text-xs font-semibold text-[#073933] hover:text-[#0b534b] flex items-center gap-1 mt-2 transition-colors pt-2 border-t border-slate-50"
        >
          View details <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }
}
