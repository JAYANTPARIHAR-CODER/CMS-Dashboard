"use client";

import { motion, type Variants } from "framer-motion";
import { AlertCircle, Calendar, CheckCircle, Crown, Users } from "lucide-react";
import React from "react";
import type { ProjectItem } from "@/components/dashboard/ProjectCard";
import { apiFetch } from "@/lib/api";

const formatStatus = (status?: string) => {
  if (!status) return "Planning";

  return status
    .split(/[_-\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "Completed":
      return { bg: "bg-green-100", text: "text-green-700", icon: CheckCircle };
    case "In Progress":
      return { bg: "bg-blue-100", text: "text-blue-700", icon: AlertCircle };
    case "Planning":
      return {
        bg: "bg-yellow-100",
        text: "text-yellow-700",
        icon: AlertCircle,
      };
    default:
      return { bg: "bg-gray-100", text: "text-gray-700", icon: AlertCircle };
  }
};

const MyProjectsDetailsSection = ({
  project,
  onUpdate,
}: {
  project: ProjectItem | null;
  onUpdate?: () => void;
}) => {
  const [_updatingProgress, setUpdatingProgress] = React.useState(false);
  const [currentUser, setCurrentUser] = React.useState<any>(null);

  React.useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
  }, []);

  if (!project) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center rounded-2xl bg-white p-6 text-center shadow-sm">
        <p className="text-gray-400">Select a project to view details</p>
      </div>
    );
  }

  const handleUpdateProgress = async (newProgress: number) => {
    try {
      setUpdatingProgress(true);
      const response = await apiFetch(`/projects/${project.id}/progress`, {
        method: "PUT",
        body: JSON.stringify({ progress: newProgress }),
      });
      const result = await response.json();
      if (result.success && onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error("Error updating progress:", error);
    } finally {
      setUpdatingProgress(false);
    }
  };

  const details = project as any;

  if (!details) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center rounded-2xl bg-white p-8 shadow-sm">
        <p className="text-gray-400 text-center">Project details not found</p>
      </div>
    );
  }

  const statusText = formatStatus(details.status);
  const statusConfig = getStatusColor(statusText);
  const StatusIcon = statusConfig.icon;
  const hasTaskArray = Array.isArray(details.tasks) && details.tasks.length > 0;
  const totalTasks =
    hasTaskArray
      ? details.tasks.length
      : typeof details.allTasks === "number"
        ? details.allTasks
        : typeof details.total_tasks === "number"
          ? details.total_tasks
          : 0;

  const completedTasks =
    hasTaskArray
      ? details.tasks.filter((t: any) => {
          const s = String(t.status || "").toLowerCase().trim();
          return s === "completed" || s === "done";
        }).length
      : typeof details.completedTasks === "number"
        ? details.completedTasks
        : typeof details.completed_tasks === "number"
          ? details.completed_tasks
          : 0;

  const activeTasks =
    hasTaskArray
      ? details.tasks.filter((t: any) => {
          const s = String(t.status || "").toLowerCase().trim();
          return s !== "completed" && s !== "done";
        }).length
      : typeof details.activeTasks === "number"
        ? details.activeTasks
        : Math.max(0, totalTasks - completedTasks);

  const progress =
    totalTasks > 0
      ? Math.max(
          0,
          Math.min(100, Math.round((completedTasks / totalTasks) * 100)),
        )
      : typeof details.progress === "number"
        ? Math.max(0, Math.min(100, details.progress))
        : typeof details.progress === "string" &&
            Number.isFinite(Number(details.progress))
          ? Math.max(0, Math.min(100, Number(details.progress)))
          : 0;
  const assignees = details.assignees || [];

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <motion.div
      className="h-full min-h-0 overflow-y-auto rounded-2xl bg-white p-6 shadow-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header Info */}
      <motion.div
        className="mb-5"
        variants={itemVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <span className="inline-block mb-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#eef7ff] text-[#073933] border border-blue-200/60">
              {project.code || "PRJ"}
            </span>
            <h2 className="text-xl font-bold text-[#073933] leading-tight">
              {project.name}
            </h2>
          </div>
          <div
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 shadow-2xs ${statusConfig.bg}`}
          >
            <StatusIcon className={`h-3.5 w-3.5 ${statusConfig.text}`} />
            <span className={`text-xs font-bold ${statusConfig.text}`}>
              {statusText}
            </span>
          </div>
        </div>
        <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/60">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
            Overview
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            {details.description || "No description provided for this project."}
          </p>
        </div>
      </motion.div>

      {/* Progress Card */}
      <motion.div
        className="mb-5 bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-4"
        variants={itemVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Overall Progress
          </span>
          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#eef7ff] text-[#073933] border border-blue-200/60">
            {progress}%
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
          <motion.div
            className="h-2 rounded-full bg-[#073933] transition-all"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, delay: 0.2 }}
          />
        </div>
        {details.leader_id &&
          currentUser?.id &&
          Number(details.leader_id) === Number(currentUser.id) && (
            <div className="mt-3 pt-3 border-t border-slate-200/60">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                  Update Progress Slider
                </label>
                <span className="text-xs font-bold text-[#073933]">{progress}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) =>
                  handleUpdateProgress(parseInt(e.target.value, 10))
                }
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#073933]"
              />
            </div>
          )}
      </motion.div>

      {/* Metrics Stat Cards */}
      <motion.div
        className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          variants={itemVariants}
          className="bg-white border border-slate-200/80 rounded-xl p-3.5 shadow-2xs"
        >
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Total Tasks
          </p>
          <p className="text-2xl font-bold text-[#073933] mb-1">
            {totalTasks}
          </p>
          <span className="inline-block text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
            {completedTasks} completed
          </span>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="bg-white border border-slate-200/80 rounded-xl p-3.5 shadow-2xs"
        >
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Active Tasks
          </p>
          <p className="text-2xl font-bold text-[#073933] mb-1">
            {activeTasks}
          </p>
          <span className="inline-block text-[10px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-100">
            In progress
          </span>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="bg-white border border-slate-200/80 rounded-xl p-3.5 shadow-2xs"
        >
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Priority
          </p>
          <div className="pt-1">
            <span
              className={`inline-block px-2.5 py-1 rounded-md text-xs font-bold ${
                project.priority === "High"
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : project.priority === "Medium"
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }`}
            >
              {project.priority || "Normal"}
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* Timeline Section */}
      <motion.div
        className="mb-5 border-t border-slate-100 pt-5"
        variants={itemVariants}
        initial="hidden"
        animate="visible"
      >
        <h3 className="mb-3 text-xs font-bold text-[#073933] uppercase tracking-wider">
          Timeline
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-3 bg-slate-50/80 border border-slate-200/60 p-3 rounded-xl">
            <div className="w-8 h-8 rounded-lg bg-[#eef7ff] border border-blue-100 flex items-center justify-center text-[#073933] shrink-0">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Start Date
              </p>
              <p className="text-xs font-semibold text-slate-800">
                {details.startDate || "Not specified"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-50/80 border border-slate-200/60 p-3 rounded-xl">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Target End Date
              </p>
              <p className="text-xs font-semibold text-slate-800">
                {details.endDate || "Not specified"}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Team Members Section */}
      <motion.div
        className="border-t border-slate-100 pt-5"
        variants={itemVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-xs font-bold text-[#073933] uppercase tracking-wider">
            <Users className="h-3.5 w-3.5" />
            Team Members
          </h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#eef7ff] text-[#073933] border border-blue-200/50">
            {assignees.length}
          </span>
        </div>
        <motion.div
          className="space-y-2"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {assignees.length > 0 ? (
            assignees.map((member: any) => {
              const initials = member.name
                ?.split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((part: string) => part[0]?.toUpperCase())
                .join("") || "U";
              return (
                <motion.div
                  key={member.id}
                  className="flex items-center justify-between rounded-xl bg-slate-50/80 border border-slate-200/60 p-2.5 transition-colors hover:bg-slate-100/60"
                  variants={itemVariants}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eef7ff] text-[11px] font-bold text-[#073933] border border-blue-200/60 shrink-0">
                      {initials}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {member.name}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {member.role || "Team member"}
                      </p>
                    </div>
                  </div>
                  {Number(details.leader_id) === Number(member.id) && (
                    <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 border border-amber-200/70">
                      <Crown className="h-3 w-3 text-amber-600" />
                      <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
                        Leader
                      </span>
                    </div>
                  )}
                </motion.div>
              );
            })
          ) : (
            <p className="text-xs text-slate-400 italic py-2">
              No team members assigned yet.
            </p>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default MyProjectsDetailsSection;
