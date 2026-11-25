
"use client";

import { Bell, ChevronDown, LayoutDashboard } from "lucide-react";
import { useEffect, useState } from "react";

type HeaderUser = {
  name?: string;
  email?: string;
  role?: string;
};

export default function Header() {
  const [user, setUser] = useState<HeaderUser | null>(null);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) return;

        const result = await response.json();

        const currentUser =
          result?.user ||
          result?.data?.user ||
          result?.data ||
          null;

        if (active && currentUser) {
          setUser({
            name: currentUser.name,
            email: currentUser.email,
            role: currentUser.role,
          });
        }
      } catch (error) {
        console.error("Unable to load header user:", error);
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  const displayName = user?.name || "Loading...";
  const displayRole = user?.role
    ? user.role
        .replace(/[_-]/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    : " ";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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

        <div className="header-user">
          <div className="avatar">
            {initials || "U"}
          </div>

          <div>
            <strong>{displayName}</strong>
            <small>{displayRole}</small>
          </div>

          <ChevronDown className="user-chevron" size={16} />
        </div>
      </div>
    </header>
  );
}
