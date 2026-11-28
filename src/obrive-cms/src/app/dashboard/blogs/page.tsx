"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Edit,
  Eye,
  Globe,
  Plus,
  Search,
} from "lucide-react";
import {
  CmsApiError,
  CmsBlog,
  cmsRequest,
  errorMessage,
} from "@/lib/cms-api";

type BlogStatusFilter = "" | CmsBlog["status"];

const PAGE_SIZE = 10;

function formatStatus(status: string) {
  if (status === "PUBLISHED") return "Published (CMS)";
  return status.charAt(0) + status.slice(1).toLowerCase();
}

function statusClass(status: string) {
  if (status === "PUBLISHED" || status === "ACTIVE") return "status-published";
  if (status === "SCHEDULED" || status === "PUBLISHING") return "status-scheduled";
  return "status-draft";
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function AllBlogsPage() {
  const router = useRouter();
  const [blogs, setBlogs] = useState<CmsBlog[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<BlogStatusFilter>("");
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setSearchQuery(search.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadBlogs = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    const query = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (searchQuery) query.set("search", searchQuery);
    if (statusFilter) query.set("status", statusFilter);

    try {
      const response = await cmsRequest<CmsBlog[]>(
        `blogs?${query.toString()}`,
        { signal },
      );
      setBlogs(response.data);
      setTotal(response.pagination?.total ?? response.data.length);
    } catch (requestError) {
      if (signal?.aborted) return;
      setError(errorMessage(requestError));
      setBlogs([]);
      setTotal(0);
      if (
        requestError instanceof CmsApiError &&
        (requestError.status === 401 || requestError.status === 403)
      ) {
        router.replace("/login?access=denied");
      }
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [page, router, searchQuery, statusFilter]);

  useEffect(() => {
    const controller = new AbortController();
    void loadBlogs(controller.signal);
    return () => controller.abort();
  }, [loadBlogs]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const firstItem = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(page * PAGE_SIZE, total);

  const handleExport = () => {
    const csvRows = [
      ["Title", "Slug", "Blog status", "Category", "Destinations"],
      ...blogs.map((blog) => [
        blog.title,
        blog.slug,
        blog.status,
        blog.category?.name || "Uncategorized",
        blog.destinations
          .map((destination) => `${destination.website.name}: ${destination.status}`)
          .join("; "),
      ]),
    ];
    const csv = csvRows
      .map((row) =>
        row.map((value) => `"${value.replace(/"/g, '""')}"`).join(","),
      )
      .join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "blogs_export.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const filters: Array<{ label: string; value: BlogStatusFilter }> = [
    { label: "All articles", value: "" },
    { label: "Drafts", value: "DRAFT" },
    { label: "Active", value: "ACTIVE" },
    { label: "Archived", value: "ARCHIVED" },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>All Blogs</h1>
          <p>One editorial library. Every story, every website, in one place.</p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-outline" onClick={handleExport} disabled={blogs.length === 0}>
            <Download size={16} /> Export this page
          </button>
          <button className="btn btn-mint" onClick={() => router.push("/dashboard/create-blog")}>
            <Plus size={16} /> Create blog
          </button>
        </div>
      </div>

      <div className="panel">
        <div className="table-toolbar">
          <div className="table-tabs">
            {filters.map((filter) => (
              <button
                key={filter.value || "all"}
                className={statusFilter === filter.value ? "active" : ""}
                onClick={() => {
                  setPage(1);
                  setStatusFilter(filter.value);
                }}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <div className="table-toolbar-right">
            {total} {total === 1 ? "article" : "articles"}
          </div>
        </div>

        <div className="filter-bar">
          <div className="filter-search">
            <Search size={14} />
            <input
              type="search"
              placeholder="Search articles..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search articles"
            />
          </div>
        </div>

        {error && (
          <div role="alert" style={{ padding: "12px 20px", color: "#a33b32" }}>
            Could not load blogs: {error}
            <button className="btn btn-outline" onClick={() => void loadBlogs()}>
              Retry
            </button>
          </div>
        )}

        <div className="table-responsive">
          <table className="articles-table">
            <thead>
              <tr>
                <th>ARTICLE</th>
                <th>WEBSITES & DESTINATION STATUS</th>
                <th>BLOG STATUS</th>
                <th>AUTHOR</th>
                <th>MODIFIED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "20px" }}>
                    Loading articles...
                  </td>
                </tr>
              ) : blogs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "20px" }}>
                    {error ? "Blogs could not be loaded." : "No articles found."}
                  </td>
                </tr>
              ) : (
                blogs.map((blog) => (
                  <tr key={blog.id}>
                    <td>
                      <div className="article-info">
                        {blog.featuredImage?.url ? (
                          <img
                            className="article-thumb"
                            src={blog.featuredImage.url}
                            alt={blog.featuredImage.altText || ""}
                          />
                        ) : (
                          <div className="article-thumb" aria-hidden="true" />
                        )}
                        <div>
                          <div className="article-title microgramma" style={{ fontSize: "11px" }}>
                            {blog.title}
                          </div>
                          <div className="article-meta michroma">
                            {blog.category?.name || "Uncategorized"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {blog.destinations.length === 0 ? (
                        <div className="cell-secondary">No website destinations</div>
                      ) : (
                        blog.destinations.map((destination) => (
                          <div key={destination.id} style={{ marginBottom: "5px" }}>
                            <div className="cell-primary">
                              <Globe size={12} style={{ display: "inline", marginRight: "5px" }} />
                              {destination.website.name}
                            </div>
                            <span className={`status ${statusClass(destination.status)} michroma`}>
                              {formatStatus(destination.status)}
                            </span>
                            {destination.lastError && (
                              <div className="cell-secondary" role="status">
                                {destination.lastError}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </td>
                    <td>
                      <span className={`status ${statusClass(blog.status)} michroma`}>
                        {formatStatus(blog.status)}
                      </span>
                    </td>
                    <td>
                      <span className="cell-primary">User {blog.author.id}</span>
                    </td>
                    <td>
                      <div className="updated-date">{formatDate(blog.updatedAt)}</div>
                      <div className="updated-note">
                        {new Date(blog.updatedAt).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "UTC",
                        })}{" "}
                        UTC
                      </div>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          aria-label={`Edit ${blog.title}`}
                          onClick={() => router.push(`/dashboard/create-blog?id=${blog.id}`)}
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          aria-label={`Preview ${blog.title}`}
                          onClick={() =>
                            router.push(`/dashboard/create-blog/preview?id=${blog.id}`)
                          }
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <div className="pagination-info">
            Showing {firstItem}-{lastItem} of {total} articles
          </div>
          <div className="page-controls">
            <button
              className="page-btn"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft size={14} /> Previous
            </button>
            <span className="page-btn active" aria-current="page">{page}</span>
            <button
              className="page-btn"
              disabled={page >= totalPages || isLoading}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="footer-note">
        <span>
          Queued jobs are not shown as published. Destination status reflects the CMS backend, not confirmed public-site delivery.
        </span>
        <span>Last synced {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })} UTC</span>
      </div>
    </>
  );
}
