"use client";

import { RotateCcw, Search } from "lucide-react";
import ProfileNotifications from "./ProfileNotifications";

interface HeaderProps {
  userName?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  activeSection: string;
  action?: React.ReactNode;
}

export default function Header({
  userName = "Evan",
  onRefresh,
  isRefreshing = false,
  activeSection,
  action,
}: HeaderProps) {
  const displayTitle =
    activeSection === "tasks" || activeSection === "sticky-notes"
      ? "Sticky Notes"
      : activeSection.replace("-", " ");

  return (
    <div className="flex flex-row items-center justify-between px-3 py-2 shrink-0">
      <div className="flex-1 min-w-0 pr-4">
        <div className="flex items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="absolute start-2.5 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full ps-8 pe-3 py-1.5 text-xs bg-white border border-gray-200 rounded-xl shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#073933]/20 focus:border-[#073933] transition"
            />
          </div>

          {action}

          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
              title="Refresh dashboard"
            >
              <RotateCcw
                className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          )}
        </div>

        <div className="mt-1.5">
          <p className="text-xs text-gray-500 font-medium">
            Welcome back{userName ? `, ${userName}` : ""}!
          </p>
          <h1 className="text-lg sm:text-xl font-extrabold text-[#074139] capitalize tracking-tight">
            {displayTitle}
          </h1>
        </div>
      </div>

      <div className="shrink-0">
        <ProfileNotifications />
      </div>
    </div>
  );
}
