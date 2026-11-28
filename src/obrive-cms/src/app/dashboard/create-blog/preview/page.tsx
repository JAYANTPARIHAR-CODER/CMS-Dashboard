"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Globe,
  Loader2,
  Monitor,
  Smartphone,
  Tablet,
  X,
} from "lucide-react";
import {
  CmsBlog,
  CmsDestination,
  CmsWebsite,
  cmsRequest,
  errorMessage,
} from "@/lib/cms-api";
import { CmsRichContent } from "@/lib/cms-content";

function websiteSupportsPublishing(website: CmsWebsite) {
  return website.domain.toLowerCase().replace(/^www\./, "") === "obrive.com";
}

function destinationLabel(destination: CmsDestination) {
  if (destination.status === "PUBLISHED") return "Published in CMS";
  if (destination.status === "SCHEDULED") {
    const scheduledTime = destination.scheduledAt
      ? new Date(destination.scheduledAt).getTime()
      : 0;
    return scheduledTime > Date.now() ? "Scheduled" : "Queued / processing";
  }
  return destination.status.charAt(0) + destination.status.slice(1).toLowerCase();
}

function sleep(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

export default function PreviewPublishPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const blogId = searchParams.get("id");
  const [blog, setBlog] = useState<CmsBlog | null>(null);
  const [websites, setWebsites] = useState<CmsWebsite[]>([]);
  const [selectedWebsiteIds, setSelectedWebsiteIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const refreshBlog = useCallback(async () => {
    if (!blogId) throw new Error("Missing blog ID. Save the draft before previewing.");
    const response = await cmsRequest<CmsBlog>(`blogs/${blogId}`);
    setBlog(response.data);
    return response.data;
  }, [blogId]);

  useEffect(() => {
    let active = true;
    const loadPreview = async () => {
      setIsLoading(true);
      setError(null);
      try {
        if (!blogId) throw new Error("Missing blog ID. Save the draft before previewing.");
        const [blogResponse, websiteResponse] = await Promise.all([
          cmsRequest<CmsBlog>(`blogs/${blogId}/preview`),
          cmsRequest<CmsWebsite[]>("websites"),
        ]);
        if (!active) return;
        const availableWebsites = websiteResponse.data.filter(
          (website) => website.isActive,
        );
        setBlog(blogResponse.data);
        setWebsites(availableWebsites);
        const supportedWebsiteIds = new Set(
          availableWebsites.filter(websiteSupportsPublishing).map((website) => website.id),
        );
        const assignedIds = blogResponse.data.destinations
          .map((destination) => destination.websiteId)
          .filter((websiteId) => supportedWebsiteIds.has(websiteId));
        setSelectedWebsiteIds(
          assignedIds.length
            ? assignedIds
            : availableWebsites
                .filter(websiteSupportsPublishing)
                .map((website) => website.id),
        );
      } catch (loadError) {
        if (active) setError(errorMessage(loadError));
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadPreview();
    return () => {
      active = false;
    };
  }, [blogId]);

  const toggleWebsite = (websiteId: string) => {
    setSelectedWebsiteIds((selected) =>
      selected.includes(websiteId)
        ? selected.filter((id) => id !== websiteId)
        : [...selected, websiteId],
    );
  };

  const handlePublish = async () => {
    if (!blog || selectedWebsiteIds.length === 0) {
      setError("Select an active publishing destination first.");
      return;
    }

    const selectedWebsites = websites.filter((website) =>
      selectedWebsiteIds.includes(website.id),
    );
    const unsupportedWebsite = selectedWebsites.find(
      (website) => !websiteSupportsPublishing(website),
    );
    if (unsupportedWebsite) {
      setError(`${unsupportedWebsite.name} is not supported by the current publishing API.`);
      return;
    }

    setIsPublishing(true);
    setError(null);
    setMessage(null);
    try {
      let currentBlog = blog;
      for (const website of selectedWebsites) {
        let destination = currentBlog.destinations.find(
          (item) => item.websiteId === website.id,
        );
        if (!destination) {
          const created = await cmsRequest<CmsDestination>("destinations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ blogId: currentBlog.id, websiteId: website.id }),
          });
          destination = created.data;
          currentBlog = {
            ...currentBlog,
            destinations: [...currentBlog.destinations, destination],
          };
          setBlog(currentBlog);
        }

        if (destination.status === "PUBLISHED") continue;
        if (!["DRAFT", "SCHEDULED", "FAILED"].includes(destination.status)) {
          setMessage(
            `${website.name} is ${destinationLabel(destination)}. Waiting for the backend status.`,
          );
          continue;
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
        setMessage("Publish request accepted. Waiting for backend confirmation…");
      }

      for (let attempt = 0; attempt < 20; attempt += 1) {
        await sleep(1500);
        currentBlog = await refreshBlog();
        const selectedDestinations = currentBlog.destinations.filter((destination) =>
          selectedWebsiteIds.includes(destination.websiteId),
        );
        const failedDestination = selectedDestinations.find(
          (destination) => destination.status === "FAILED",
        );
        if (failedDestination) {
          throw new Error(
            failedDestination.lastError ||
              `Publishing to ${failedDestination.website.name} failed.`,
          );
        }
        if (
          selectedDestinations.length === selectedWebsiteIds.length &&
          selectedDestinations.every(
            (destination) => destination.status === "PUBLISHED",
          )
        ) {
          setMessage(
            "The backend marked this CMS destination PUBLISHED. Delivery to the public website is not confirmed.",
          );
          return;
        }
      }
      setMessage(
        "The publish request is still processing. The page will show the backend status when you refresh.",
      );
    } catch (publishError) {
      setError(errorMessage(publishError));
    } finally {
      setIsPublishing(false);
    }
  };

  if (isLoading) return <p role="status">Loading blog preview…</p>;

  if (!blog) {
    return (
      <div role="alert">
        <p>{error || "Blog not found."}</p>
        <button className="btn btn-outline" onClick={() => router.push("/dashboard/blogs")}>
          Back to blogs
        </button>
      </div>
    );
  }

  const primaryDestination = blog.destinations.find(
    (destination) =>
      destination.website.domain.toLowerCase().replace(/^www\./, "") === "obrive.com",
  );
  const imageUrl = blog.featuredImage?.url;
  const allSelectedPublished =
    selectedWebsiteIds.length > 0 &&
    selectedWebsiteIds.every((websiteId) =>
      blog.destinations.some(
        (destination) =>
          destination.websiteId === websiteId &&
          destination.status === "PUBLISHED",
      ),
    );

  return (
    <>
      <div className="editor-page-header">
        <div>
          <h1>Preview & publish</h1>
          <p>Review saved CMS content and confirm each website destination.</p>
        </div>
        <div className="welcome-actions">
          <button
            className="btn btn-outline"
            onClick={() => router.push(`/dashboard/create-blog?id=${blog.id}`)}
          >
            <ArrowLeft size={16} /> Back to editor
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" style={{ marginBottom: "16px", color: "#a33b32" }}>
          {error}
        </div>
      )}
      {message && (
        <div role="status" style={{ marginBottom: "16px", color: "#168c75" }}>
          {message}
        </div>
      )}

      <div className="preview-layout">
        <div className="preview-main">
          <div className="preview-toolbar">
            <div className="site-selector">
              <Globe size={14} /> Obrive.com <ChevronDown size={14} />
            </div>
            <div className="device-toggles">
              <Monitor size={16} className="active" />
              <Tablet size={16} />
              <Smartphone size={16} />
            </div>
            <span className="badge-draft">
              {primaryDestination ? destinationLabel(primaryDestination) : "Draft preview"}
            </span>
          </div>

          <article className="preview-article">
            <div className="preview-meta">
              {blog.category?.name || "Uncategorized"} <span>/</span>{" "}
              {blog.updatedAt ? new Date(blog.updatedAt).toLocaleDateString() : ""}
            </div>
            <h1 className="preview-title">{blog.title}</h1>
            {blog.excerpt && <p className="preview-excerpt">{blog.excerpt}</p>}
            <div className="preview-author">
              <strong>User {blog.author.id}</strong> ·{" "}
              {primaryDestination?.publishedAt
                ? `Published ${new Date(primaryDestination.publishedAt).toLocaleString()}`
                : "Publication date shown after publishing"}
            </div>
            {imageUrl && (
              <div
                className="preview-image"
                role="img"
                aria-label={blog.featuredImage?.altText || blog.title}
                style={{
                  backgroundImage: `url("${imageUrl.replace(/"/g, "%22")}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
            )}
            <CmsRichContent content={blog.content} className="preview-body" />
          </article>
        </div>

        <aside className="publish-panel">
          <div className="publish-header">
            <h2>Publish review</h2>
            <X size={18} />
          </div>

          <div className="review-status">
            <CheckCircle2 size={20} />
            <div>
              <h4>Saved blog</h4>
              <p>Blog status: {blog.status}</p>
            </div>
          </div>

          <div className="section-title-row">
            Publishing destinations <span>{selectedWebsiteIds.length} selected</span>
          </div>
          <div className="dest-list">
            {websites.map((website) => {
              const destination = blog.destinations.find(
                (item) => item.websiteId === website.id,
              );
              const supported = websiteSupportsPublishing(website);
              return (
                <label
                  className={`dest-item ${selectedWebsiteIds.includes(website.id) ? "selected" : ""}`}
                  key={website.id}
                >
                  <div className="dest-left">
                    <input
                      type="checkbox"
                      className="custom-checkbox"
                      checked={selectedWebsiteIds.includes(website.id)}
                      disabled={!supported || isPublishing}
                      onChange={() => toggleWebsite(website.id)}
                    />
                    <div>
                      <h4>{website.name}</h4>
                      <p>
                        {destination
                          ? destinationLabel(destination)
                          : supported
                            ? "Available · not assigned"
                            : "Publishing not supported"}
                      </p>
                      {destination?.lastError && (
                        <p role="alert">{destination.lastError}</p>
                      )}
                    </div>
                  </div>
                  {destination?.status === "PUBLISHED" && (
                    <CheckCircle2 size={16} className="text-[#168c75]" />
                  )}
                </label>
              );
            })}
            {websites.length === 0 && <p>No active website destinations are available.</p>}
          </div>

          <div className="section-title-row">Preflight checklist</div>
          <div className="checklist">
            <div className="checklist-item">
              {blog.title.trim() ? <Check size={14} /> : <X size={14} />} Blog title
            </div>
            <div className="checklist-item">
              {blog.excerpt ? <Check size={14} /> : <X size={14} />} Excerpt
            </div>
            <div className="checklist-item">
              {imageUrl ? <Check size={14} /> : <X size={14} />} Featured image
            </div>
            <div className="checklist-item">
              {selectedWebsiteIds.length ? <Check size={14} /> : <X size={14} />} Destination selected
            </div>
          </div>

          {primaryDestination?.publishedUrl && (
            <p>
              Public URL:{" "}
              <a href={primaryDestination.publishedUrl} target="_blank" rel="noreferrer">
                {primaryDestination.publishedUrl}
              </a>
            </p>
          )}

          <p className="helper-text">
            The backend worker updates the CMS destination status only; it does not deliver
            content to the public website. Public-site publishing needs an approved backend contract.
          </p>

          <button
            className="btn btn-mint btn-block"
            onClick={() => void handlePublish()}
            disabled={isPublishing || allSelectedPublished || selectedWebsiteIds.length === 0}
          >
            {isPublishing ? <Loader2 size={16} className="animate-spin" /> : <Globe size={16} />}
            {isPublishing
              ? "Waiting for backend…"
              : allSelectedPublished
                ? "Published in CMS"
                : "Publish now"}
          </button>
          <button
            className="btn btn-outline btn-block"
            type="button"
            onClick={() => void refreshBlog().catch((refreshError) => setError(errorMessage(refreshError)))}
            disabled={isPublishing}
          >
            Refresh status
          </button>
        </aside>
      </div>
    </>
  );
}
