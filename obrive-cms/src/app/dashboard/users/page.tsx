
"use client";

import {
  UserPlus,
  Search,
  ChevronDown,
  Globe,
  MoreHorizontal,
  Shield,
  FileEdit,
  PenTool,
  Check,
  X,
  Loader2,
  RefreshCw,
  UserMinus,
} from "lucide-react";

import { useCallback, useEffect, useMemo, useState } from "react";

type BackendAdmin = {
  id: string;
  userId: number;
  isActive: boolean;
  assignedBy?: number;
  assignedAt?: string;
  revokedAt?: string | null;
  user?: {
    id?: number;
    userid?: string;
    name?: string;
    email?: string;
    role?: string;
    is_active?: boolean;
  };
};

type Member = {
  id: string;
  userId: number;
  name: string;
  email: string;
  initials: string;
  role: string;
  status: "Active" | "Revoked";
  lastActive: string;
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .substring(0, 2)
    .toUpperCase() || "U";
}

async function readResponse(response: Response) {
  const text = await response.text();

  let data: any = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      `The server returned an invalid response (${response.status}).`
    );
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || `Request failed with status ${response.status}`
    );
  }

  return data;
}

export default function TeamRolesPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [revokingId, setRevokingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [userId, setUserId] = useState("");

  const fetchAdmins = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/cms/admins", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const json = await readResponse(response);
      const admins: BackendAdmin[] = Array.isArray(json.data)
        ? json.data
        : [];

      const mapped: Member[] = admins.map((admin) => {
        const name = admin.user?.name || `User ${admin.userId}`;

        return {
          id: admin.id,
          userId: admin.userId,
          name,
          email: admin.user?.email || "No email available",
          initials: getInitials(name),
          role: admin.user?.role || "CMS Admin",
          status: admin.isActive ? "Active" : "Revoked",
          lastActive: admin.isActive
            ? admin.assignedAt
              ? new Date(admin.assignedAt).toLocaleDateString()
              : "Recently"
            : admin.revokedAt
              ? `Revoked ${new Date(admin.revokedAt).toLocaleDateString()}`
              : "Revoked",
        };
      });

      setMembers(mapped);
    } catch (err) {
      console.error("[Team & Roles] Fetch error:", err);
      setError(
        err instanceof Error ? err.message : "Unable to load CMS admins."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const searchMatch =
        member.name.toLowerCase().includes(search.toLowerCase()) ||
        member.email.toLowerCase().includes(search.toLowerCase()) ||
        String(member.userId).includes(search);

      const roleMatch =
        roleFilter === "all" ||
        member.role.toLowerCase() === roleFilter.toLowerCase();

      const statusMatch =
        statusFilter === "all" ||
        member.status.toLowerCase() === statusFilter.toLowerCase();

      return searchMatch && roleMatch && statusMatch;
    });
  }, [members, search, roleFilter, statusFilter]);

  const activeCount = members.filter(
    (member) => member.status === "Active"
  ).length;

  const revokedCount = members.filter(
    (member) => member.status === "Revoked"
  ).length;

  async function handleInvite() {
    const numericUserId = Number(userId);

    if (!userId.trim() || !Number.isInteger(numericUserId) || numericUserId <= 0) {
      setError("Enter a valid numeric employee User ID.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/cms/admins", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: numericUserId,
        }),
      });

      const result = await readResponse(response);

      setIsInviteModalOpen(false);
      setUserId("");
      setSuccess(result.message || "CMS access granted successfully.");

      await fetchAdmins();
    } catch (err) {
      console.error("[Team & Roles] Invite error:", err);
      setError(
        err instanceof Error ? err.message : "Unable to grant CMS access."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRevoke(member: Member) {
    const confirmed = window.confirm(
      `Are you sure you want to revoke CMS access for ${member.name}?`
    );

    if (!confirmed) return;

    try {
      setRevokingId(member.userId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `/api/cms/admins/${encodeURIComponent(String(member.userId))}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await readResponse(response);

      setSuccess(result.message || "CMS access revoked successfully.");

      await fetchAdmins();
    } catch (err) {
      console.error("[Team & Roles] Revoke error:", err);
      setError(
        err instanceof Error ? err.message : "Unable to revoke CMS access."
      );
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Team &amp; Roles</h1>
          <p>
            The right people, with the right access, across every website.
          </p>
        </div>

        <div className="welcome-actions flex gap-2">
          <button
            className="btn"
            onClick={fetchAdmins}
            disabled={loading}
            title="Refresh members"
          >
            <RefreshCw size={16} />
          </button>

          <button
            className="btn btn-mint"
            onClick={() => {
              setError("");
              setSuccess("");
              setIsInviteModalOpen(true);
            }}
          >
            <UserPlus size={16} />
            Invite member
          </button>
        </div>
      </div>

      {/* Feedback */}
      {error && (
        <div className="my-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex justify-between gap-3">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="my-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 flex justify-between gap-3">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="team-toolbar">
        <div className="team-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search team members..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="team-select">
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className="bg-transparent outline-none"
          >
            <option value="all">All roles</option>
            <option value="admin">Admin</option>
            <option value="super_admin">Super Admin</option>
            <option value="supervisor">Supervisor</option>
            <option value="editor">Editor</option>
            <option value="content_editor">Content Editor</option>
          </select>
          <ChevronDown size={14} />
        </div>

        <div className="team-select">
          <Globe size={14} />
          All websites
          <ChevronDown size={14} />
        </div>

        <div className="team-select">
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="bg-transparent outline-none"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="revoked">Revoked</option>
          </select>
          <ChevronDown size={14} />
        </div>

        <div className="team-summary">
          {loading
            ? "Loading..."
            : `${activeCount} active · ${revokedCount} revoked`}
        </div>
      </div>

      {/* Main Table */}
      <div
        className="panel"
        style={{ padding: 0, minHeight: "400px" }}
      >
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-[#073933]">
            <Loader2 className="w-8 h-8 animate-spin mb-4" />
            <p>Loading team members...</p>
          </div>
        ) : error && members.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-red-500">
            <p className="font-semibold mb-2">Error loading data</p>
            <p className="text-sm">{error}</p>
            <button
              className="btn btn-mint mt-4"
              onClick={fetchAdmins}
            >
              Retry
            </button>
          </div>
        ) : (
          <table className="team-table">
            <thead>
              <tr>
                <th>MEMBER</th>
                <th>ROLE</th>
                <th>STATUS</th>
                <th>LAST ACTIVE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredMembers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-8 text-gray-500"
                  >
                    {members.length === 0
                      ? 'No CMS admin assignments found. Click "Invite member" to add one.'
                      : "No members match your filters."}
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="member-cell">
                        <div className="member-avatar">
                          {member.initials}
                        </div>

                        <div className="member-info">
                          <h4>{member.name}</h4>
                          <p>{member.email}</p>
                          <p className="text-xs text-gray-400">
                            User ID: {member.userId}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="role-text">
                        {member.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${member.status.toLowerCase()}`}
                      >
                        {member.status}
                      </span>
                    </td>

                    <td>
                      <span className="active-time">
                        {member.lastActive}
                      </span>
                    </td>

                    <td>
                      {member.status === "Active" ? (
                        <button
                          onClick={() => handleRevoke(member)}
                          disabled={revokingId === member.userId}
                          className="flex items-center gap-2 text-red-600 hover:text-red-800 disabled:opacity-50"
                          title="Revoke CMS access"
                        >
                          {revokingId === member.userId ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <UserMinus size={16} />
                          )}
                          Revoke
                        </button>
                      ) : (
                        <span className="text-gray-400 text-sm">
                          Access revoked
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        <div className="team-table-footer">
          <span>CMS Admins managed by Main Admin.</span>
          <span>
            {filteredMembers.length} of {members.length} assignments
          </span>
        </div>
      </div>

      {/* Role Cards */}
      <div className="roles-grid">
        <div className="role-card">
          <div className="role-card-header">
            <div className="role-card-title">
              <Shield size={20} />
              Administrator
            </div>
            <span className="role-card-count">
              {members.filter(
                (member) =>
                  member.status === "Active" &&
                  ["admin", "super_admin"].includes(member.role.toLowerCase())
              ).length}{" "}
              members
            </span>
          </div>

          <p className="role-card-desc">
            Manage the workspace, all websites, integrations and team access.
          </p>

          <div className="role-features">
            <div className="role-feature-item">
              <Check size={14} />
              Full editorial &amp; publishing access
            </div>
            <div className="role-feature-item">
              <Check size={14} />
              Manage roles and security settings
            </div>
          </div>
        </div>

        <div className="role-card">
          <div className="role-card-header">
            <div className="role-card-title">
              <FileEdit size={20} />
              Editor
            </div>
            <span className="role-card-count">
              {members.filter(
                (member) =>
                  member.status === "Active" &&
                  ["editor", "content_editor"].includes(member.role.toLowerCase())
              ).length}{" "}
              members
            </span>
          </div>

          <p className="role-card-desc">
            Coordinate the editorial workflow within assigned websites.
          </p>

          <div className="role-features">
            <div className="role-feature-item">
              <Check size={14} />
              Review, approve, schedule &amp; publish
            </div>
            <div className="role-feature-item">
              <Check size={14} />
              Manage media and website taxonomy
            </div>
          </div>
        </div>

        <div className="role-card">
          <div className="role-card-header">
            <div className="role-card-title">
              <PenTool size={20} />
              Supervisor
            </div>
            <span className="role-card-count">
              {members.filter(
                (member) =>
                  member.status === "Active" &&
                  member.role.toLowerCase() === "supervisor"
              ).length}{" "}
              members
            </span>
          </div>

          <p className="role-card-desc">
            Supervise content operations and manage assigned CMS access.
          </p>

          <div className="role-features">
            <div className="role-feature-item">
              <Check size={14} />
              Access permitted CMS areas
            </div>
            <div className="role-feature-item">
              <Check size={14} />
              Coordinate content workflows
            </div>
          </div>
        </div>
      </div>

      <div className="footer-note">
        Website access limits which destinations a member can manage. Only
        administrators can grant workspace-wide access.
      </div>

      {/* Invite Member Modal */}
      {isInviteModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0, 0, 0, 0.4)",
            backdropFilter: "blur(2px)",
            padding: "1rem",
          }}
          onClick={() => !submitting && setIsInviteModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              width: "100%",
              maxWidth: "500px",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h2
                style={{
                  fontSize: "20px",
                  fontWeight: "600",
                  color: "#1a1a1a",
                  margin: 0,
                }}
              >
                Add CMS member
              </h2>

              <button
                onClick={() => setIsInviteModalOpen(false)}
                disabled={submitting}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                <X size={20} color="#666" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Employee User ID
              </label>

              <input
                type="number"
                min="1"
                step="1"
                placeholder="Enter numeric User ID"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                disabled={submitting}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleInvite();
                }}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  fontSize: "14px",
                  outline: "none",
                }}
              />

              <p className="text-xs text-gray-500 mt-2">
                Enter the numeric database ID of an existing active employee.
                The employee name and email will be loaded from the backend.
              </p>
            </div>

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            <button
              onClick={handleInvite}
              disabled={submitting || !userId.trim()}
              style={{
                width: "100%",
                backgroundColor: "#6ce3c8",
                color: "#0f4d40",
                fontWeight: "600",
                fontSize: "16px",
                padding: "12px",
                borderRadius: "8px",
                border: "none",
                cursor: submitting ? "not-allowed" : "pointer",
                opacity: submitting ? 0.7 : 1,
                marginTop: "8px",
              }}
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 size={18} className="animate-spin" />
                  Granting access...
                </span>
              ) : (
                "Grant CMS Access"
              )}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
