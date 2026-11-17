"use client";

import { 
  UserPlus, Search, ChevronDown, Globe, Edit, MoreHorizontal, 
  Send, Shield, FileEdit, PenTool, Check, X, Loader2
} from "lucide-react";
import { useState, useEffect } from "react";

// Define the shape of our frontend member data
type Member = {
  id: string | number;
  name: string;
  email: string;
  initials: string;
  role: string;
  status: string;
  lastActive: string;
};

export default function TeamRolesPage() {
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  
  // State for backend data
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        setLoading(true);
        // Fetching from the backend route we found in admin.routes.js
        const res = await fetch("http://localhost:5000/api/cms/admins", {
          credentials: "include", // Send auth cookies
        });

        if (!res.ok) {
          throw new Error("Failed to fetch CMS admins. Are you logged in as Main Admin?");
        }

        const json = await res.json();
        
        // Handle potential response structures (direct array or nested in data)
        const data = Array.isArray(json) ? json : json.data || [];

        // Map backend data to the format this table expects
        const mappedAdmins = data.map((admin: any) => {
          const name = admin.name || admin.user?.name || "Unknown User";
          const email = admin.email || admin.user?.email || "No email";
          
          // Generate initials from name
          const initials = name
            .split(" ")
            .map((n: string) => n[0])
            .join("")
            .substring(0, 2)
            .toUpperCase();

          return {
            id: admin.id || admin._id,
            name: name,
            email: email,
            initials: initials || "AD",
            role: admin.role || "CMS Admin",
            status: "Active", // Assuming fetched admins are active
            lastActive: admin.updatedAt ? new Date(admin.updatedAt).toLocaleDateString() : "Recently",
          };
        });

        setMembers(mappedAdmins);
      } catch (err: any) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAdmins();
  }, []);

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Team & Roles</h1>
          <p>The right people, with the right access, across every website.</p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-mint" onClick={() => setIsInviteModalOpen(true)}>
            <UserPlus size={16} /> Invite member
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="team-toolbar">
        <div className="team-search">
          <Search size={16} />
          <input type="text" placeholder="Search team members..." />
        </div>
        <div className="team-select">
          All roles <ChevronDown size={14} />
        </div>
        <div className="team-select">
          <Globe size={14} /> All websites <ChevronDown size={14} />
        </div>
        <div className="team-select">
          All statuses <ChevronDown size={14} />
        </div>
        <div className="team-summary">
          {loading ? "Loading..." : `${members.length} active · 0 invitations pending`}
        </div>
      </div>

      {/* Main Table */}
      <div className="panel" style={{ padding: 0, minHeight: '400px' }}>
        
        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center h-[300px] text-[#073933]">
            <Loader2 className="w-8 h-8 animate-spin mb-4" />
            <p>Loading team members...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center h-[300px] text-red-500">
            <p className="font-semibold mb-2">Error loading data</p>
            <p className="text-sm">{error}</p>
            <p className="text-xs mt-2 text-gray-400">Check your browser console or backend terminal.</p>
          </div>
        )}

        {/* Data Table */}
        {!loading && !error && (
          <table className="team-table">
            <thead>
              <tr>
                <th>MEMBER</th>
                <th>ROLE</th>
                <th>STATUS</th>
                <th>LAST ACTIVE</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-500">
                    No CMS admins found. Click "Invite member" to add one.
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="member-cell">
                        <div className="member-avatar">{member.initials}</div>
                        <div className="member-info">
                          <h4>{member.name}</h4>
                          <p>{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="role-text">{member.role}</span>
                    </td>
                    <td>
                      <span className={`status-badge ${member.status.toLowerCase()}`}>
                        {member.status}
                      </span>
                    </td>
                    <td>
                      <span className="active-time">{member.lastActive}</span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <Edit size={16} />
                        <MoreHorizontal size={16} />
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
          <a href="#">Manage pending invitations ↗</a>
        </div>
      </div>

      {/* Role Cards Grid */}
      <div className="roles-grid">
        {/* Administrator */}
        <div className="role-card">
          <div className="role-card-header">
            <div className="role-card-title">
              <Shield size={20} /> Administrator
            </div>
            <span className="role-card-count">{members.length} members</span>
          </div>
          <p className="role-card-desc">
            Manage the workspace, all websites, integrations and team access.
          </p>
          <div className="role-features">
            <div className="role-feature-item">
              <Check size={14} /> Full editorial & publishing access
            </div>
            <div className="role-feature-item">
              <Check size={14} /> Manage roles and security settings
            </div>
          </div>
        </div>

        {/* Editor */}
        <div className="role-card">
          <div className="role-card-header">
            <div className="role-card-title">
              <FileEdit size={20} /> Editor
            </div>
            <span className="role-card-count">0 members</span>
          </div>
          <p className="role-card-desc">
            Coordinate the editorial workflow within assigned websites.
          </p>
          <div className="role-features">
            <div className="role-feature-item">
              <Check size={14} /> Review, approve, schedule & publish
            </div>
            <div className="role-feature-item">
              <Check size={14} /> Manage media and website taxonomy
            </div>
          </div>
        </div>

        {/* Author */}
        <div className="role-card">
          <div className="role-card-header">
            <div className="role-card-title">
              <PenTool size={20} /> Author
            </div>
            <span className="role-card-count">0 members</span>
          </div>
          <p className="role-card-desc">
            Create and refine articles for their assigned websites.
          </p>
          <div className="role-features">
            <div className="role-feature-item">
              <Check size={14} /> Create & edit their own drafts
            </div>
            <div className="role-feature-item">
              <Check size={14} /> Submit for review · Cannot publish
            </div>
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="footer-note">
        Website access limits which destinations a member can manage. Only administrators can grant workspace-wide access.
      </div>

      {/* --- INVITE MEMBER POPUP MODAL --- */}
      {isInviteModalOpen && (
        <div 
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(2px)', padding: '1rem'
          }}
          onClick={() => setIsInviteModalOpen(false)}
        >
          <div 
            style={{
              backgroundColor: '#ffffff', borderRadius: '12px', width: '100%', maxWidth: '500px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#1a1a1a', margin: 0 }}>
                Add member
              </h2>
              <button onClick={() => setIsInviteModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                <X size={20} color="#666" />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#4a4a4a', marginBottom: '8px' }}>
                  User ID
                </label>
                <input type="text" placeholder="Enter User ID" style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '14px', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#4a4a4a', marginBottom: '8px' }}>
                  User Name
                </label>
                <input type="text" placeholder="Enter User Name" style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '14px', outline: 'none' }} />
              </div>
            </div>

            <button 
              onClick={() => setIsInviteModalOpen(false)}
              style={{ width: '100%', backgroundColor: '#6ce3c8', color: '#0f4d40', fontWeight: '600', fontSize: '16px', padding: '12px', borderRadius: '8px', border: 'none', cursor: 'pointer', marginTop: '8px' }}
            >
              Access Admin
            </button>
          </div>
        </div>
      )}
    </>
  );
}