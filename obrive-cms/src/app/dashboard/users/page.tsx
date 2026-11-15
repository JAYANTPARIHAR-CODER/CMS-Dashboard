"use client";

import { 
  UserPlus, Search, ChevronDown, Globe, Edit, MoreHorizontal, 
  Send, Shield, FileEdit, PenTool, Check, X
} from "lucide-react";
import { useState } from "react";

export default function TeamRolesPage() {
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const members = [
    {
      id: 1,
      name: "Alex Morgan (you)",
      email: "alex.morgan@obrive.example",
      initials: "AM",
      role: "Super Admin",
      access: "All 5 websites",
      accessSub: "Workspace-wide access",
      status: "Active",
      lastActive: "Now",
    },
    {
      id: 2,
      name: "Maya Chen",
      email: "maya.chen@obrive.example",
      initials: "MC",
      role: "Admin",
      access: "Obrive.com · Obrive.in",
      accessSub: "OBPARK.in · JEF Techno",
      status: "Active",
      lastActive: "Today, 09:40",
    },
    {
      id: 3,
      name: "Ravi Patel",
      email: "ravi.patel@obrive.example",
      initials: "RP",
      role: "Supervisor",
      access: "JEF Techno · JEF UAE",
      accessSub: "Assigned websites only",
      status: "Active",
      lastActive: "Today, 08:50",
    },
    {
      id: 4,
      name: "Leena Shah",
      email: "leena.shah@obrive.example",
      initials: "LS",
      role: "Admin",
      access: "Obrive.com · Obrive.in",
      accessSub: "Assigned websites only",
      status: "Active",
      lastActive: "Yesterday",
    },
    {
      id: 5,
      name: "Sam Taylor",
      email: "sam.taylor@obrive.example",
      initials: "ST",
      role: "Editor",
      access: "All 5 websites",
      accessSub: "Media & editorial operations",
      status: "Active",
      lastActive: "Today, 09:15",
    },
    {
      id: 6,
      name: "Jordan Lee",
      email: "jordan.lee@obrive.example",
      initials: "JL",
      role: "Author",
      access: "OBPARK.in",
      accessSub: "Invitation expires Nov 09",
      status: "Invited",
      lastActive: "Not yet joined",
    },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Team & Roles</h1>
          <p>The right people, with the right access, across every website.</p>
        </div>
        <div className="welcome-actions">
          {/* Button to open the modal */}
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
          5 active · 1 invitation pending
        </div>
      </div>

      {/* Main Table */}
      <div className="panel" style={{ padding: 0 }}>
        <table className="team-table">
          <thead>
            <tr>
              <th>MEMBER</th>
              <th>ROLE</th>
              {/* WEBSITE ACCESS HEADER REMOVED */}
              <th>STATUS</th>
              <th>LAST ACTIVE</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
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
                {/* WEBSITE ACCESS TABLE CELL REMOVED */}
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
                    {member.status === "Invited" ? (
                      <Send size={16} />
                    ) : (
                      <Edit size={16} />
                    )}
                    <MoreHorizontal size={16} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Table Footer */}
        <div className="team-table-footer">
          <span>Demo identities · All contact addresses use the reserved .example domain.</span>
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
            <span className="role-card-count">1 member</span>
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
            <span className="role-card-count">2 members</span>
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
            <span className="role-card-count">2 active · 1 invited</span>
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
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(2px)',
            padding: '1rem'
          }}
          onClick={() => setIsInviteModalOpen(false)} // Closes when clicking the dark background
        >
          {/* Modal Card */}
          <div 
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '500px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}
            onClick={(e) => e.stopPropagation()} // Prevents closing when clicking inside the box
          >
            
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#1a1a1a', margin: 0 }}>
                Add member
              </h2>
              <button 
                onClick={() => setIsInviteModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} color="#666" />
              </button>
            </div>

            {/* Inputs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#4a4a4a', marginBottom: '8px' }}>
                  User ID
                </label>
                <input 
                  type="text" 
                  placeholder="Enter User ID" 
                  style={{ 
                    width: '100%', 
                    padding: '10px 14px', 
                    borderRadius: '8px', 
                    border: '1px solid #d1d5db', 
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#4a4a4a', marginBottom: '8px' }}>
                  User Name
                </label>
                <input 
                  type="text" 
                  placeholder="Enter User Name" 
                  style={{ 
                    width: '100%', 
                    padding: '10px 14px', 
                    borderRadius: '8px', 
                    border: '1px solid #d1d5db', 
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Button */}
            <button 
              onClick={() => setIsInviteModalOpen(false)}
              style={{ 
                width: '100%', 
                backgroundColor: '#6ce3c8', // Mint green from your mockup
                color: '#0f4d40', 
                fontWeight: '600', 
                fontSize: '16px',
                padding: '12px', 
                borderRadius: '8px', 
                border: 'none', 
                cursor: 'pointer',
                marginTop: '8px'
              }}
            >
              Access Admin
            </button>
            
          </div>
        </div>
      )}
    </>
  );
}