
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
  Trash2,
  RefreshCw,
} from "lucide-react";

import { useCallback, useEffect, useMemo, useState } from "react";

type Member = {
  id: string | number;
  userId: number;
  name: string;
  email: string;
  initials: string;
  role: string;
  status: string;
  lastActive: string;
};

type ApiAdmin = {
  id?: string | number;
  userId?: number | string;
  user?: {
    id?: number | string;
    name?: string;
    email?: string;
    role?: string;
  };
  name?: string;
  email?: string;
  role?: string;
  isActive?: boolean;
  updatedAt?: string;
  createdAt?: string;
};

type ApiResponse = {
  success?: boolean;
  message?: string;
  data?: ApiAdmin[] | {
    admins?: ApiAdmin[];
    members?: ApiAdmin[];
  };
};

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .substring(0, 2)
      .toUpperCase() || "AD"
  );
}

function formatDate(date?: string) {
  if (!date) return "Recently";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently";
  }

  return parsedDate.toLocaleDateString();
}

function mapAdmin(admin: ApiAdmin): Member {
  const name = admin.user?.name || admin.name || "Unknown User";
  const email = admin.user?.email || admin.email || "No email";
  const userId = Number(admin.userId ?? admin.user?.id);

  return {
    id: admin.id ?? userId,
    userId,
    name,
    email,
    initials: getInitials(name),
    role: admin.user?.role || admin.role || "CMS Admin",
    status: admin.isActive === false ? "Inactive" : "Active",
    lastActive: formatDate(admin.updatedAt || admin.createdAt),
  };
}

export default function TeamRolesPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All roles");

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [userId, setUserId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [revokingUserId, setRevokingUserId] = useState<number | null>(null);

  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const fetchAdmins = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/cms/admins", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const json: ApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          json.message || "Failed to fetch CMS administrators."
        );
      }

      let adminList: ApiAdmin[] = [];

      if (Array.isArray(json.data)) {
        adminList = json.data;
      } else if (json.data && typeof json.data === "object") {
        adminList =
          json.data.admins ||
          json.data.members ||
          [];
      }

      setMembers(adminList.map(mapAdmin));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load team members."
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
      const matchesSearch =
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(member.userId).includes(searchTerm);

      const matchesRole =
        roleFilter === "All roles" ||
        member.role.toLowerCase() === roleFilter.toLowerCase();

      return matchesSearch && matchesRole;
    });
  }, [members, searchTerm, roleFilter]);

  const handleInviteMember = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const numericUserId = Number(userId);

    if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
      setError("Please enter a valid positive numeric User ID.");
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

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to assign CMS admin access.");
      }

      setIsInviteModalOpen(false);
      setUserId("");
      setSuccess(json.message || "CMS admin access granted successfully.");

      await fetchAdmins();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to grant CMS admin access."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevokeAccess = async (member: Member) => {
    if (!Number.isInteger(member.userId) || member.userId <= 0) {
      setError("A valid User ID is not available for this member.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to revoke CMS access for ${member.name}?`
    );

    if (!confirmed) return;

    try {
      setRevokingUserId(member.userId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `/api/cms/admins/${member.userId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to revoke CMS access.");
      }

      setSuccess(json.message || "CMS access revoked successfully.");
      setSelectedMember(null);

      await fetchAdmins();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to revoke CMS access."
      );
    } finally {
      setRevokingUserId(null);
    }
  };

  const activeMembers = members.filter(
    (member) => member.status === "Active"
  );

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Team & Roles</h1>
          <p>
            The right people, with the right access, across every website.
          </p>
        </div>

        <div className="welcome-actions">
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

      {/* Notifications */}
      {error && (
        <div
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            borderRadius: "8px",
            background: "#fff0f0",
            color: "#b42318",
            display: "flex",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            borderRadius: "8px",
            background: "#eaf8f1",
            color: "#16794c",
            display: "flex",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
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
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="team-select">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{
              border: "none",
              outline: "none",
              background: "transparent",
              cursor: "pointer",
            }}
          >
            <option>All roles</option>
            <option>admin</option>
            <option>super_admin</option>
            <option>supervisor</option>
            <option>editor</option>
          </select>
          <ChevronDown size={14} />
        </div>

        <div className="team-select">
          <Globe size={14} />
          All websites
        </div>

        <div className="team-select">
          All statuses
        </div>

        <div className="team-summary">
          {loading
            ? "Loading..."
            : `${activeMembers.length} active · ${members.length - activeMembers.length} inactive`}
        </div>

        <button
          onClick={fetchAdmins}
          disabled={loading}
          title="Refresh members"
          style={{
            border: "none",
            background: "transparent",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
          }}
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {/* Main Table */}
      <div
        className="panel"
        style={{ padding: 0, minHeight: "400px" }}
      >
        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center h-[300px] text-[#073933]">
            <Loader2 className="w-8 h-8 animate-spin mb-4" />
            <p>Loading team members...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && members.length === 0 && (
          <div className="flex flex-col items-center justify-center h-[300px] text-red-500">
            <p className="font-semibold mb-2">Error loading data</p>
            <p className="text-sm">{error}</p>
            <button
              className="btn btn-mint"
              style={{ marginTop: "16px" }}
              onClick={fetchAdmins}
            >
              Try again
            </button>
          </div>
        )}

        {/* Data Table */}
        {!loading && (!error || members.length > 0) && (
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
                      ? 'No CMS admins found. Click "Invite member" to add one.'
                      : "No members match your search."}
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
                      <div className="flex gap-2">
                        <button
                          title="View member"
                          onClick={() => setSelectedMember(member)}
                          style={{
                            border: "none",
                            background: "transparent",
                            cursor: "pointer",
                          }}
                        >
                          <MoreHorizontal size={18} />
                        </button>

                        <button
                          title="Revoke CMS access"
                          disabled={
                            revokingUserId === member.userId
                          }
                          onClick={() => handleRevokeAccess(member)}
                          style={{
                            border: "none",
                            background: "transparent",
                            color: "#c0392b",
                            cursor: "pointer",
                          }}
                        >
                          {revokingUserId === member.userId ? (
                            <Loader2
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {/* Table Footer */}
        <div className="team-table-footer">
          <span>CMS Admins managed by Main Admin.</span>
          <span>{filteredMembers.length} members displayed</span>
        </div>
      </div>

      {/* Role Cards Grid */}
      <div className="roles-grid">
        <div className="role-card">
          <div className="role-card-header">
            <div className="role-card-title">
              <Shield size={20} />
              Administrator
            </div>
            <span className="role-card-count">
              {members.length} members
            </span>
          </div>

          <p className="role-card-desc">
            Manage the workspace, all websites, integrations and team access.
          </p>

          <div className="role-features">
            <div className="role-feature-item">
              <Check size={14} />
              Full editorial & publishing access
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
            <span className="role-card-count">0 members</span>
          </div>

          <p className="role-card-desc">
            Coordinate the editorial workflow within assigned websites.
          </p>

          <div className="role-features">
            <div className="role-feature-item">
              <Check size={14} />
              Review, approve, schedule & publish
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
              Author
            </div>
            <span className="role-card-count">0 members</span>
          </div>

          <p className="role-card-desc">
            Create and refine articles for their assigned websites.
          </p>

          <div className="role-features">
            <div className="role-feature-item">
              <Check size={14} />
              Create & edit their own drafts
            </div>
            <div className="role-feature-item">
              <Check size={14} />
              Submit for review · Cannot publish
            </div>
          </div>
        </div>
      </div>

      <div className="footer-note">
        Website access limits which destinations a member can manage.
        Only administrators can grant workspace-wide access.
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
          onClick={() => setIsInviteModalOpen(false)}
        >
          <form
            onSubmit={handleInviteMember}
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
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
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
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px",
                }}
              >
                <X size={20} color="#666" />
              </button>
            </div>

            <div>
              <label
                htmlFor="admin-user-id"
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#4a4a4a",
                  marginBottom: "8px",
                }}
              >
                User ID
              </label>

              <input
                id="admin-user-id"
                type="number"
                min="1"
                step="1"
                required
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Enter existing user ID"
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  fontSize: "14px",
                  outline: "none",
                }}
              />

              <p
                style={{
                  marginTop: "8px",
                  fontSize: "12px",
                  color: "#777",
                }}
              >
                Enter the ID of an existing active user. The backend
                validates the user and CMS access eligibility.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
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
                marginTop: "8px",
                opacity: submitting ? 0.7 : 1,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "8px",
              }}
            >
              {submitting && (
                <Loader2 size={18} className="animate-spin" />
              )}
              {submitting ? "Adding member..." : "Grant CMS access"}
            </button>
          </form>
        </div>
      )}

      {/* Member Details Modal */}
      {selectedMember && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9998,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0, 0, 0, 0.4)",
            padding: "1rem",
          }}
          onClick={() => setSelectedMember(null)}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: "12px",
              padding: "24px",
              width: "100%",
              maxWidth: "420px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
                <h2 style={{ fontSize: "20px", fontWeight: 600 }}>
                  Member details
                </h2>
                <button
                  onClick={() => setSelectedMember(null)}
                  style={{ border: "none", background: "transparent" }}
                >
                  <X size={20} />
                </button>
            </div>

            <div className="member-cell">
              <div className="member-avatar">
                {selectedMember.initials}
              </div>
              <div className="member-info">
                <h4>{selectedMember.name}</h4>
                <p>{selectedMember.email}</p>
              </div>
            </div>

            <p style={{ marginTop: "16px" }}>
              <strong>User ID:</strong> {selectedMember.userId}
            </p>
            <p style={{ marginTop: "8px" }}>
              <strong>Role:</strong> {selectedMember.role}
            </p>
            <p style={{ marginTop: "8px" }}>
              <strong>Status:</strong> {selectedMember.status}
            </p>
            <p style={{ marginTop: "8px" }}>
              <strong>Last updated:</strong> {selectedMember.lastActive}
            </p>

            <button
              className="btn btn-mint"
              style={{ marginTop: "20px", width: "100%" }}
              onClick={() => setSelectedMember(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
