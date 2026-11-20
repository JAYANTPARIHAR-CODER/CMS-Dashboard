
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Eye,
  Send,
  Edit2,
  Image as ImageIcon,
  Link as LinkIcon,
  ChevronDown,
  X,
} from "lucide-react";

type Media = {
  id: string;
  fileName?: string;
  originalName?: string;
  url: string;
  sizeBytes?: number | string;
  width?: number;
  height?: number;
  altText?: string;
};

type Blog = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  content: any;
  featuredImageId?: string | null;
  featuredImage?: Media | null;
};

type ApiResult<T> = {
  success?: boolean;
  data?: T;
  message?: string;
};

function extractText(node: any): string {
  if (!node || typeof node !== "object") return "";

  const ownText = typeof node.text === "string" ? node.text : "";
  const children = Array.isArray(node.content)
    ? node.content.map(extractText).join("")
    : "";

  if (node.type === "paragraph" || node.type === "heading") {
    return `${ownText}${children}\n`;
  }

  return `${ownText}${children}`;
}

function createDocument(text: string) {
  const paragraphs = text
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => ({
      type: "paragraph",
      content: [{ type: "text", text: paragraph }],
    }));

  return {
    type: "doc",
    content: paragraphs.length
      ? paragraphs
      : [{ type: "paragraph" }],
  };
}

async function readJson<T>(response: Response): Promise<T> {
  const text = await response.text();

  if (!text.trim()) {
    throw new Error(
      `The server returned an empty response (${response.status}).`
    );
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("The server returned an invalid JSON response.");
  }
}

export default function CreateBlogPage() {
  const router = useRouter();

  const [blogId, setBlogId] = useState<string | null>(null);
  const [loadingBlog, setLoadingBlog] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [contentText, setContentText] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [altText, setAltText] = useState("");

  const [media, setMedia] = useState<Media[]>([]);
  const [selectedImage, setSelectedImage] = useState<Media | null>(null);
  const [showMedia, setShowMedia] = useState(false);

  const [loadingMedia, setLoadingMedia] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isEditing = Boolean(blogId);

  const generatedSlug = useMemo(() => {
    return title
      .toLowerCase()
      .normalize("NFKD")
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }, [title]);

  // Read the blog ID from the URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("blogId");

    if (id) {
      setBlogId(id);
    }
  }, []);

  // Keep generated slug updated for new blogs.
  useEffect(() => {
    if (!isEditing) {
      setSlug(generatedSlug);
    }
  }, [generatedSlug, isEditing]);

  // Fetch the existing blog when editing.
  useEffect(() => {
    if (!blogId) return;

    let cancelled = false;

    async function loadBlog() {
      setLoadingBlog(true);
      setError("");

      try {
        const response = await fetch(`/api/cms/blogs/${blogId}`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result = await readJson<ApiResult<Blog>>(response);

        if (!response.ok || !result.data) {
          throw new Error(result.message || "Unable to load blog.");
        }

        if (cancelled) return;

        const blog = result.data;

        setTitle(blog.title || "");
        setSlug(blog.slug || "");
        setExcerpt(blog.excerpt || "");
        setContentText(extractText(blog.content).trim());

        if (blog.featuredImage) {
          setSelectedImage(blog.featuredImage);
          setAltText(blog.featuredImage.altText || "");
        }
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error ? err.message : "Unable to load blog."
        );
      } finally {
        if (!cancelled) setLoadingBlog(false);
      }
    }

    loadBlog();

    return () => {
      cancelled = true;
    };
  }, [blogId]);

  // Load media library.
  useEffect(() => {
    let cancelled = false;

    async function loadMedia() {
      try {
        const response = await fetch("/api/cms/media?page=1&limit=100", {
          credentials: "include",
          cache: "no-store",
        });

        const result = await readJson<ApiResult<Media[]>>(response);

        if (!response.ok) {
          throw new Error(result.message || "Unable to load media library.");
        }

        if (!cancelled) {
          setMedia(Array.isArray(result.data) ? result.data : []);
        }
      } catch (err) {
        console.error("[CMS Media]", err);
      } finally {
        if (!cancelled) setLoadingMedia(false);
      }
    }

    loadMedia();

    return () => {
      cancelled = true;
    };
  }, []);

  const wordCount = contentText.trim()
    ? contentText.trim().split(/\s+/).length
    : 0;

  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  async function saveDraft() {
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Please enter a blog title.");
      return;
    }

    if (!contentText.trim()) {
      setError("Please enter some blog content.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || generatedSlug,
        excerpt: excerpt.trim(),
        content: createDocument(contentText),
        featuredImageId: selectedImage?.id || null,
      };

      const response = await fetch(
        isEditing
          ? `/api/cms/blogs/${blogId}`
          : "/api/cms/blogs",
        {
          method: isEditing ? "PATCH" : "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await readJson<ApiResult<Blog>>(response);

      if (!response.ok) {
        throw new Error(result.message || "Unable to save the blog.");
      }

      setSuccess(
        isEditing
          ? "Blog updated successfully."
          : "Blog draft saved successfully."
      );

      setTimeout(() => {
        router.push("/dashboard/blogs");
        router.refresh();
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function previewBlog() {
    if (!blogId) {
      setError("Save the blog first to preview it.");
      return;
    }

    try {
      const response = await fetch(
        `/api/cms/blogs/${blogId}/preview`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await readJson<ApiResult<Blog>>(response);

      if (!response.ok) {
        throw new Error(result.message || "Unable to load preview.");
      }

      const previewWindow = window.open("", "_blank");

      if (!previewWindow) {
        throw new Error("Please allow pop-ups to open the preview.");
      }

      const previewText = extractText(result.data?.content);

      previewWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>${title.replace(/</g, "&lt;")}</title>
            <meta name="viewport" content="width=device-width, initial-scale=1">
          </head>
          <body style="font-family:Arial,sans-serif;max-width:850px;margin:50px auto;padding:20px;line-height:1.8">
            <h1>${title.replace(/</g, "&lt;")}</h1>
            <p>${excerpt.replace(/</g, "&lt;")}</p>
            <hr/>
            <pre style="white-space:pre-wrap;font-family:inherit">${previewText.replace(/</g, "&lt;")}</pre>
          </body>
        </html>
      `);

      previewWindow.document.close();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Preview failed."
      );
    }
  }

  if (loadingBlog) {
    return (
      <div className="editor-card" style={{ padding: 30 }}>
        Loading blog...
      </div>
    );
  }

  return (
    <>
      <div className="editor-page-header">
        <div>
          <h1 className="microgramma">
            {isEditing ? "Edit blog" : "Create blog"}
          </h1>
          <p>{title || "Untitled article"} · Draft</p>
        </div>

        <div className="welcome-actions">
          <button
            className="btn btn-outline"
            onClick={saveDraft}
            disabled={saving}
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save draft"}
          </button>

          <button
            className="btn btn-outline"
            onClick={previewBlog}
          >
            <Eye size={16} /> Preview
          </button>

          <button
            className="btn btn-mint"
            onClick={saveDraft}
            disabled={saving}
          >
            <Send size={16} />
            {saving
              ? "Saving..."
              : isEditing
                ? "Save changes"
                : "Save and continue"}
          </button>
        </div>
      </div>

      {(error || success) && (
        <div
          className={`mb-4 rounded-lg border p-3 text-sm ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {error || success}
        </div>
      )}

      <div className="editor-grid">
        <div className="editor-main">
          <div className="editor-card">
            <h3 className="michroma">
              ARTICLE DETAILS{" "}
              <span className="badge-draft">Draft · not live</span>
            </h3>

            <input
              type="text"
              className="input-title"
              placeholder="Enter your blog title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <div className="slug-row">
              <LinkIcon size={12} />
              <span>/blog/</span>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="blog-url-slug"
                className="min-w-0 flex-1 bg-transparent outline-none"
              />
              <Edit2 size={12} className="edit-icon" />
            </div>

            <label className="michroma excerpt-label">Excerpt</label>

            <textarea
              className="textarea-excerpt"
              rows={3}
              placeholder="Write a short summary of your article..."
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
            />
          </div>

          <div className="editor-card" style={{ padding: 0 }}>
            <div className="rich-text-toolbar">
              <span className="toolbar-select">
                Article content <ChevronDown size={14} />
              </span>
            </div>

            <div className="rich-text-content">
              <textarea
                value={contentText}
                onChange={(e) => setContentText(e.target.value)}
                placeholder="Start writing your article here. Separate paragraphs with a new line."
                className="w-full min-h-[420px] resize-y border-0 bg-transparent p-2 outline-none"
              />
            </div>

            <div className="editor-footer">
              <span>
                {wordCount} words · {readTime} min read
              </span>
              <span>
                {saving
                  ? "Saving..."
                  : "Changes are saved when you click Save draft"}
              </span>
            </div>
          </div>

          <div className="editor-card">
            <h3>Search engine preview</h3>

            <div className="seo-inputs">
              <div className="seo-input-group">
                <label>SEO title · {seoTitle.length} / 60</label>
                <input
                  type="text"
                  className="seo-input"
                  maxLength={60}
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Enter SEO title"
                />
              </div>

              <div className="seo-input-group">
                <label>
                  SEO description · {seoDescription.length} / 160
                </label>
                <input
                  type="text"
                  className="seo-input"
                  maxLength={160}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Enter SEO description"
                />
              </div>
            </div>

            <div className="seo-preview-box">
              <div className="seo-url">
                Obrive.com › blog › {slug || "your-blog-slug"}
              </div>
              <div className="seo-title">
                {seoTitle || title || "Your article title"}
              </div>
              <div className="seo-desc">
                {seoDescription || excerpt || "Your article description"}
              </div>
            </div>

            <p className="mt-3 text-xs text-amber-700">
              SEO fields are currently preview-only. Your backend update
              API does not accept SEO metadata yet.
            </p>
          </div>
        </div>

        <div className="editor-sidebar">
          <div className="editor-card">
            <h3 className="microgramma">Featured image</h3>

            {selectedImage ? (
              <div>
                <img
                  src={selectedImage.url}
                  alt={altText || selectedImage.altText || ""}
                  className="w-full rounded-lg object-cover"
                />

                <div className="img-meta">
                  {selectedImage.originalName ||
                    selectedImage.fileName ||
                    "Selected image"}
                </div>

                <button
                  className="btn btn-outline mt-3"
                  onClick={() => setSelectedImage(null)}
                >
                  <X size={14} /> Remove image
                </button>
              </div>
            ) : (
              <div className="featured-img-box flex items-center justify-center">
                <ImageIcon size={34} />
              </div>
            )}

            <div className="img-actions">
              <button
                className="btn btn-outline"
                onClick={() => setShowMedia(true)}
              >
                <ImageIcon size={14} /> Choose from library
              </button>
            </div>

            <label className="excerpt-label">Alt text</label>
            <textarea
              className="alt-text-input"
              rows={2}
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Describe the image"
            />
          </div>

          <div className="editor-card">
            <h3 className="microgramma">Organization</h3>

            <p className="text-sm text-muted-foreground">
              The backend currently assigns the logged-in user as the author.
            </p>

            <div className="org-row mt-4">
              <label>Category</label>
              <span className="text-sm text-muted-foreground">
                Category API not available yet
              </span>
            </div>

            <div className="mt-4">
              <label className="excerpt-label">Tags</label>
              <p className="text-sm text-muted-foreground">
                Tag creation is not supported by the current create-blog API.
              </p>
            </div>
          </div>

          <div className="editor-card">
            <h3 className="microgramma">Target websites</h3>

            <p className="text-sm text-muted-foreground">
              Website destinations can be added after the blog is created.
            </p>

            <p className="mt-3 text-xs text-amber-700">
              No websites have been selected.
            </p>
          </div>
        </div>
      </div>

      {showMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                Choose featured image
              </h2>
              <button onClick={() => setShowMedia(false)}>
                <X />
              </button>
            </div>

            {loadingMedia ? (
              <p>Loading media library...</p>
            ) : media.length === 0 ? (
              <p>
                No media assets found. Upload an image in Media Library first.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {media.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedImage(item);
                      setAltText(item.altText || "");
                      setShowMedia(false);
                    }}
                    className="rounded-lg border p-2 text-left hover:border-teal-500"
                  >
                    <img
                      src={item.url}
                      alt={item.altText || ""}
                      className="h-32 w-full rounded-md object-cover"
                    />
                    <p className="mt-2 truncate text-xs">
                      {item.originalName || item.fileName || "Media"}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
