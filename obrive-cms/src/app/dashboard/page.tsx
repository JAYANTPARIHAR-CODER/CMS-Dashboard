"use client";
import { ArrowUpRight, MoreHorizontal, Filter, CheckCircle2, FileText, Clock, Calendar, ArrowRight, Image as ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function DashboardPage() {
  const [user, setUser] = useState<{ name?: string; role?: string } | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [hasCmsAccess, setHasCmsAccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check authentication via API route
    async function checkAuth() {
      try {
        const authCheck = await fetch("/api/auth/me", {
          credentials: "include",
        });

        if (!authCheck.ok) {
          router.push("/login");
          setIsLoading(false);
          return;
        }

        const data = await authCheck.json();
        setUser(data.user || null);
        setRole(data.role || null);

        // Define CMS-accessible roles
        const cmsRoles = ["Super Admin", "Admin", "Supervisor", "Content Editor", "Editor"];
        setHasCmsAccess(cmsRoles.includes(data.role || ""));
      } catch (err) {
        console.error("Auth check failed:", err);
        router.push("/login");
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, [router]);

  // If loading or no auth, show appropriate view
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  // If user doesn't have CMS access, show access denied
  if (!hasCmsAccess && user) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-red-50 rounded-xl p-8 mb-6">
            <span className="AlertCircle h-12 w-12 mb-3 mx-auto text-red-400" />
            <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground mb-4">
              You don't have permission to access the Central CMS.
            </p>
            <p className="text-sm text-muted-foreground">
              Your role: {role || "Employee"}. CMS access is restricted to Super Admins, Admins, and authorized supervisors.
            </p>
            <div className="mt-6">
              <button
                onClick={() => router.push("/login")}
                className="btn btn-mint"
              >
                Return to Employee Portal
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Welcome Section */}
      <div className="dashboard-welcome">
        <div>
          <p className="dashboard-date">MONDAY, NOVEMBER 02, 2026</p>
          <h1 className="microgramma">Welcome back, {user?.name || "Alex"}.</h1>
            <p className="text-muted-foreground">Role: {role || "Employee"}</p>
          <p>Welcome back, Alex. Manage content across five Obrive websites from one workspace.</p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-outline">
            <ArrowUpRight size={16} /> Upload media
          </button>
          <button className="btn btn-mint">
            + Create blog
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Total articles</span>
            <FileText size={16} />
          </div>
          <div className="stat-bottom">
            <span className="stat-number">48</span>
            <span className="stat-note">5 websites · 48 total articles</span>
          </div>
        </div>
        <div className="stat-card published">
          <div className="stat-top">
            <span>Published</span>
            <CheckCircle2 size={16} />
          </div>
          <div className="stat-bottom">
            <span className="stat-number">32</span>
            <span className="stat-note">Live across 5 websites</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span>Drafts</span>
            <FileText size={16} />
          </div>
          <div className="stat-bottom">
            <span className="stat-number">10</span>
            <span className="stat-note">3 awaiting review</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span>Scheduled</span>
            <Clock size={16} />
          </div>
          <div className="stat-bottom">
            <span className="stat-number">06</span>
            <span className="stat-note">Next: tomorrow, 10:00</span>
          </div>
        </div>
      </div>

      {/* Middle Content */}
      <div className="content-grid">
        
        {/* Table Panel */}
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2 className="microgramma">Recent content</h2>
              <p>Pick up where you left off.</p>
            </div>
            <a href="#" className="panel-link">All blogs ↗</a>
          </div>
          
          <div className="table-toolbar">
            <div className="table-tabs">
              <button className="active">All 48</button>
              <button>Drafts 10</button>
              <button>Scheduled 6</button>
              <button>Published 32</button>
            </div>
            <button className="filter-button">
              <Filter size={12} /> Filter
            </button>
          </div>

          <table className="articles-table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Status</th>
                <th>Last updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map((item) => (
                <tr key={item}>
                  <td>
                    <div className="article-info">
                      <div className="article-thumb"></div>
                      <div>
                        <div className="article-title">Designing Immersive Experiences That Matter</div>
                        <div className="article-meta">Mixed Reality · Alex Morgan</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="status status-draft">Draft</span>
                  </td>
                  <td>
                    <div className="updated-date">Nov 02, 2026</div>
                    <div className="updated-note">Edited 24 min ago</div>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button><FileText size={16} /></button>
                      <button><MoreHorizontal size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="table-footer">
            <span>Showing 5 of 48 articles</span>
            <div className="table-footer-actions">
              <a href="#">Edit</a>
              <a href="#">Preview</a>
            </div>
          </div>
        </div>

        {/* Up Next Panel */}
        <div className="panel up-next">
          <div className="panel-heading">
            <h2 className="microgramma">Up next</h2>
            <span className="scheduled-count">6 scheduled</span>
          </div>
          
          <div className="featured-image-wrap">
            <div className="featured-image"></div>
            <div className="image-time">TOMORROW · 10:00 AM</div>
          </div>
          
          <h3 className="featured-title">How AR-Powered Car Parking Systems are Solving Urban Mobility.</h3>
          
          <div className="featured-meta">
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={12} /> Ready to publish
            </span>
            <a href="#">Preview ↗</a>
          </div>

          <div className="upcoming-item">
            <div className="date-box">
              <small>NOV</small>
              <strong>04</strong>
            </div>
            <div>
              <strong>Beyond the Screen: A New Era of Spatial Design</strong>
              <p>Wed · 10:00 AM</p>
            </div>
          </div>

          <div className="upcoming-item">
            <div className="date-box">
              <small>NOV</small>
              <strong>05</strong>
            </div>
            <div>
              <strong>Building Better Training with Virtual Reality</strong>
              <p>Thu · 10:00 AM</p>
            </div>
          </div>

          <a href="#" className="calendar-link">
            <Calendar size={16} /> View content calendar <ArrowRight size={16} />
          </a>
          
          <p className="timezone-note">All publishing times are in UTC</p>
        </div>

      </div>

      {/* Bottom Cards */}
      <div className="bottom-grid">
        <div className="info-card">
          <div className="info-icon amber">
            <FileText size={20} />
          </div>
          <div className="info-copy">
            <strong>A fresh perspective before publishing.</strong>
            <p>3 of your 10 drafts are awaiting editorial review.</p>
            <a href="#">Review drafts →</a>
          </div>
        </div>

        <div className="info-card">
          <div className="info-icon mint">
            <ImageIcon size={20} />
          </div>
          <div className="info-copy">
            <strong>Great stories deserve great visuals.</strong>
            <p>Organize images, videos and assets in one place.</p>
            <a href="#">Open media library →</a>
          </div>
          <div className="storage">
            <strong>2.4 GB / 10 GB</strong>
            <div className="storage-bar">
              <span></span>
            </div>
            <small>24% storage used</small>
          </div>
        </div>
      </div>
    </>
  );
}