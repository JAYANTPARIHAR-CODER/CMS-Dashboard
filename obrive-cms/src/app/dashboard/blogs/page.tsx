
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Plus,
  Search,
  Edit,
  Eye,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  Copy,
  RefreshCw,
} from "lucide-react";

type BlogStatus = "DRAFT" | "ACTIVE" | "SCHEDULED" | "ARCHIVED";
type StatusFilter = "ALL" | BlogStatus;

interface BlogDestination {
  status: string;
  website?: { name?: string };
}

interface BlogArticle {
  id: string;
  title: string;
  status: BlogStatus;
  updatedAt: string;
  excerpt?: string | null;
  content?: any;
  category?: { name?: string } | null;
  author?: { name?: string } | null;
  featuredImage?: { url?: string } | null;
  destinations?: BlogDestination[];
}

interface BlogsResponse {
  data: BlogArticle[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  message?: string;
}

const PAGE_SIZE = 10;

const statusLabels: Record<BlogStatus, string> = {
  DRAFT: "Draft",
  ACTIVE: "Published",
  SCHEDULED: "Scheduled",
  ARCHIVED: "Archived",
};

function getDisplayStatus(article: BlogArticle): BlogStatus {
  if (article.status === "ARCHIVED") return "ARCHIVED";

  if (
    article.destinations?.some(
      (destination) => destination.status === "PUBLISHED"
    )
  ) {
    return "ACTIVE";
  }

  if (
    article.destinations?.some(
      (destination) => destination.status === "SCHEDULED"
    )
  ) {
    return "SCHEDULED";
  }

  return article.status;
}

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      });
}

function exportArticles(articles: BlogArticle[]) {
  const rows = [
    ["Title", "Category", "Status", "Author", "Websites", "Modified"],
    ...articles.map((article) => [
      article.title,
      article.category?.name || "",
      statusLabels[getDisplayStatus(article)],
      article.author?.name || "",
      (article.destinations || [])
        .map((destination) => destination.website?.name)
        .filter(Boolean)
        .join(", "),
      article.updatedAt,
    ]),
  ];

  const csv = rows
    .map((row) =>
      row
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\r\n");

  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" })
  );

  const link = document.createElement("a");
  link.href = url;
  link.download = "obrive-blogs.csv";
  link.click();

  URL.revokeObjectURL(url);
}

function extractPreviewText(node: any): string {
  if (!node || typeof node !== "object") return "";

  const ownText = typeof node.text === "string" ? node.text : "";

  const children = Array.isArray(node.content)
    ? node.content.map(extractPreviewText).join(" ")
    : "";

  return `${ownText} ${children}`.trim();
}

export default function AllBlogsPage() {
  const router = useRouter();

  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // More actions menu
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  // Preview modal
  const [previewBlog, setPreviewBlog] = useState<BlogArticle | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  // Fetch blogs
  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (statusFilter !== "ALL") {
        params.set("status", statusFilter);
      }

      try {
        const response = await fetch(
          `/api/cms/blogs?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const result = (await response.json()) as BlogsResponse;

        if (!response.ok) {
          throw new Error(result.message || "Unable to load blogs.");
        }

        if (!Array.isArray(result.data) || !result.pagination) {
          throw new Error(
            "The CMS backend returned an unexpected blogs response."
          );
        }

        setArticles(result.data);
        setTotal(result.pagination.total);
        setTotalPages(Math.max(result.pagination.totalPages, 1));
      } catch (fetchError) {
        if (controller.signal.aborted) return;

        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Unable to load blogs."
        );

        setArticles([]);
        setTotal(0);
        setTotalPages(1);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [page, refreshKey, search, statusFilter]);

  function changeFilter(filter: StatusFilter) {
    setStatusFilter(filter);
    setPage(1);
  }

  // EDIT BLOG
  function handleEdit(article: BlogArticle) {
    setActiveMenu(null);

    router.push(
      `/dashboard/create-blog?blogId=${encodeURIComponent(article.id)}`
    );
  }

  // PREVIEW BLOG
  async function handlePreview(article: BlogArticle) {
    setActiveMenu(null);
    setPreviewBlog(null);
    setPreviewError("");
    setPreviewLoading(true);

    try {
      const response = await fetch(
        `/api/cms/blogs/${encodeURIComponent(article.id)}/preview`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.data) {
        throw new Error(
          result.message || "Unable to load blog preview."
        );
      }

      setPreviewBlog(result.data);
    } catch (err) {
      setPreviewError(
        err instanceof Error
          ? err.message
          : "Unable to load preview."
      );
    } finally {
      setPreviewLoading(false);
    }
  }

  // COPY BLOG ID
  async function handleCopyId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      setActiveMenu(null);
    } catch (err) {
      console.error("Unable to copy blog ID:", err);
      setError("Unable to copy blog ID.");
    }
  }

  // CLOSE PREVIEW
  function closePreview() {
    setPreviewBlog(null);
    setPreviewError("");
    setPreviewLoading(false);
  }

  const firstItem = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(page * PAGE_SIZE, total);

  return (
    <>
      {/* PAGE HEADER */}
      <div className="page-header">
        <div>
          <h1>All Blogs</h1>
          <p>
            One editorial library. Every story, every website, in one place.
          </p>
        </div>

        <div className="welcome-actions">
          <button
            className="btn btn-outline"
            onClick={() => exportArticles(articles)}
            disabled={articles.length === 0}
          >
            <Download size={16} /> Export
          </button>

          <button
            className="btn btn-mint"
            onClick={() => router.push("/dashboard/create-blog")}
          >
            <Plus size={16} /> Create blog
          </button>
        </div>
      </div>

      {/* BLOG TABLE */}
      <div className="panel">
        <div className="table-toolbar">
          <div className="table-tabs">
            <button
              className={statusFilter === "ALL" ? "active" : ""}
              onClick={() => changeFilter("ALL")}
            >
              All articles
            </button>

            <button
              className={statusFilter === "ACTIVE" ? "active" : ""}
              onClick={() => changeFilter("ACTIVE")}
            >
              Published
            </button>

            <button
              className={statusFilter === "DRAFT" ? "active" : ""}
              onClick={() => changeFilter("DRAFT")}
            >
              Drafts
            </button>

            <button
              className={statusFilter === "SCHEDULED" ? "active" : ""}
              onClick={() => changeFilter("SCHEDULED")}
            >
              Scheduled
            </button>
          </div>

          <div className="table-toolbar-right">
            {total} articles
          </div>
        </div>

        {/* SEARCH */}
        <div className="filter-bar">
          <label className="filter-search">
            <Search size={14} />

            <input
              type="search"
              placeholder="Search articles..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>

        {/* TABLE */}
        <div className="table-responsive">
          <table className="articles-table">
            <thead>
              <tr>
                <th>ARTICLE</th>
                <th>WEBSITES</th>
                <th>STATUS</th>
                <th>AUTHOR</th>
                <th>MODIFIED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: "center",
                      padding: "20px",
                    }}
                  >
                    Loading blogs...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={6}
                    role="alert"
                    style={{
                      textAlign: "center",
                      padding: "20px",
                    }}
                  >
                    {error}{" "}
                    <button
                      className="btn btn-outline"
                      onClick={() => setRefreshKey((key) => key + 1)}
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : articles.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: "center",
                      padding: "20px",
                    }}
                  >
                    No articles found.
                  </td>
                </tr>
              ) : (
                articles.map((article) => {
                  const status = getDisplayStatus(article);

                  const websites = article.destinations
                    ?.map((destination) => destination.website?.name)
                    .filter((name): name is string => Boolean(name));

                  return (
                    <tr key={article.id}>
                      {/* ARTICLE */}
                      <td>
                        <div className="article-info">
                          {article.featuredImage?.url ? (
                            <img
                              className="article-thumb"
                              src={article.featuredImage.url}
                              alt=""
                            />
                          ) : (
                            <div
                              className="article-thumb"
                              aria-hidden="true"
                            />
                          )}

                          <div>
                            <div
                              className="article-title microgramma"
                              style={{ fontSize: "11px" }}
                            >
                              {article.title}
                            </div>

                            <div className="article-meta michroma">
                              {article.category?.name || "Uncategorized"}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* WEBSITES */}
                      <td>
                        <div className="cell-primary">
                          {websites?.length
                            ? websites.join(", ")
                            : "—"}
                        </div>

                        <div className="cell-secondary">
                          {article.destinations
                            ?.map((destination) => destination.status)
                            .join(", ") || "No destination"}
                        </div>
                      </td>

                      {/* STATUS */}
                      <td>
                        <span
                          className={`status status-${status.toLowerCase()} michroma`}
                        >
                          {statusLabels[status]}
                        </span>
                      </td>

                      {/* AUTHOR */}
                      <td>
                        <span className="cell-primary">
                          {article.author?.name || "—"}
                        </span>
                      </td>

                      {/* MODIFIED */}
                      <td>
                        <div className="updated-date">
                          {formatDate(article.updatedAt)}
                        </div>
                      </td>

                      {/* ACTIONS */}
                      <td>
                        <div className="row-actions">
                          {/* EDIT */}
                          <button
                            type="button"
                            aria-label={`Edit ${article.title}`}
                            title="Edit"
                            onClick={() => handleEdit(article)}
                          >
                            <Edit size={16} />
                          </button>

                          {/* PREVIEW */}
                          <button
                            type="button"
                            aria-label={`Preview ${article.title}`}
                            title="Preview"
                            onClick={() => handlePreview(article)}
                          >
                            <Eye size={16} />
                          </button>

                          {/* MORE ACTIONS */}
                          <div
                            style={{
                              position: "relative",
                            }}
                          >
                            <button
                              type="button"
                              aria-label={`More actions for ${article.title}`}
                              title="More actions"
                              onClick={() =>
                                setActiveMenu(
                                  activeMenu === article.id
                                    ? null
                                    : article.id
                                )
                              }
                            >
                              <MoreHorizontal size={16} />
                            </button>

                            {activeMenu === article.id && (
                              <div
                                className="panel"
                                style={{
                                  position: "absolute",
                                  right: 0,
                                  top: "100%",
                                  zIndex: 50,
                                  minWidth: "160px",
                                  padding: "8px",
                                  background: "#fff",
                                  boxShadow:
                                    "0 4px 15px rgba(0,0,0,0.12)",
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyId(article.id)
                                  }
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    padding: "8px",
                                    width: "100%",
                                    textAlign: "left",
                                    background: "transparent",
                                    border: 0,
                                    cursor: "pointer",
                                  }}
                                >
                                  <Copy size={14} />
                                  Copy Blog ID
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenu(null);
                                    setRefreshKey((key) => key + 1);
                                  }}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    padding: "8px",
                                    width: "100%",
                                    textAlign: "left",
                                    background: "transparent",
                                    border: 0,
                                    cursor: "pointer",
                                  }}
                                >
                                  <RefreshCw size={14} />
                                  Refresh
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="pagination">
          <div className="pagination-info">
            Showing {firstItem}-{lastItem} of {total} articles
          </div>

          <div className="page-controls">
            <button
              className="page-btn"
              aria-label="Previous page"
              disabled={page <= 1 || isLoading}
              onClick={() =>
                setPage((current) => Math.max(current - 1, 1))
              }
            >
              <ChevronLeft size={16} />
            </button>

            <span>
              {page} / {totalPages}
            </span>

            <button
              className="page-btn"
              aria-label="Next page"
              disabled={page >= totalPages || isLoading}
              onClick={() =>
                setPage((current) =>
                  Math.min(current + 1, totalPages)
                )
              }
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* PREVIEW MODAL */}
      {(previewLoading || previewError || previewBlog) && (
        <div
          onClick={closePreview}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <div
            className="panel"
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "700px",
              maxHeight: "85vh",
              overflowY: "auto",
              padding: "24px",
              background: "#fff",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <h2>Blog Preview</h2>

              <button
                type="button"
                onClick={closePreview}
                aria-label="Close preview"
              >
                <X size={20} />
              </button>
            </div>

            {previewLoading ? (
              <p>Loading preview...</p>
            ) : previewError ? (
              <p role="alert">{previewError}</p>
            ) : previewBlog ? (
              <>
                {previewBlog.featuredImage?.url && (
                  <img
                    src={previewBlog.featuredImage.url}
                    alt={previewBlog.title}
                    style={{
                      width: "100%",
                      maxHeight: "280px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />
                )}

                <h2 style={{ marginTop: "16px" }}>
                  {previewBlog.title}
                </h2>

                <p
                  style={{
                    color: "#87938e",
                    marginTop: "8px",
                  }}
                >
                  {previewBlog.category?.name || "Uncategorized"}
                  {" · "}
                  {previewBlog.author?.name || "Unknown author"}
                </p>

                {previewBlog.excerpt && (
                  <p style={{ marginTop: "16px" }}>
                    {previewBlog.excerpt}
                  </p>
                )}

                <div
                  style={{
                    marginTop: "20px",
                    lineHeight: 1.8,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {extractPreviewText(previewBlog.content)}
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}
