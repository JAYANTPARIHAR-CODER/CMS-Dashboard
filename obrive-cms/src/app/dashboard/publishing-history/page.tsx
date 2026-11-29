"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Edit, Search, Loader2 } from "lucide-react";

type PublishedBlog = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  updatedAt: string;
  category?: { name?: string } | null;
  author?: { name?: string } | null;
  featuredImage?: { url?: string } | null;
  destinations?: Array<{
    status: string;
    publishedAt?: string | null;
    website?: { name?: string; domain?: string };
  }>;
};

export default function PublishedPostsPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<PublishedBlog[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ page: "1", limit: "100" });
        if (search.trim()) params.set("search", search.trim());
        const response = await fetch(`/api/cms/blogs/published?${params}`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();
        if (!response.ok || result.success === false) {
          throw new Error(result.message || "Unable to load published posts.");
        }
        setPosts(Array.isArray(result.data) ? result.data : []);
        setTotal(result.pagination?.total ?? result.data?.length ?? 0);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Unable to load published posts.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [search]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="microgramma">Published Posts</h1>
          <p>Live Obrive.com content confirmed by the CMS backend.</p>
        </div>
      </div>

      <div className="pub-toolbar">
        <div className="pub-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search published articles..."
          />
        </div>
        <div className="published-pill">{total} published articles</div>
      </div>

      <div className="panel" style={{ padding: 0 }}>
        {loading ? (
          <div className="p-6 text-gray-500"><Loader2 className="mr-2 inline animate-spin" size={16} />Loading published posts...</div>
        ) : error ? (
          <div className="p-6 text-red-700">{error}</div>
        ) : posts.length === 0 ? (
          <div className="p-6 text-gray-500">No Obrive.com posts have reached PUBLISHED status.</div>
        ) : (
          <table className="pub-table">
            <thead>
              <tr>
                <th>ARTICLE</th>
                <th>LIVE DESTINATION</th>
                <th>AUTHOR</th>
                <th>PUBLISHED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => {
                const destination = post.destinations?.find(
                  (item) => item.status === "PUBLISHED"
                );
                const publishedAt = destination?.publishedAt || post.updatedAt;
                return (
                  <tr key={post.id}>
                    <td>
                      <div className="pub-article-cell">
                        {post.featuredImage?.url && (
                          <img src={post.featuredImage.url} alt={post.title} className="pub-article-img" />
                        )}
                        <div className="pub-article-info">
                          <h4 className="microgramma">{post.title}</h4>
                          <p className="michroma">{post.category?.name || "Uncategorized"}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="live-dest-item">
                        <CheckCircle2 size={14} /> Obrive.com
                        <span className="live-badge">Published</span>
                      </div>
                    </td>
                    <td><span className="sched-author">{post.author?.name || "Unknown"}</span></td>
                    <td>
                      <div className="pub-date-cell">
                        {new Date(publishedAt).toLocaleDateString("en-US", {
                          month: "short", day: "2-digit", year: "numeric",
                        })}
                      </div>
                    </td>
                    <td>
                      <button
                        className="action-link edit michroma"
                        type="button"
                        onClick={() => router.push(`/dashboard/create-blog?blogId=${encodeURIComponent(post.id)}`)}
                      >
                        <Edit size={14} /> Edit article
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
