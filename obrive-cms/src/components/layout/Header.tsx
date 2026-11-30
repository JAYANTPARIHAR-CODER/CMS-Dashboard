"use client";

import {
  ArrowUpRight,
  Bell,
  ChevronDown,
  LayoutDashboard,
  UserRound,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

type HeaderUser = {
  name?: string;
  email?: string;
  role?: string;
};

export default function Header() {
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            window.location.replace("/login");
            return;
          }
          throw new Error("Profile details are temporarily unavailable.");
        }

        const result = await response.json();
        if (!result?.authorized || !result?.user) {
          window.location.replace("/login");
          return;
        }

        if (active) {
          setUser({
            name: result.user.name,
            email: result.user.email,
            role: result.user.role || result.role,
          });
        }
      } catch (error) {
        console.error("Unable to load header user:", error);
        if (active) {
          setLoadError("Account details are unavailable. Try refreshing the page.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsMenuOpen(false);
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const displayName = isLoading
    ? "Loading..."
    : user?.name || (loadError ? "Account unavailable" : "Account");
  const displayRole = user?.role
    ? user.role
        .replace(/[_-]/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    : loadError
      ? "Details unavailable"
      : " ";

  const initials = user?.name
    ?.split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  function goToMainDashboard() {
    const mainAppUrl =
      process.env.NEXT_PUBLIC_MAIN_APP_URL || "http://localhost:3000";
    window.location.href = `${mainAppUrl.replace(/\/$/, "")}/dashboard/supervisor`;
  }

  return (
    <header className="top-header">
      <div className="header-breadcrumb">
        <LayoutDashboard className="workspace-icon" size={20} />

        <div>
          <strong>Obrive Central CMS</strong>
        </div>
      </div>

      <div className="header-right">
        <button
          type="button"
          className="notification-button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <i />
        </button>

        <div className="header-user-wrapper" ref={profileRef}>
          <button
            type="button"
            className="header-user"
            aria-label="Open account menu"
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span className="avatar">{initials || (isLoading ? "…" : "U")}</span>

            <span className="header-user-details">
              <strong>{displayName}</strong>
              <small>{displayRole}</small>
            </span>

            <ChevronDown className="user-chevron" size={16} />
          </button>

          {isMenuOpen && (
            <div className="profile-menu" role="menu" aria-label="Account menu">
              {loadError ? (
                <div className="profile-menu-message" role="status">
                  {loadError}
                </div>
              ) : (
                <div className="profile-menu-account" role="menuitem" aria-disabled="true">
                  <UserRound size={18} aria-hidden="true" />
                  <span>
                    <strong>Account</strong>
                    <small>
                      {isLoading
                        ? "Loading account details..."
                        : `${user?.name || "User"}${user?.email ? ` · ${user.email}` : ""}`}
                    </small>
                  </span>
                </div>
              )}

              <button
                type="button"
                className="profile-menu-item"
                role="menuitem"
                onClick={() => {
                  setIsMenuOpen(false);
                  goToMainDashboard();
                }}
              >
                <ArrowUpRight size={18} aria-hidden="true" />
                <span>Back to Main Dashboard</span>
              </button>

            </div>
          )}
        </div>
      </div>
    </header>
  );
}
