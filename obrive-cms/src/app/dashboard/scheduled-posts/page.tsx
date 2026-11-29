"use client";

import {
  AlertCircle,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Edit2,
  Globe,
  Info,
  Loader2,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  getAllCmsBlogs,
  type CmsBlog,
  type CmsDestination,
} from "@/lib/cms-posts";

interface ScheduledPost {
  blog: CmsBlog;
  destination: CmsDestination;
}

function isObriveDomain(value?: string | null): boolean {
  if (!value) return false;
  return value
    .trim()
    .replace(/^https?:\/\//i, "")
    .split(/[/?#]/, 1)[0]
    .replace(/^www\./i, "")
    .toLowerCase() === "obrive.com";
}

function getMonthKey(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function getMonthLabel(value: string): string {
  const [year, month] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

export default function ScheduledPostsPage() {
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [search, setSearch] = useState("");
  const [websiteFilter, setWebsiteFilter] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadPosts() {
      try {
        setLoading(true);
        setError("");

        const blogs = await getAllCmsBlogs();
        if (cancelled) return;

        const scheduledPosts = blogs.flatMap((blog) =>
          (blog.destinations || [])
            .filter(
              (destination) =>
                destination.status.toUpperCase() === "SCHEDULED" &&
                Boolean(destination.scheduledAt) &&
                isObriveDomain(destination.website?.domain)
            )
            .map((destination) => ({ blog, destination }))
        );

        scheduledPosts.sort((a, b) => {
          const first = new Date(a.destination.scheduledAt || "").getTime();
          const second = new Date(b.destination.scheduledAt || "").getTime();
          return (
            (Number.isNaN(first) ? Number.MAX_SAFE_INTEGER : first) -
            (Number.isNaN(second) ? Number.MAX_SAFE_INTEGER : second)
          );
        });

        setPosts(scheduledPosts);
      } catch (err) {
        console.error("Scheduled posts error:", err);
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load scheduled posts."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadPosts();
    return () => {
      cancelled = true;
    };
  }, []);

  const websites = useMemo(() => {
    const options = new Map<string, string>();
    posts.forEach(({ destination }) => {
      const key = destination.websiteId || destination.website?.domain || "";
      if (key) {
        options.set(
          key,
          (isObriveDomain(destination.website?.domain)
            ? destination.website?.domain
            : undefined) ||
            destination.website?.name ||
            "Unknown website"
        );
      }
    });
    return Array.from(options, ([value, label]) => ({ value, label })).sort(
      (a, b) => a.label.localeCompare(b.label)
    );
  }, [posts]);

  const authors = useMemo(
    () =>
      Array.from(
        new Set(posts.map(({ blog }) => blog.author?.name || "Not available"))
      ).sort((a, b) => a.localeCompare(b)),
    [posts]
  );

  const months = useMemo(
    () =>
      Array.from(
        new Set(
          posts
            .map(({ destination }) => getMonthKey(destination.scheduledAt))
            .filter(Boolean)
        )
      ).sort(),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return posts.filter(({ blog, destination }) => {
      const websiteKey =
        destination.websiteId || destination.website?.domain || "";
      const author = blog.author?.name || "Not available";
      const matchesSearch =
        !query ||
        [
          blog.title,
          blog.category?.name || "",
          destination.website?.name || "",
          destination.website?.domain || "",
          author,
        ].some((value) => value.toLowerCase().includes(query));

      return (
        matchesSearch &&
        (!websiteFilter || websiteKey === websiteFilter) &&
        (!authorFilter || author === authorFilter) &&
        (!monthFilter || getMonthKey(destination.scheduledAt) === monthFilter)
      );
    });
  }, [posts, search, websiteFilter, authorFilter, monthFilter]);

  const articleCount = new Set(posts.map(({ blog }) => blog.id)).size;
  const nextPost = posts[0];

  function formatDate(value: string | null) {
    if (!value || Number.isNaN(new Date(value).getTime())) {
      return "Not scheduled";
    }

    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(value));
  }

  function formatTime(value: string | null) {
    if (!value || Number.isNaN(new Date(value).getTime())) return "";

    return (
      new Intl.DateTimeFormat("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
      }).format(new Date(value)) + " UTC"
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="microgramma">Scheduled Posts</h1>
          <p>Approved stories, ready for their moment.</p>
        </div>
        <div className="welcome-actions">
          <Link href="/dashboard/calendar" className="btn btn-outline">
            <Calendar size={16} /> View calendar
          </Link>
        </div>
      </div>

      <div className="summary-banner">
        <div className="summary-left">
          <div className="summary-icon">
            <CalendarClock size={24} />
          </div>
          <div className="summary-text">
            <strong>
              {articleCount} articles · {posts.length} destination deliveries
            </strong>
            <span>
              {nextPost
                ? `Next: ${formatDate(nextPost.destination.scheduledAt)} at ${formatTime(nextPost.destination.scheduledAt)}`
                : "No upcoming scheduled deliveries"}
            </span>
          </div>
        </div>
        <div className="summary-right">
          <CheckCircle2 size={16} />
          {posts.length
            ? "Scheduled deliveries loaded"
            : "No scheduled deliveries"}
        </div>
      </div>

      <div className="sched-toolbar">
        <div className="sched-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search scheduled articles..."
            aria-label="Search scheduled articles"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <label className="sched-select">
          <Globe size={14} />
          <select
            aria-label="Filter by website"
            value={websiteFilter}
            onChange={(event) => setWebsiteFilter(event.target.value)}
            style={{
              appearance: "none",
              border: 0,
              background: "transparent",
              color: "inherit",
              font: "inherit",
              minWidth: 0,
              outline: "none",
            }}
          >
            <option value="">All websites</option>
            {websites.map((website) => (
              <option key={website.value} value={website.value}>
                {website.label}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>

        <label className="sched-select">
          <select
            aria-label="Filter by author"
            value={authorFilter}
            onChange={(event) => setAuthorFilter(event.target.value)}
            style={{
              appearance: "none",
              border: 0,
              background: "transparent",
              color: "inherit",
              font: "inherit",
              minWidth: 0,
              outline: "none",
            }}
          >
            <option value="">All authors</option>
            {authors.map((author) => (
              <option key={author} value={author}>
                {author}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>

        <label className="sched-select">
          <select
            aria-label="Filter by publishing month"
            value={monthFilter}
            onChange={(event) => setMonthFilter(event.target.value)}
            style={{
              appearance: "none",
              border: 0,
              background: "transparent",
              color: "inherit",
              font: "inherit",
              minWidth: 0,
              outline: "none",
            }}
          >
            <option value="">All dates</option>
            {months.map((month) => (
              <option key={month} value={month}>
                {getMonthLabel(month)}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>

        <div className="timezone-text">
          Timezone: <span className="michroma">UTC (UTC+00:00)</span>
        </div>
      </div>

      <div className="panel sched-table-wrap" style={{ padding: 0 }}>
        <table className="sched-table">
          <thead>
            <tr>
              <th>ARTICLE</th>
              <th>DESTINATIONS</th>
              <th>PUBLISH DATE ↑</th>
              <th>AUTHOR</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: 40 }}>
                  <Loader2 size={22} className="animate-spin" />
                  <p>Loading scheduled posts...</p>
                </td>
              </tr>
            )}

            {!loading && error && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: 40 }}>
                  <AlertCircle size={24} />
                  <p>{error}</p>
                  <button
                    className="action-btn"
                    onClick={() => window.location.reload()}
                  >
                    Try again
                  </button>
                </td>
              </tr>
            )}

            {!loading && !error && filteredPosts.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: 40 }}>
                  <CalendarClock size={28} />
                  <h3>
                    {search || websiteFilter || authorFilter || monthFilter
                      ? "No matching scheduled posts"
                      : "No scheduled posts yet"}
                  </h3>
                  <p>
                    {search || websiteFilter || authorFilter || monthFilter
                      ? "Try changing your search or filters."
                      : "Scheduled destination deliveries will appear here."}
                  </p>
                </td>
              </tr>
            )}

            {!loading &&
              !error &&
              filteredPosts.map(({ blog, destination }) => (
                <tr key={destination.id}>
                  <td>
                    <div className="sched-article-cell">
                      {blog.featuredImage?.url ? (
                        <img
                          src={blog.featuredImage.url}
                          alt={blog.featuredImage.altText || blog.title}
                          className="sched-article-img"
                        />
                      ) : (
                        <div className="sched-article-img">
                          <Calendar size={20} />
                        </div>
                      )}
                      <div className="sched-article-info">
                        <h4 className="microgramma">{blog.title}</h4>
                        <p>{blog.category?.name || "Uncategorized"}</p>
                      </div>
                    </div>
                  </td>

                  <td className="sched-destinations-cell">
                    <div className="sched-destinations">
                      <div className="sched-destination-name">
                        <Globe size={12} aria-hidden="true" />
                        <span
                          title={
                            destination.website?.name || "Unknown website"
                          }
                        >
                          {(isObriveDomain(destination.website?.domain)
                            ? destination.website?.domain
                            : undefined) ||
                            destination.website?.name ||
                            "Unknown website"}
                        </span>
                      </div>
                      {destination.website?.domain && (
                        <div
                          className="sched-destination-domain"
                          title={destination.website.domain}
                        >
                          {destination.website.domain}
                        </div>
                      )}
                    </div>
                  </td>

                  <td>
                    <div className="pub-date">
                      {formatDate(destination.scheduledAt)}
                    </div>
                    <div className="pub-time">
                      {formatTime(destination.scheduledAt)}
                    </div>
                  </td>

                  <td>
                    <span className="sched-author">
                      {blog.author?.name || "Not available"}
                    </span>
                  </td>

                  <td>
                    <div className="readiness-badge">
                      {destination.status
                        .toLowerCase()
                        .replace(/(^|_)([a-z])/g, (_, separator, letter) =>
                          `${separator ? " " : ""}${letter.toUpperCase()}`
                        )}
                    </div>
                    <div className="readiness-text">Awaiting delivery</div>
                  </td>

                  <td>
                    <div className="action-stack">
                      <Link
                        className="action-btn"
                        href={`/dashboard/create-blog?blogId=${encodeURIComponent(blog.id)}`}
                      >
                        <Edit2 size={14} /> Edit post
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>

        <div
          className="table-footer"
          style={{
            padding: "16px 24px",
            borderTop: "1px solid var(--color-border)",
            display: "flex",
            justifyContent: "space-between",
            color: "#87938e",
            fontSize: "12px",
          }}
        >
          <span>
            Showing {filteredPosts.length} of {posts.length} scheduled
            deliveries
          </span>
          <span>{articleCount} scheduled articles</span>
        </div>
      </div>

      <div className="info-banner">
        <Info size={18} />
        Scheduling is per destination. A reschedule updates all queued
        destinations for that article; live content is unaffected.
      </div>
    </>
  );
}
