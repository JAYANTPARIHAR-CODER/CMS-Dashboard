"use client";

import { ChangeEvent, MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bold,
  ChevronDown,
  Code,
  Edit2,
  Eye,
  Globe,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  Loader2,
  Redo,
  Save,
  Send,
  Underline,
  Undo,
} from "lucide-react";
import {
  CmsBlog,
  CmsContentNode,
  CmsDestination,
  CmsMediaAsset,
  CmsWebsite,
  cmsRequest,
  errorMessage,
} from "@/lib/cms-api";
import {
  contentToEditorHtml,
  contentWordCount,
  editorHtmlToContent,
} from "@/lib/cms-content";

const EMPTY_CONTENT: CmsContentNode = { type: "doc", content: [] };

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function websiteSupportsPublishing(website: CmsWebsite) {
  return website.domain.toLowerCase().replace(/^www\./, "") === "obrive.com";
}

function destinationIsProcessing(destination: CmsDestination) {
  if (destination.status === "PUBLISHING") return true;
  if (destination.status !== "SCHEDULED") return false;
  if (!destination.scheduledAt) return true;
  return new Date(destination.scheduledAt).getTime() <= Date.now();
}

function wait(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

export default function CreateBlogPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedBlogId = searchParams.get("id");
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const publishLockRef = useRef(false);
  const [blog, setBlog] = useState<CmsBlog | null>(null);
  const [blogId, setBlogId] = useState<string | null>(requestedBlogId);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugWasEdited, setSlugWasEdited] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState<CmsContentNode>(EMPTY_CONTENT);
  const [featuredImage, setFeaturedImage] = useState<CmsMediaAsset | null>(null);
  const [altText, setAltText] = useState("");
  const [websites, setWebsites] = useState<CmsWebsite[]>([]);
  const [selectedWebsiteIds, setSelectedWebsiteIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(requestedBlogId));
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [statusRefreshRequired, setStatusRefreshRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [publishMessage, setPublishMessage] = useState<string | null>(null);
  const [wordCount, setWordCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadPageData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [websiteResponse, blogResponse] = await Promise.all([
          cmsRequest<CmsWebsite[]>("websites"),
          requestedBlogId
            ? cmsRequest<CmsBlog>(`blogs/${requestedBlogId}`)
            : Promise.resolve(null),
        ]);
        if (!active) return;

        const activeWebsites = websiteResponse.data.filter(
          (website) => website.isActive,
        );
        setWebsites(activeWebsites);
        const loadedBlog = blogResponse?.data ?? null;
        if (loadedBlog) {
          setBlog(loadedBlog);
          setBlogId(loadedBlog.id);
          setTitle(loadedBlog.title);
          setSlug(loadedBlog.slug);
          setSlugWasEdited(true);
          setExcerpt(loadedBlog.excerpt || "");
          setContent(loadedBlog.content || EMPTY_CONTENT);
          setFeaturedImage(loadedBlog.featuredImage);
          setAltText(loadedBlog.featuredImage?.altText || "");
          const supportedWebsiteIds = new Set(
            activeWebsites
              .filter(websiteSupportsPublishing)
              .map((website) => website.id),
          );
          setSelectedWebsiteIds(
            loadedBlog.destinations
              .map((destination) => destination.websiteId)
              .filter((websiteId) => supportedWebsiteIds.has(websiteId)),
          );
          setHasUnsavedChanges(false);
        } else {
          setBlog(null);
          setTitle("");
          setSlug("");
          setSlugWasEdited(false);
          setExcerpt("");
          setContent(EMPTY_CONTENT);
          setFeaturedImage(null);
          setAltText("");
          setSelectedWebsiteIds(
            activeWebsites
              .filter(websiteSupportsPublishing)
              .map((website) => website.id),
          );
          setHasUnsavedChanges(true);
        }
      } catch (loadError) {
        if (active) setError(errorMessage(loadError));
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadPageData();
    return () => {
      active = false;
    };
  }, [requestedBlogId]);

  useEffect(() => {
    if (editorRef.current && !isLoading) {
      editorRef.current.innerHTML = contentToEditorHtml(content);
      setWordCount(contentWordCount(content));
    }
  }, [content, isLoading]);

  const handleEditorInput = () => {
    if (!editorRef.current) return;
    const nextContent = editorHtmlToContent(editorRef.current.innerHTML);
    if (JSON.stringify(nextContent) !== JSON.stringify(content)) {
      setPublishMessage(null);
      setHasUnsavedChanges(true);
    }
    setContent(nextContent);
    setWordCount(contentWordCount(nextContent));
    setSavedMessage(null);
  };

  const saveBlog = useCallback(async () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Enter a title before saving the blog.");
      return null;
    }

    const documentContent = editorRef.current
      ? editorHtmlToContent(editorRef.current.innerHTML)
      : content;
    const payload = {
      title: cleanTitle,
      slug: (slug.trim() || slugify(cleanTitle)).slice(0, 300),
      excerpt: excerpt.trim() || null,
      content: documentContent,
      categoryId: blog?.categoryId ?? null,
      featuredImageId: featuredImage?.id ?? null,
    };

    setIsSaving(true);
    setError(null);
    setSavedMessage(null);
    try {
      if (featuredImage && altText !== (featuredImage.altText || "")) {
        const altTextResponse = await cmsRequest<CmsMediaAsset>(
          `media/${featuredImage.id}/alt-text`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ altText }),
          },
        );
        setFeaturedImage(altTextResponse.data);
      }

      const response = blogId
        ? await cmsRequest<CmsBlog>(`blogs/${blogId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await cmsRequest<CmsBlog>("blogs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      const savedBlog = response.data;
      setBlog(savedBlog);
      setBlogId(savedBlog.id);
      setSlug(savedBlog.slug);
      setSlugWasEdited(true);
      setContent(savedBlog.content);
      setSavedMessage("Draft saved to Obrive CMS.");
      setHasUnsavedChanges(false);
      setPublishMessage(null);

      if (!requestedBlogId) {
        router.replace(`/dashboard/create-blog?id=${savedBlog.id}`, {
          scroll: false,
        });
      }
      return savedBlog;
    } catch (saveError) {
      setError(errorMessage(saveError));
      return null;
    } finally {
      setIsSaving(false);
    }
  }, [
    altText,
    blog?.categoryId,
    blogId,
    content,
    excerpt,
    featuredImage,
    requestedBlogId,
    router,
    slug,
    title,
  ]);

  const saveAndContinue = async () => {
    const savedBlog = await saveBlog();
    if (!savedBlog) return;

    setIsSaving(true);
    try {
      const destinationsToCreate = selectedWebsiteIds.filter(
        (websiteId) =>
          !savedBlog.destinations.some(
            (destination) => destination.websiteId === websiteId,
          ),
      );
      for (const websiteId of destinationsToCreate) {
        await cmsRequest(`destinations`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ blogId: savedBlog.id, websiteId }),
        });
      }
      router.push(`/dashboard/create-blog/preview?id=${savedBlog.id}`);
    } catch (destinationError) {
      setError(errorMessage(destinationError));
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setError("Choose a JPEG, PNG, WEBP, or GIF image.");
      event.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("The featured image must be 10 MB or smaller.");
      event.target.value = "";
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await cmsRequest<CmsMediaAsset>("media/upload", {
        method: "POST",
        body: formData,
      });
      setFeaturedImage(response.data);
      setAltText(response.data.altText || "");
      setHasUnsavedChanges(true);
    } catch (uploadError) {
      setError(errorMessage(uploadError));
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const runEditorCommand = (
    event: MouseEvent<HTMLButtonElement>,
    command: string,
    value?: string,
  ) => {
    event.preventDefault();
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    handleEditorInput();
  };

  const promptForLink = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const href = window.prompt("Enter the link URL");
    if (!href) return;
    runEditorCommand(event, "createLink", href);
  };

  const toggleWebsite = (websiteId: string) => {
    setSelectedWebsiteIds((selected) =>
      selected.includes(websiteId)
        ? selected.filter((id) => id !== websiteId)
        : [...selected, websiteId],
    );
    setPublishMessage(null);
    setHasUnsavedChanges(true);
  };

  const selectedDestinations = selectedWebsiteIds.map((websiteId) =>
    blog?.destinations.find(
      (destination) => destination.websiteId === websiteId,
    ),
  );
  const allSelectedPublished =
    selectedWebsiteIds.length > 0 &&
    selectedDestinations.every(
      (destination) => destination?.status === "PUBLISHED",
    );
  const hasSelectedProcessingDestination = selectedDestinations.some(
    (destination) => destination && destinationIsProcessing(destination),
  );
  const hasSelectedArchivedDestination = selectedDestinations.some(
    (destination) => destination?.status === "ARCHIVED",
  );
  const hasUnsupportedSelectedWebsite = selectedWebsiteIds.some((websiteId) => {
    const website = websites.find((item) => item.id === websiteId);
    return !website || !websiteSupportsPublishing(website);
  });
  const publishDisabledReason = !blogId || !blog
    ? "Save this blog before publishing."
    : hasUnsavedChanges
      ? "Save your changes before publishing."
      : !title.trim()
        ? "Add a blog title before publishing."
        : !slug.trim() && !slugify(title.trim())
          ? "Add a valid blog title or slug before publishing."
          : contentWordCount(content) === 0
            ? "Add article content before publishing."
            : selectedWebsiteIds.length === 0
              ? "Select an active website destination before publishing."
              : hasUnsupportedSelectedWebsite
                ? "The current publishing API supports Obrive.com only."
                : blog.status === "ARCHIVED"
                  ? "Archived blogs cannot be published."
                  : hasSelectedArchivedDestination
                    ? "Remove the archived destination from the selection."
                    : hasSelectedProcessingDestination
                      ? "A selected destination is already processing."
                      : statusRefreshRequired
                        ? "The latest destination state could not be verified. Reload before retrying."
                        : allSelectedPublished
                          ? "All selected destinations are already published in CMS."
                          : null;

  const handlePublishNow = async () => {
    if (publishLockRef.current || isPublishing) return;
    if (publishDisabledReason) {
      setError(publishDisabledReason);
      return;
    }

    const selectedWebsites = websites.filter((website) =>
      selectedWebsiteIds.includes(website.id),
    );
    const destinationNames = selectedWebsites
      .map((website) => website.name)
      .join(", ");
    const hasFutureSchedule = selectedDestinations.some(
      (destination) =>
        destination?.status === "SCHEDULED" &&
        destination.scheduledAt &&
        new Date(destination.scheduledAt).getTime() > Date.now(),
    );
    const confirmation = [
      `Submit "${title.trim()}" for immediate CMS publishing to ${destinationNames}?`,
      hasFutureSchedule
        ? "This will replace the existing future publishing schedule."
        : "",
      "The backend status confirms CMS publication only, not public website delivery.",
    ]
      .filter(Boolean)
      .join("\n\n");

    if (!window.confirm(confirmation)) return;

    publishLockRef.current = true;
    setIsPublishing(true);
    setError(null);
    setSavedMessage(null);
    setPublishMessage("Checking the latest destination state…");

    try {
      let currentBlog = (
        await cmsRequest<CmsBlog>(`blogs/${blogId}`)
      ).data;
      if (currentBlog.status === "ARCHIVED") {
        throw new Error("Archived blogs cannot be published.");
      }
      setBlog(currentBlog);

      for (const website of selectedWebsites) {
        if (!website.isActive) {
          throw new Error(`${website.name} is no longer active.`);
        }

        let destination = currentBlog.destinations.find(
          (item) => item.websiteId === website.id,
        );
        if (!destination) {
          const created = await cmsRequest<CmsDestination>("destinations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              blogId: currentBlog.id,
              websiteId: website.id,
            }),
          });
          destination = created.data;
          currentBlog = {
            ...currentBlog,
            destinations: [...currentBlog.destinations, destination],
          };
          setBlog(currentBlog);
        }

        if (destination.status === "PUBLISHED" || destinationIsProcessing(destination)) {
          continue;
        }
        if (destination.status === "ARCHIVED") {
          throw new Error(`${website.name} destination is archived.`);
        }
        if (!["DRAFT", "FAILED", "SCHEDULED"].includes(destination.status)) {
          throw new Error(
            `${website.name} cannot be published from status ${destination.status}.`,
          );
        }

        const publishResponse = await cmsRequest<CmsDestination>(
          `destinations/${destination.id}/publish`,
          { method: "POST" },
        );
        currentBlog = {
          ...currentBlog,
          destinations: currentBlog.destinations.map((item) =>
            item.id === destination?.id ? publishResponse.data : item,
          ),
        };
        setBlog(currentBlog);
        setPublishMessage(
          "Request accepted. Waiting for the backend to confirm destination status…",
        );
      }

      for (let attempt = 0; attempt < 20; attempt += 1) {
        await wait(1500);
        currentBlog = (await cmsRequest<CmsBlog>(`blogs/${blogId}`)).data;
        setBlog(currentBlog);
        const currentDestinations = selectedWebsiteIds.map((websiteId) =>
          currentBlog.destinations.find(
            (destination) => destination.websiteId === websiteId,
          ),
        );
        const failedDestination = currentDestinations.find(
          (destination) => destination?.status === "FAILED",
        );
        if (failedDestination) {
          throw new Error(
            failedDestination.lastError ||
              `Publishing to ${failedDestination.website.name} failed.`,
          );
        }
        if (
          currentDestinations.length > 0 &&
          currentDestinations.every(
            (destination) => destination?.status === "PUBLISHED",
          )
        ) {
          setPublishMessage(
            "The backend marked the selected CMS destinations PUBLISHED. Public website delivery is not confirmed.",
          );
          return;
        }
      }

      const currentStatuses = selectedWebsiteIds
        .map((websiteId) =>
          currentBlog.destinations.find(
            (destination) => destination.websiteId === websiteId,
          ),
        )
        .filter((destination): destination is CmsDestination => Boolean(destination))
        .map((destination) => `${destination.website.name}: ${destination.status}`);
      setPublishMessage(
        `Publishing is still processing. Latest backend status: ${currentStatuses.join("; ") || "unavailable"}.`,
      );
    } catch (publishError) {
      setError(errorMessage(publishError));
      setPublishMessage(null);
      try {
        const latest = await cmsRequest<CmsBlog>(`blogs/${blogId}`);
        setBlog(latest.data);
        setStatusRefreshRequired(false);
      } catch (refreshError) {
        setStatusRefreshRequired(true);
        setError(
          `${errorMessage(publishError)} Latest destination status could not be refreshed: ${errorMessage(refreshError)}`,
        );
      }
    } finally {
      publishLockRef.current = false;
      setIsPublishing(false);
    }
  };

  if (isLoading) {
    return <p role="status">Loading blog…</p>;
  }

  return (
    <>
      <div className="editor-page-header">
        <div>
          <h1 className="microgramma">{blogId ? "Edit blog" : "Create blog"}</h1>
          <p>
            {title || "Untitled article"} · {blog?.status || "DRAFT"}
          </p>
        </div>
        <div className="welcome-actions">
          <button
            className="btn btn-outline"
            onClick={() => void saveBlog()}
            disabled={isSaving || isPublishing}
          >
            <Save size={16} /> {isSaving ? "Saving…" : blogId ? "Save changes" : "Save draft"}
          </button>
          <button
            className="btn btn-outline"
            onClick={() => void saveAndContinue()}
            disabled={isSaving || isPublishing}
          >
            <Eye size={16} /> Preview
          </button>
          <button
            className="btn btn-mint"
            onClick={() => void saveAndContinue()}
            disabled={isSaving || isPublishing}
          >
            <Send size={16} /> Review & publish
          </button>
          <button
            className="btn btn-mint"
            type="button"
            onClick={() => void handlePublishNow()}
            disabled={
              isSaving ||
              isUploading ||
              isPublishing ||
              Boolean(publishDisabledReason)
            }
            aria-busy={isPublishing}
          >
            {isPublishing ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
            {isPublishing
              ? "Publishing…"
              : allSelectedPublished
                ? "Published in CMS"
                : hasSelectedProcessingDestination
                  ? "Processing…"
                  : "Publish Now"}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" style={{ marginBottom: "16px", color: "#a33b32" }}>
          {error}
        </div>
      )}
      {savedMessage && (
        <div role="status" style={{ marginBottom: "16px", color: "#168c75" }}>
          {savedMessage}
        </div>
      )}
      {publishMessage && (
        <div role="status" aria-live="polite" style={{ marginBottom: "16px", color: "#168c75" }}>
          {publishMessage}
        </div>
      )}
      {publishDisabledReason && (
        <p className="form-hint" style={{ marginBottom: "16px" }}>
          {publishDisabledReason}
        </p>
      )}

      <div className="editor-grid">
        <div className="editor-main">
          <div className="editor-card">
            <h3 className="michroma">
              ARTICLE DETAILS{" "}
              <span className="badge-draft">
                {blog?.status || "Draft"} · not live
              </span>
            </h3>

            <input
              type="text"
              className="input-title"
              placeholder="Enter your blog title"
              value={title}
              maxLength={300}
              onChange={(event) => {
                const nextTitle = event.target.value;
                setTitle(nextTitle);
                if (!slugWasEdited) setSlug(slugify(nextTitle));
                setSavedMessage(null);
                setPublishMessage(null);
                setHasUnsavedChanges(true);
              }}
              aria-label="Blog title"
            />

            <div className="slug-row">
              <LinkIcon size={12} />
              <span>/resources/</span>
              <input
                type="text"
                value={slug}
                maxLength={300}
                onChange={(event) => {
                  setSlug(event.target.value);
                  setSlugWasEdited(true);
                  setPublishMessage(null);
                  setHasUnsavedChanges(true);
                }}
                aria-label="Blog slug"
              />
              <Edit2 size={12} className="edit-icon" />
            </div>

            <label className="michroma excerpt-label" htmlFor="blog-excerpt">
              Excerpt
            </label>
            <textarea
              id="blog-excerpt"
              className="textarea-excerpt"
              rows={2}
              placeholder="Write a short summary of your article…"
              value={excerpt}
              onChange={(event) => {
                setExcerpt(event.target.value);
                setPublishMessage(null);
                setHasUnsavedChanges(true);
              }}
            />
          </div>

          <div className="editor-card" style={{ padding: 0 }}>
            <div className="rich-text-toolbar">
              <button
                className="toolbar-select"
                onMouseDown={(event) => event.preventDefault()}
                onClick={(event) => runEditorCommand(event, "formatBlock", "p")}
                type="button"
              >
                Paragraph <ChevronDown size={14} />
              </button>
              <div className="toolbar-divider" />
              <button className="toolbar-btn" type="button" aria-label="Bold" onMouseDown={(event) => runEditorCommand(event, "bold")}><Bold size={14} /></button>
              <button className="toolbar-btn" type="button" aria-label="Italic" onMouseDown={(event) => runEditorCommand(event, "italic")}><Italic size={14} /></button>
              <button className="toolbar-btn" type="button" aria-label="Underline" onMouseDown={(event) => runEditorCommand(event, "underline")}><Underline size={14} /></button>
              <div className="toolbar-divider" />
              <button className="toolbar-btn" type="button" aria-label="Bulleted list" onMouseDown={(event) => runEditorCommand(event, "insertUnorderedList")}><List size={14} /></button>
              <button className="toolbar-btn" type="button" aria-label="Add link" onMouseDown={promptForLink}><LinkIcon size={14} /></button>
              <button className="toolbar-btn" type="button" aria-label="Upload featured image" onClick={() => fileInputRef.current?.click()}><ImageIcon size={14} /></button>
              <button className="toolbar-btn" type="button" aria-label="Code block" onMouseDown={(event) => runEditorCommand(event, "formatBlock", "pre")}><Code size={14} /></button>
              <div style={{ marginLeft: "auto", display: "flex", gap: "4px" }}>
                <button className="toolbar-btn" type="button" aria-label="Undo" onMouseDown={(event) => runEditorCommand(event, "undo")}><Undo size={14} /></button>
                <button className="toolbar-btn" type="button" aria-label="Redo" onMouseDown={(event) => runEditorCommand(event, "redo")}><Redo size={14} /></button>
              </div>
            </div>

            <div
              ref={editorRef}
              className="rich-text-content"
              contentEditable
              suppressContentEditableWarning
              onInput={handleEditorInput}
              onBlur={handleEditorInput}
              aria-label="Article content"
              data-placeholder="Write your article content here…"
            />

            <div className="editor-footer">
              <span>{wordCount} words</span>
              <span style={{ color: "#168c75" }}>
                {savedMessage || (blogId ? "Changes are saved when you click Save draft." : "Draft not saved yet.")}
              </span>
            </div>
          </div>

          <div className="editor-card">
            <h3>Search engine preview</h3>
            <div className="seo-inputs">
              <div className="seo-input-group">
                <label>SEO title</label>
                <input type="text" className="seo-input" value={title} readOnly />
              </div>
              <div className="seo-input-group">
                <label>SEO description</label>
                <input type="text" className="seo-input" value={excerpt} readOnly />
              </div>
            </div>
            <div className="seo-preview-box">
              <div className="seo-url">Obrive.com › resources › {slug || "blog-slug"}</div>
              <div className="seo-title">{title || "Your blog title"}</div>
              <div className="seo-desc">{excerpt || "Your article summary will appear here."}</div>
            </div>
          </div>
        </div>

        <div className="editor-sidebar">
          <div className="editor-card">
            <h3 className="microgramma">Featured image</h3>
            <div
              className="featured-img-box"
              style={{
                backgroundImage: featuredImage
                  ? `url("${featuredImage.url.replace(/"/g, "%22")}")`
                  : undefined,
              }}
              role="img"
              aria-label={altText || "No featured image selected"}
            />
            <div className="img-meta">
              {featuredImage
                ? `${featuredImage.originalName} · ${featuredImage.width || "—"} × ${featuredImage.height || "—"}`
                : "No image selected"}
            </div>

            <div className="img-actions">
              <button
                className="btn btn-outline"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                <ImageIcon size={14} /> {isUploading ? "Uploading…" : "Choose image"}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageUpload}
                hidden
              />
            </div>

            <label className="excerpt-label" htmlFor="image-alt-text">Alt text</label>
            <textarea
              id="image-alt-text"
              className="alt-text-input"
              rows={2}
              value={altText}
              onChange={(event) => {
                setAltText(event.target.value);
                setPublishMessage(null);
                setHasUnsavedChanges(true);
              }}
              disabled={!featuredImage}
              placeholder="Describe the image"
            />
          </div>

          <div className="editor-card">
            <h3 className="microgramma">Organization</h3>
            <div className="org-row">
              <label>Author</label>
              <div className="org-select">
                {blog?.author ? `User ${blog.author.id}` : "Assigned to your account when saved"}
              </div>
            </div>
            <div className="org-row">
              <label>Category</label>
              <div className="org-select">
                {blog?.category?.name || "Uncategorized"}
              </div>
            </div>
            <p className="form-hint">
              Category and tag management are not exposed by the current CMS API.
            </p>
          </div>

          <div className="editor-card">
            <h3 className="microgramma">Target websites</h3>
            <p style={{ fontSize: "11px", color: "#87938e", marginTop: "-12px", marginBottom: "16px" }}>
              Select an active website destination for this article.
            </p>

            {websites.map((website) => {
              const destination = blog?.destinations.find(
                (item) => item.websiteId === website.id,
              );
              const supported = websiteSupportsPublishing(website);
              return (
                <div className="website-row" key={website.id}>
                  <label className="website-left">
                    <input
                      type="checkbox"
                      className="custom-checkbox"
                      checked={selectedWebsiteIds.includes(website.id)}
                      disabled={!supported || isPublishing}
                      onChange={() => toggleWebsite(website.id)}
                    />
                    {website.name}
                  </label>
                  <span className="website-status">
                    {destination?.status || (supported ? "Not assigned" : "Unsupported")}
                  </span>
                  {destination?.lastError && (
                    <span className="form-hint" role="status">
                      {destination.lastError}
                    </span>
                  )}
                </div>
              );
            })}

            {websites.length === 0 && (
              <p className="form-hint">No active website destinations are available.</p>
            )}
            {websites.some((website) => !websiteSupportsPublishing(website)) && (
              <p className="form-hint">
                The current backend publishing worker supports Obrive.com only.
              </p>
            )}

            <button className="manage-dest-btn" type="button" onClick={() => router.push("/dashboard/websites")}>
              <Globe size={16} /> Manage destinations
            </button>
            <div className="editorial-ready">
              {blog?.destinations.some((destination) => destination.status === "PUBLISHED")
                ? "A destination is marked PUBLISHED in CMS; public website delivery is not confirmed."
                : "No destination is marked PUBLISHED in CMS."}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
