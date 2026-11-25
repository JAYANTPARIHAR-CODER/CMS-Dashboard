
"use client";

import {
  ArrowUpRight,
  MoreHorizontal,
  Filter,
  CheckCircle2,
  FileText,
  Clock,
  Calendar,
  ArrowRight,
  Image as ImageIcon,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Destination = {
  id?: string;
  status?: string;
  scheduledAt?: string | null;
  publishedAt?: string | null;
  website?: {
    name?: string;
  };
};

type Blog = {
  id: string;
  title: string;
  slug?: string;
  excerpt?: string | null;
  status?: string;
  authorId?: number | string;
  author?: {
    name?: string;
  } | null;
  category?: {
    name?: string;
  } | null;
  featuredImage?: {
    url?: string;
  } | null;
  destinations?: Destination[];
  createdAt?: string;
  updatedAt?: string;
};

type ScheduledArticle = {
  blog: Blog;
  scheduledAt: string;
};

type DashboardStats = {
  total: number;
  published: number;
  drafts: number;
  scheduled: number;
};

function formatDate(date?: string) {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function formatTime(date?: string) {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });
}

function getBlogStatus(blog: Blog) {
  const destinationStatuses = (blog.destinations || []).map(
    (destination) => destination.status?.toUpperCase()
  );

  if (
    destinationStatuses.includes("PUBLISHED") ||
    blog.status?.toUpperCase() === "ACTIVE"
  ) {
    return "Published";
  }

  if (destinationStatuses.includes("SCHEDULED")) {
    return "Scheduled";
  }

  if (blog.status?.toUpperCase() === "ARCHIVED") {
    return "Archived";
  }

  if (blog.status?.toUpperCase() === "DRAFT") {
    return "Draft";
  }

  return blog.status || "Unknown";
}

function getStatusClass(status: string) {
  switch (status.toLowerCase()) {
    case "published":
      return "status status-published";
    case "scheduled":
      return "status status-scheduled";
    case "archived":
      return "status status-archived";
    default:
      return "status status-draft";
  }
}

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<{
    name?: string;
    role?: string;
  } | null>(null);

  const [role, setRole] = useState<string | null>(null);
  const [hasCmsAccess, setHasCmsAccess] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(true);

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    published: 0,
    drafts: 0,
    scheduled: 0,
  });

  const [scheduledArticles, setScheduledArticles] = useState<
    ScheduledArticle[]
  >([]);

  const [error, setError] = useState("");

  // Authentication and CMS permission check
  useEffect(() => {
    let mounted = true;

    async function checkAuth() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          router.replace("/login");
          return;
        }

        const data = await response.json();

        const currentUser =
          data?.user || data?.data?.user || data?.data || null;

        const rawRole = data?.role || currentUser?.role || "";

        const normalizedRole = String(rawRole)
          .trim()
          .toLowerCase()
          .replace(/[\s-]+/g, "_");

        const allowedRoles = [
          "super_admin",
          "admin",
          "supervisor",
          "content_editor",
          "editor",
        ];

        if (!mounted) return;

        setUser(currentUser);
        setRole(rawRole);
        setHasCmsAccess(
          data?.authorized !== false &&
          allowedRoles.includes(normalizedRole)
        );
      } catch (err) {
        console.error("CMS authentication error:", err);

        if (mounted) {
          router.replace("/login");
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    checkAuth();

    return () => {
      mounted = false;
    };
  }, [router]);

  // Fetch actual CMS blog data
  useEffect(() => {
    if (!hasCmsAccess) return;

    let mounted = true;

    async function fetchDashboardData() {
      setIsDataLoading(true);
      setError("");

      try {
        const response = await fetch(
          "/api/cms/blogs?page=1&limit=100",
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || result.success === false) {
          throw new Error(
            result.message || "Unable to fetch dashboard articles"
          );
        }

        const articles: Blog[] = Array.isArray(result.data)
          ? result.data
          : [];

        const paginationTotal =
          Number(result.pagination?.total) || articles.length;

        let publishedCount = 0;
        let draftCount = 0;

        const scheduledMap = new Map<string, ScheduledArticle>();

        articles.forEach((blog) => {
          const destinations = blog.destinations || [];

          const hasPublishedDestination = destinations.some(
            (destination) =>
              destination.status?.toUpperCase() === "PUBLISHED"
          );

          const hasScheduledDestination = destinations.some(
            (destination) =>
              destination.status?.toUpperCase() === "SCHEDULED" &&
              !!destination.scheduledAt
          );

          if (
            hasPublishedDestination ||
            blog.status?.toUpperCase() === "ACTIVE"
          ) {
            publishedCount++;
          }

          if (blog.status?.toUpperCase() === "DRAFT") {
            draftCount++;
          }

          if (hasScheduledDestination) {
            const dates = destinations
              .filter(
                (destination) =>
                  destination.status?.toUpperCase() === "SCHEDULED" &&
                  destination.scheduledAt
              )
              .map((destination) => destination.scheduledAt as string)
              .sort(
                (a, b) =>
                  new Date(a).getTime() - new Date(b).getTime()
              );

            if (dates.length) {
              scheduledMap.set(blog.id, {
                blog,
                scheduledAt: dates[0],
              });
            }
          }
        });

        const upcoming = Array.from(scheduledMap.values()).sort(
          (a, b) =>
            new Date(a.scheduledAt).getTime() -
            new Date(b.scheduledAt).getTime()
        );

        const recentArticles = [...articles].sort(
          (a, b) =>
            new Date(b.updatedAt || b.createdAt || 0).getTime() -
            new Date(a.updatedAt || a.createdAt || 0).getTime()
        );

        if (!mounted) return;

        setBlogs(recentArticles.slice(0, 5));

        setStats({
          total: paginationTotal,
          published: publishedCount,
          drafts: draftCount,
          scheduled: upcoming.length,
        });

        setScheduledArticles(upcoming);
      } catch (err) {
        console.error("Dashboard data error:", err);

        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load dashboard data"
          );
        }
      } finally {
        if (mounted) {
          setIsDataLoading(false);
        }
      }
    }

    fetchDashboardData();

    return () => {
      mounted = false;
    };
  }, [hasCmsAccess]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (!hasCmsAccess) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-red-50 rounded-xl p-8 mb-6">
            <AlertCircle className="h-12 w-12 mb-3 mx-auto text-red-400" />

            <h2 className="text-2xl font-bold mb-2">
              Access Denied
            </h2>

            <p className="text-muted-foreground mb-4">
              You don't have permission to access the Central CMS.
            </p>

            <p className="text-sm text-muted-foreground">
              Your role: {role || "Employee"}
            </p>

            <button
              onClick={() =>
                window.location.href =
                  "http://localhost:3000/dashboard/supervisor"
              }
              className="btn btn-mint mt-6"
            >
              Return to Employee Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  const nextScheduled = scheduledArticles[0];

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "2-digit",
    year: "numeric",
  });

  return (
    <>
      {/* Welcome Section */}
      <div className="dashboard-welcome">
        <div>
          <p className="dashboard-date">
            {today.toUpperCase()}
          </p>

          <h1 className="microgramma">
            Welcome back, {user?.name || "User"}.
          </h1>

          <p className="text-muted-foreground">
            Role: {role || user?.role || "CMS User"}
          </p>

          <p>
            Manage your content across your Obrive websites from one workspace.
          </p>
        </div>

        <div className="welcome-actions">
          <Link href="/dashboard/media" className="btn btn-outline">
            <ArrowUpRight size={16} />
            Upload media
          </Link>

          <Link href="/dashboard/create-blog" className="btn btn-mint">
            + Create blog
          </Link>
        </div>
      </div>

      {error && (
        <div className="info-banner" style={{ marginBottom: "20px" }}>
          <AlertCircle size={18} />
          {error}

          <button
            onClick={() => window.location.reload()}
            style={{ marginLeft: "auto" }}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Total articles</span>
            <FileText size={16} />
          </div>

          <div className="stat-bottom">
            <span className="stat-number">
              {isDataLoading ? "—" : stats.total}
            </span>

            <span className="stat-note">
              Total articles in CMS
            </span>
          </div>
        </div>

        <div className="stat-card published">
          <div className="stat-top">
            <span>Published</span>
            <CheckCircle2 size={16} />
          </div>

          <div className="stat-bottom">
            <span className="stat-number">
              {isDataLoading ? "—" : stats.published}
            </span>

            <span className="stat-note">
              Published articles
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Drafts</span>
            <FileText size={16} />
          </div>

          <div className="stat-bottom">
            <span className="stat-number">
              {isDataLoading ? "—" : stats.drafts}
            </span>

            <span className="stat-note">
              Articles saved as drafts
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Scheduled</span>
            <Clock size={16} />
          </div>

          <div className="stat-bottom">
            <span className="stat-number">
              {isDataLoading ? "—" : stats.scheduled}
            </span>

            <span className="stat-note">
              Upcoming scheduled articles
            </span>
          </div>
        </div>
      </div>

      {/* Middle Content */}
      <div className="content-grid">

        {/* Recent Content */}
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2 className="microgramma">Recent content</h2>
              <p>Pick up where you left off.</p>
            </div>

            <Link href="/dashboard/blogs" className="panel-link">
              All blogs ↗
            </Link>
          </div>

          <div className="table-toolbar">
            <div className="table-tabs">
              <Link href="/dashboard/blogs" className="active">
                All {stats.total}
              </Link>

              <Link href="/dashboard/blogs?status=DRAFT">
                Drafts {stats.drafts}
              </Link>

              <Link href="/dashboard/scheduled-posts">
                Scheduled {stats.scheduled}
              </Link>

              <Link href="/dashboard/published-posts">
                Published {stats.published}
              </Link>
            </div>

            <Link
              href="/dashboard/blogs"
              className="filter-button"
            >
              <Filter size={12} />
              Filter
            </Link>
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
              {isDataLoading ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: "30px" }}>
                    Loading articles...
                  </td>
                </tr>
              ) : blogs.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: "30px" }}>
                    No articles found.
                  </td>
                </tr>
              ) : (
                blogs.map((blog) => {
                  const status = getBlogStatus(blog);

                  return (
                    <tr key={blog.id}>
                      <td>
                        <div className="article-info">
                          {blog.featuredImage?.url ? (
                            <img
                              src={blog.featuredImage.url}
                              alt={blog.title}
                              className="article-thumb"
                            />
                          ) : (
                            <div className="article-thumb" />
                          )}

                          <div>
                            <div className="article-title">
                              {blog.title}
                            </div>

                            <div className="article-meta">
                              {blog.category?.name || "Uncategorized"}
                              {" · "}
                              {blog.author?.name ||
                                (blog.authorId
                                  ? `Author #${blog.authorId}`
                                  : "Author unavailable")}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={getStatusClass(status)}>
                          {status}
                        </span>
                      </td>

                      <td>
                        <div className="updated-date">
                          {formatDate(blog.updatedAt || blog.createdAt)}
                        </div>

                        <div className="updated-note">
                          Last updated
                        </div>
                      </td>

                      <td>
                        <div className="row-actions">
                          <Link
                            href={`/dashboard/create-blog?blogId=${blog.id}`}
                            title="Edit article"
                          >
                            <FileText size={16} />
                          </Link>

                          <Link
                            href={`/dashboard/blogs`}
                            title="View all articles"
                          >
                            <MoreHorizontal size={16} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <div className="table-footer">
            <span>
              Showing {blogs.length} of {stats.total} articles
            </span>

            <div className="table-footer-actions">
              <Link href="/dashboard/blogs">
                View all articles
              </Link>
            </div>
          </div>
        </div>

        {/* Up Next Panel */}
        <div className="panel up-next">
          <div className="panel-heading">
            <h2 className="microgramma">Up next</h2>

            <span className="scheduled-count">
              {stats.scheduled} scheduled
            </span>
          </div>

          {isDataLoading ? (
            <p>Loading upcoming articles...</p>
          ) : nextScheduled ? (
            <>
              <div className="featured-image-wrap">
                {nextScheduled.blog.featuredImage?.url ? (
                  <img
                    src={nextScheduled.blog.featuredImage.url}
                    alt={nextScheduled.blog.title}
                    className="featured-image"
                  />
                ) : (
                  <div className="featured-image" />
                )}

                <div className="image-time">
                  {formatDate(nextScheduled.scheduledAt)}
                  {" · "}
                  {formatTime(nextScheduled.scheduledAt)}
                </div>
              </div>

              <h3 className="featured-title">
                {nextScheduled.blog.title}
              </h3>

              <div className="featured-meta">
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <CheckCircle2 size={12} />
                  Scheduled
                </span>

                <Link href="/dashboard/scheduled-posts">
                  View schedule ↗
                </Link>
              </div>

              {scheduledArticles.slice(1, 3).map((item) => (
                <div className="upcoming-item" key={item.blog.id}>
                  <div className="date-box">
                    <small>
                      {new Date(item.scheduledAt)
                        .toLocaleDateString("en-US", {
                          month: "short",
                          timeZone: "UTC",
                        })
                        .toUpperCase()}
                    </small>

                    <strong>
                      {new Date(item.scheduledAt).toLocaleDateString(
                        "en-US",
                        {
                          day: "2-digit",
                          timeZone: "UTC",
                        }
                      )}
                    </strong>
                  </div>

                  <div>
                    <strong>{item.blog.title}</strong>
                    <p>
                      {formatTime(item.scheduledAt)}
                    </p>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div style={{ padding: "24px 0" }}>
              <Calendar size={30} />
              <h3 style={{ marginTop: "12px" }}>
                No scheduled articles
              </h3>
              <p>
                Scheduled articles will appear here once publishing destinations are configured.
              </p>
            </div>
          )}

          <Link href="/dashboard/calendar" className="calendar-link">
            <Calendar size={16} />
            View content calendar
            <ArrowRight size={16} />
          </Link>

          <p className="timezone-note">
            All publishing times are displayed in UTC
          </p>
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

            <p>
              You currently have {stats.drafts} draft articles.
            </p>

            <Link href="/dashboard/blogs?status=DRAFT">
              Review drafts →
            </Link>
          </div>
        </div>

        <div className="info-card">
          <div className="info-icon mint">
            <ImageIcon size={20} />
          </div>

          <div className="info-copy">
            <strong>Great stories deserve great visuals.</strong>

            <p>
              Organize images, videos and assets in one place.
            </p>

            <Link href="/dashboard/media">
              Open media library →
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
