"use client";

import { motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Filter,
  Monitor,
  RefreshCw,
  Search,
  User,
  UserCheck,
  Users,
} from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import SkeletonLoading from "@/components/SkelitonLoading";
import { useSocket } from "@/context/SocketContext";
import { apiFetch } from "@/lib/api";

interface SessionLog {
  id: number;
  userId: number;
  employeeName: string | null;
  employeeEmail: string | null;
  loginTime: string;
  logoutTime: string | null;
  status: "active" | "completed";
  durationSeconds: number;
  ipAddress?: string | null;
  userAgent?: string | null;
  user?: {
    id: number;
    name: string;
    email: string;
    department?: string | null;
    job_title?: string | null;
    avatar_url?: string | null;
    role?: string;
  } | null;
}

interface EmployeeSummary {
  userId: number;
  name: string;
  email: string;
  department: string;
  jobTitle: string;
  avatarUrl: string | null;
  activeNow: boolean;
  sessionCount: number;
  totalActiveSeconds: number;
  totalHoursFormatted: string;
  lastSeen: string | null;
}

interface AttendanceSummaryData {
  timeframe: { from: string; to: string };
  totalSessions: number;
  activeSessions: number;
  completedSessions: number;
  totalActiveSeconds: number;
  totalHoursFormatted: string;
  headcount: number;
  employees: EmployeeSummary[];
}

export default function AttendanceDashboard() {
  const [timeframeOption, setTimeframeOption] = useState<
    "today" | "7days" | "30days"
  >("today");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | "">("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "completed"
  >("all");
  const [viewTab, setViewTab] = useState<"presence" | "logs">("presence");
  const [search, setSearch] = useState("");

  const [summary, setSummary] = useState<AttendanceSummaryData | null>(null);
  const [logs, setLogs] = useState<SessionLog[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Calculate date string bounds (YYYY-MM-DD) based on local user timeframe
  const getDateRange = useCallback(() => {
    const end = new Date();
    const start = new Date();
    if (timeframeOption === "today") {
      // today only
    } else if (timeframeOption === "7days") {
      start.setDate(end.getDate() - 6);
    } else if (timeframeOption === "30days") {
      start.setDate(end.getDate() - 29);
    }

    const formatLocal = (d: Date) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };

    const fromStr = formatLocal(start);
    const toStr = formatLocal(end);
    return { from: fromStr, to: toStr };
  }, [timeframeOption]);

  const fetchData = useCallback(
    async (isSilent = false) => {
      try {
        if (!isSilent) setLoading(true);
        else setRefreshing(true);

        const { from, to } = getDateRange();
        const empQuery = selectedEmployeeId ? `&employeeId=${selectedEmployeeId}` : "";
        const statQuery = statusFilter !== "all" ? `&status=${statusFilter}` : "";

        const [summaryRes, logsRes] = await Promise.all([
          apiFetch(`/attendance/summary?from=${from}&to=${to}${empQuery}`),
          apiFetch(
            `/attendance/logs?from=${from}&to=${to}&page=${page}&limit=20${empQuery}${statQuery}`,
          ),
        ]);

        if (summaryRes.ok) {
          const body = await summaryRes.json();
          if (body.data) setSummary(body.data);
        }

        if (logsRes.ok) {
          const body = await logsRes.json();
          if (body.data) {
            setLogs(body.data.sessions || []);
            setTotalLogs(body.data.pagination?.total || 0);
            setTotalPages(body.data.pagination?.totalPages || 1);
          }
        }
      } catch (err) {
        console.error("Failed to load attendance data:", err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [getDateRange, selectedEmployeeId, statusFilter, page],
  );

  const { socket } = useSocket();

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Real-time synchronization on socket presence / attendance updates
  useEffect(() => {
    if (!socket) return;

    const handleRealtimeUpdate = () => {
      fetchData(true);
    };

    socket.on("attendance_updated", handleRealtimeUpdate);
    socket.on("user_online", handleRealtimeUpdate);
    socket.on("user_offline", handleRealtimeUpdate);

    return () => {
      socket.off("attendance_updated", handleRealtimeUpdate);
      socket.off("user_online", handleRealtimeUpdate);
      socket.off("user_offline", handleRealtimeUpdate);
    };
  }, [socket, fetchData]);

  // Periodic background refresh every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      fetchData(true);
    }, 30000);
    return () => clearInterval(timer);
  }, [fetchData]);

  const handleExportCsv = async () => {
    try {
      setExporting(true);
      const { from, to } = getDateRange();
      const empQuery = selectedEmployeeId ? `&employeeId=${selectedEmployeeId}` : "";
      const res = await apiFetch(`/attendance/export?from=${from}&to=${to}${empQuery}`);

      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `attendance_export_${from}_to_${to}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error("CSV Export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds || seconds <= 0) return "0m";
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) {
      return `${hrs}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatTimestamp = (dateStr?: string | null) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredEmployees = (summary?.employees || []).filter(
    (emp) =>
      (emp.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (emp.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (emp.department || "").toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col h-full w-full gap-4 p-2 sm:p-4 overflow-hidden"
    >
      {/* ================= HEADER BAR ================= */}
      <div className="bg-white rounded-3xl p-5 shadow-xs border border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-[#073933] font-michroma tracking-tight">
              Attendance Dashboard
            </h1>
            <span className="text-[11px] bg-emerald-50 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200/60 inline-flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              Live Tracking
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time supervisor attendance monitoring, session history, and active work hours.
          </p>
        </div>

        {/* Filter Controls & Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Timeframe selector */}
          <div className="bg-[#F4F9FD] p-1 rounded-2xl flex items-center border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setTimeframeOption("today");
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                timeframeOption === "today"
                  ? "bg-[#073933] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                setTimeframeOption("7days");
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                timeframeOption === "7days"
                  ? "bg-[#073933] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              7 Days
            </button>
            <button
              type="button"
              onClick={() => {
                setTimeframeOption("30days");
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                timeframeOption === "30days"
                  ? "bg-[#073933] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              30 Days
            </button>
          </div>

          {/* Refresh button */}
          <button
            type="button"
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="p-2 bg-slate-50 border border-slate-200 text-slate-600 hover:text-[#073933] rounded-xl transition"
            title="Refresh Attendance"
          >
            <RefreshCw
              className={`w-4 h-4 ${refreshing ? "animate-spin text-[#073933]" : ""}`}
            />
          </button>

          {/* Export CSV button */}
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#073933] hover:bg-slate-100 rounded-xl text-xs font-semibold transition disabled:opacity-50"
            title="Export Attendance to CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {exporting ? "Exporting..." : "Export CSV"}
            </span>
          </button>
        </div>
      </div>

      {/* ================= SUMMARY KPI CARDS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Active Now */}
        <div className="rounded-2xl bg-white border border-emerald-200/80 shadow-xs p-4 flex flex-col gap-1.5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Now
            </span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600" />
              </span>
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-700">
            {summary?.activeSessions ?? 0}
          </p>
          <p className="text-[11px] text-slate-500 font-medium">
            Team members currently online
          </p>
        </div>

        {/* Total Active Hours */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs p-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Work Hours
            </span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#073933]">
            {summary?.totalHoursFormatted ?? "0.0"}h
          </p>
          <p className="text-[11px] text-slate-500 font-medium">
            De-duplicated active duration
          </p>
        </div>

        {/* Total Sessions */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs p-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Sessions
            </span>
            <div className="p-1.5 rounded-lg bg-purple-50 text-purple-700">
              <Monitor className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#073933]">
            {summary?.totalSessions ?? 0}
          </p>
          <p className="text-[11px] text-slate-500 font-medium">
            {summary?.completedSessions ?? 0} closed &bull;{" "}
            {summary?.activeSessions ?? 0} running
          </p>
        </div>

        {/* Headcount Active */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs p-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Team Size
            </span>
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#073933]">
            {summary?.headcount ?? 0}
          </p>
          <p className="text-[11px] text-slate-500 font-medium">
            Employees logged in this period
          </p>
        </div>
      </div>

      {/* ================= SECONDARY CONTROLS (TABS & FILTERS) ================= */}
      <div className="flex items-center justify-between gap-3 flex-wrap bg-white p-3 rounded-2xl border border-slate-100 shadow-xs">
        {/* View Switcher Pills */}
        <div className="flex items-center gap-1.5 bg-[#F4F9FD] p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setViewTab("presence")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              viewTab === "presence"
                ? "bg-[#073933] text-white shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Live Presence ({(summary?.employees || []).length})
          </button>
          <button
            type="button"
            onClick={() => setViewTab("logs")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              viewTab === "logs"
                ? "bg-[#073933] text-white shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Session Logs ({totalLogs})
          </button>
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-2 flex-wrap flex-1 justify-end">
          {/* Employee dropdown */}
          <select
            value={selectedEmployeeId}
            onChange={(e) => {
              setSelectedEmployeeId(e.target.value ? Number(e.target.value) : "");
              setPage(1);
            }}
            className="bg-slate-50 border border-slate-200 text-xs rounded-xl px-3 py-2 outline-none text-[#073933] font-semibold"
          >
            <option value="">All Team Members</option>
            {(summary?.employees || []).map((emp) => (
              <option key={emp.userId} value={emp.userId}>
                {emp.name} ({emp.department})
              </option>
            ))}
          </select>

          {/* Status filter (for logs tab) */}
          {viewTab === "logs" && (
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as any);
                setPage(1);
              }}
              className="bg-slate-50 border border-slate-200 text-xs rounded-xl px-3 py-2 outline-none text-[#073933] font-semibold"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Now</option>
              <option value="completed">Completed</option>
            </select>
          )}

          {/* Search bar */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 max-w-[200px] w-full">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee..."
              className="bg-transparent text-xs outline-none text-[#073933] placeholder-slate-400 w-full"
            />
          </div>
        </div>
      </div>

      {/* ================= MAIN CONTENT AREA ================= */}
      <div className="flex-1 bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-xs overflow-auto min-h-0">
        {loading ? (
          <SkeletonLoading />
        ) : viewTab === "presence" ? (
          /* ================= VIEW 1: LIVE TEAM PRESENCE CARDS ================= */
          filteredEmployees.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#eef7ff] flex items-center justify-center text-[#073933] mb-3">
                <UserCheck className="w-7 h-7" />
              </div>
              <p className="font-bold text-[#073933] text-sm">
                No attendance activity found
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                No active employee sessions were recorded for this timeframe.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {filteredEmployees.map((emp) => (
                <div
                  key={emp.userId}
                  className={`rounded-2xl p-4 border transition-all duration-200 flex flex-col justify-between ${
                    emp.activeNow
                      ? "bg-white border-emerald-200/90 shadow-xs ring-1 ring-emerald-500/10"
                      : "bg-slate-50/70 border-slate-200/70 opacity-90"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {emp.avatarUrl ? (
                        <img
                          src={emp.avatarUrl}
                          alt={emp.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-100"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#073933] text-white flex items-center justify-center font-bold text-xs uppercase shrink-0">
                          {(emp.name || "U").slice(0, 2)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {emp.name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {emp.jobTitle} &bull; {emp.department}
                        </p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    {emp.activeNow ? (
                      <span className="shrink-0 text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 border border-emerald-200">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-600" />
                        </span>
                        Active
                      </span>
                    ) : (
                      <span className="shrink-0 text-[10px] bg-slate-200 text-slate-600 font-semibold px-2 py-0.5 rounded-full">
                        Offline
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                    <div>
                      <p className="text-slate-400 font-medium">Logged Hours</p>
                      <p className="text-xs font-extrabold text-[#073933]">
                        {emp.totalHoursFormatted} hrs
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium">Total Sessions</p>
                      <p className="text-xs font-bold text-slate-700">
                        {emp.sessionCount} {emp.sessionCount === 1 ? "session" : "sessions"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Last Seen:</span>
                    <span className="font-semibold text-slate-600">
                      {emp.activeNow ? "Currently Online" : formatTimestamp(emp.lastSeen)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          /* ================= VIEW 2: DETAILED SESSION LOGS TABLE ================= */
          logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#eef7ff] flex items-center justify-center text-[#073933] mb-3">
                <Clock className="w-7 h-7" />
              </div>
              <p className="font-bold text-[#073933] text-sm">
                No session logs found
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                No login sessions matched the selected filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 px-3">Employee</th>
                    <th className="pb-3 px-3">Login Time</th>
                    <th className="pb-3 px-3">Logout Time</th>
                    <th className="pb-3 px-3">Duration</th>
                    <th className="pb-3 px-3">IP Address</th>
                    <th className="pb-3 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {logs.map((session) => (
                    <tr
                      key={session.id}
                      className="hover:bg-[#F4F9FD]/60 transition"
                    >
                      {/* Employee Info */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          {session.user?.avatar_url ? (
                            <img
                              src={session.user.avatar_url}
                              alt={session.employeeName || "User"}
                              className="w-7 h-7 rounded-full object-cover border border-slate-100"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-[#073933] text-white flex items-center justify-center font-bold text-[10px] uppercase">
                              {(session.employeeName || "U").substring(0, 2)}
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-[#073933]">
                              {session.employeeName || `Employee #${session.userId}`}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {session.user?.department || session.employeeEmail || "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Login Time */}
                      <td className="py-3 px-3 text-slate-700 font-medium">
                        {formatTimestamp(session.loginTime)}
                      </td>

                      {/* Logout Time */}
                      <td className="py-3 px-3 text-slate-600">
                        {session.logoutTime ? (
                          formatTimestamp(session.logoutTime)
                        ) : (
                          <span className="text-emerald-600 font-bold flex items-center gap-1">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            In Progress
                          </span>
                        )}
                      </td>

                      {/* Duration */}
                      <td className="py-3 px-3 font-mono font-bold text-[#073933]">
                        {formatDuration(session.durationSeconds)}
                      </td>

                      {/* IP */}
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                        {session.ipAddress || "—"}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 text-right">
                        {session.status === "active" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            Completed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination footer */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500">
                  <span>
                    Showing {logs.length} of {totalLogs} sessions
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="font-bold text-[#073933]">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        )}
      </div>
    </motion.div>
  );
}
