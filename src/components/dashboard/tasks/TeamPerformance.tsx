"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Crown,
  ListTodo,
  RefreshCw,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface MemberStat {
  id: number;
  name: string;
  email: string;
  avatar_url?: string | null;
  job_title?: string;
  total_tasks: number;
  pending_tasks: number;
  in_progress_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
  completion_rate: number;
}

interface TeamAnalytics {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
  overdue: number;
  completion_rate: number;
  priority_distribution: {
    high: number;
    medium: number;
    low: number;
  };
  member_stats: MemberStat[];
  top_performer: MemberStat | null;
}

export default function TeamPerformance() {
  const [analytics, setAnalytics] = useState<TeamAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const res = await apiFetch("/tasks/analytics/team");
      if (!res.ok) {
        throw new Error(`Failed to load team analytics: ${res.status}`);
      }
      const json = await res.json();
      if (json.success && json.data) {
        setAnalytics(json.data);
      } else {
        throw new Error(json.message || "Failed to parse analytics");
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load team analytics");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return (
    <div className="flex-1 flex flex-col min-h-0 w-full overflow-y-auto bg-[#F4F9FD] p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#073933]/60 font-michroma">
            Team Performance & Productivity
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#073933] tracking-tight">
            Workforce Productivity & Leaderboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time delivery velocity, completion rates, and team leaderboard
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl bg-white border border-[#073933]/10 text-[#073933] hover:bg-slate-50 transition shadow-2xs disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Syncing..." : "Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => fetchAnalytics(true)}
            className="font-bold underline ml-2"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Completion Rate */}
        <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">
              Completion Rate
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#073933]">
                {loading ? "..." : `${analytics?.completion_rate || 0}%`}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                overall
              </span>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
              <div
                className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, Math.max(0, analytics?.completion_rate || 0))}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Total Tasks */}
        <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">
              Total Tasks
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ListTodo className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold text-[#073933]">
              {loading ? "..." : analytics?.total || 0}
            </span>
            <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-500">
              <span className="text-emerald-600 font-semibold">
                {analytics?.completed || 0} done
              </span>
              <span>•</span>
              <span className="text-sky-600 font-semibold">
                {analytics?.in_progress || 0} in progress
              </span>
            </div>
          </div>
        </div>

        {/* Overdue Tasks */}
        <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">
              Overdue Tasks
            </span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                (analytics?.overdue || 0) > 0
                  ? "bg-rose-50 text-rose-600"
                  : "bg-emerald-50 text-emerald-600"
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span
                className={`text-3xl font-extrabold ${
                  (analytics?.overdue || 0) > 0
                    ? "text-rose-600"
                    : "text-[#073933]"
                }`}
              >
                {loading ? "..." : analytics?.overdue || 0}
              </span>
              {(analytics?.overdue || 0) > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                  Needs attention
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              {(analytics?.overdue || 0) === 0
                ? "All tasks are on track with deadlines"
                : "Tasks past deadline awaiting completion"}
            </p>
          </div>
        </div>

        {/* Top Performer */}
        <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">
              Top Contributor
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Crown className="w-4 h-4" />
            </div>
          </div>
          <div>
            {analytics?.top_performer ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#073933] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  {analytics.top_performer.avatar_url ? (
                    <img
                      src={analytics.top_performer.avatar_url}
                      alt={analytics.top_performer.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    analytics.top_performer.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#073933] truncate">
                    {analytics.top_performer.name}
                  </p>
                  <p className="text-[11px] text-emerald-600 font-semibold">
                    {analytics.top_performer.completed_tasks} completed (
                    {analytics.top_performer.completion_rate}%)
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                {loading ? "Analyzing..." : "No task completion data yet"}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Priority Distribution Chips */}
      {analytics && (
        <div className="rounded-2xl bg-white border border-slate-100 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#073933]" />
            <span className="text-xs font-bold text-[#073933]">
              Task Priority Breakdown:
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 font-semibold border border-rose-200/60">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              High: {analytics.priority_distribution.high}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 font-semibold border border-amber-200/60">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Medium: {analytics.priority_distribution.medium}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              Low: {analytics.priority_distribution.low}
            </span>
          </div>
        </div>
      )}

      {/* Team Leaderboard Table */}
      <div className="rounded-2xl bg-white border border-slate-100 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#eef7ff] text-[#073933] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#073933]">
                Team Leaderboard
              </h2>
              <p className="text-xs text-slate-400">
                Ranked by completed delivery and task efficiency
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-400">
            {analytics?.member_stats.length || 0} Members
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#F4F9FD] text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4 text-center">Assigned</th>
                <th className="py-3 px-4 text-center">In Progress</th>
                <th className="py-3 px-4 text-center">Overdue</th>
                <th className="py-3 px-4 text-center">Completed</th>
                <th className="py-3 px-4 text-center">Completion Rate</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#073933]" />
                    Loading leaderboard...
                  </td>
                </tr>
              ) : !analytics?.member_stats ||
                analytics.member_stats.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No team member task data available
                  </td>
                </tr>
              ) : (
                analytics.member_stats.map((member, index) => {
                  const isTop3 = index < 3;
                  const medalColors = [
                    "bg-amber-400 text-white",
                    "bg-slate-300 text-slate-800",
                    "bg-amber-700 text-white",
                  ];

                  return (
                    <tr
                      key={member.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      {/* Rank */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          {isTop3 ? (
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${medalColors[index]}`}
                            >
                              {index + 1}
                            </span>
                          ) : (
                            <span className="w-5 h-5 flex items-center justify-center font-bold text-slate-400 text-xs">
                              #{index + 1}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Member */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#073933] text-white flex items-center justify-center font-bold text-xs shrink-0">
                            {member.avatar_url ? (
                              <img
                                src={member.avatar_url}
                                alt={member.name}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              member.name.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-[#073933] truncate">
                              {member.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {member.job_title || member.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Total Assigned */}
                      <td className="py-3.5 px-4 text-center font-semibold text-slate-700">
                        {member.total_tasks}
                      </td>

                      {/* In Progress */}
                      <td className="py-3.5 px-4 text-center text-sky-600 font-semibold">
                        {member.in_progress_tasks}
                      </td>

                      {/* Overdue */}
                      <td className="py-3.5 px-4 text-center">
                        {member.overdue_tasks > 0 ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            {member.overdue_tasks}
                          </span>
                        ) : (
                          <span className="text-slate-300">0</span>
                        )}
                      </td>

                      {/* Completed */}
                      <td className="py-3.5 px-4 text-center font-bold text-emerald-600">
                        {member.completed_tasks}
                      </td>

                      {/* Completion Rate Bar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-20 bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min(100, Math.max(0, member.completion_rate))}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-[#073933] w-10 text-right">
                            {member.completion_rate}%
                          </span>
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 text-right">
                        {member.total_tasks === 0 ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">
                            Idle
                          </span>
                        ) : member.overdue_tasks > 0 ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                            Overdue tasks
                          </span>
                        ) : member.completion_rate >= 80 ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            High Performer
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            On Track
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
