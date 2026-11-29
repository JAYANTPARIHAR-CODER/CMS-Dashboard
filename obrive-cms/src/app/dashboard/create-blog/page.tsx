
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import TipTapEditor from "@/components/editor/TipTapEditor";
import {
  Save,
  Eye,
  Send,
  Edit2,
  Image as ImageIcon,
  Link as LinkIcon,
  Loader2,
  X,
} from "lucide-react";

type Media = {
  id: string;
  fileName?: string;
  originalName?: string;
  url: string;
  altText?: string;
};

type Website = {
  id: string;
  name: string;
  domain: string;
  baseUrl?: string;
  platform?: string;
  isActive: boolean;
};

type Destination = {
  id: string;
  blogId: string;
  websiteId: string;
  status: string;
  scheduledAt: string | null;
  publishedAt?: string | null;
  lastError?: string | null;
  website?: Website | null;
};

type Blog = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  content: Record<string, any>;
  featuredImageId?: string | null;
  featuredImage?: Media | null;
  destinations?: Destination[];
};

type ApiResult<T> = {
  success?: boolean;
  data?: T;
  message?: string;
};

const EMPTY_DOCUMENT = {
  type: "doc",
  content: [{ type: "paragraph" }],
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

async function readJson<T>(response: Response): Promise<T> {
  const text = await response.text();

  if (!text.trim()) {
    throw new Error(`Empty server response (${response.status}).`);
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("The server returned an invalid JSON response.");
  }
}

function getUtcDateInputValue(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getUtcDatePart(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getUtcTimePart(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
}

function supportsImmediatePublishing(website?: Website | null) {
  if (!website) return false;
  const domain = website.domain
    .trim()
    .replace(/^https?:\/\//i, "")
    .split(/[/?#]/, 1)[0]
    .replace(/^www\./i, "")
    .toLowerCase();
  return domain === "obrive.com";
}

function destinationIsProcessing(destination: Destination) {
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
  const publishLockRef = useRef(false);

  const [blogId, setBlogId] = useState<string | null>(null);
  const [loadingBlog, setLoadingBlog] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");

  const [contentDocument, setContentDocument] =
    useState<Record<string, any>>(EMPTY_DOCUMENT);

  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [altText, setAltText] = useState("");

  const [media, setMedia] = useState<Media[]>([]);
  const [selectedImage, setSelectedImage] = useState<Media | null>(null);
  const [showMedia, setShowMedia] = useState(false);

  const [websites, setWebsites] = useState<Website[]>([]);
  const [selectedWebsiteIds, setSelectedWebsiteIds] = useState<string[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loadingWebsites, setLoadingWebsites] = useState(true);
  const [scheduleInputs, setScheduleInputs] = useState<
    Record<string, { date: string; time: string }>
  >({});
  const [schedulingId, setSchedulingId] = useState<string | null>(null);

  const [loadingMedia, setLoadingMedia] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [statusRefreshRequired, setStatusRefreshRequired] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isEditing = Boolean(blogId);

  const generatedSlug = useMemo(
    () =>
      title
        .toLowerCase()
        .normalize("NFKD")
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, ""),
    [title]
  );

  const contentText = useMemo(
    () => extractText(contentDocument),
    [contentDocument]
  );

  const wordCount = contentText.trim()
    ? contentText.trim().split(/\s+/).length
    : 0;

  const readTime = Math.max(1, Math.ceil(wordCount / 200));
  const selectedWebsites = selectedWebsiteIds
    .map((websiteId) => websites.find((website) => website.id === websiteId))
    .filter((website): website is Website => Boolean(website));
  const selectedDestinations = selectedWebsiteIds
    .map((websiteId) =>
      destinations.find((destination) => destination.websiteId === websiteId)
    )
    .filter((destination): destination is Destination => Boolean(destination));
  const unsupportedWebsiteSelected = selectedWebsites.some(
    (website) => !supportsImmediatePublishing(website)
  );
  const allSelectedDestinationsPublished =
    selectedWebsiteIds.length > 0 &&
    selectedDestinations.length === selectedWebsiteIds.length &&
    selectedDestinations.every(
      (destination) => destination.status === "PUBLISHED"
    );
  const destinationProcessing = selectedDestinations.some(
    destinationIsProcessing
  );
  const publishDisabled =
    loadingBlog ||
    loadingWebsites ||
    saving ||
    publishing ||
    Boolean(schedulingId) ||
    statusRefreshRequired ||
    !title.trim() ||
    !contentText.trim() ||
    selectedWebsiteIds.length === 0 ||
    selectedWebsites.length !== selectedWebsiteIds.length ||
    unsupportedWebsiteSelected ||
    allSelectedDestinationsPublished ||
    destinationProcessing;

  const publishDisabledReason = selectedWebsiteIds.length === 0
        ? "Select at least one website destination."
        : unsupportedWebsiteSelected
          ? "Immediate publishing is currently available only for Obrive.com."
          : allSelectedDestinationsPublished
            ? "All selected destinations are already published in the CMS."
            : destinationProcessing
              ? "A selected destination is already processing."
              : statusRefreshRequired
                ? "Refresh the page to verify the latest publishing status."
                : "";

  // Read blogId from URL for edit mode.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("blogId");

    if (id) setBlogId(id);
  }, []);

  // Automatically generate slug for new blogs.
  useEffect(() => {
    if (!isEditing) setSlug(generatedSlug);
  }, [generatedSlug, isEditing]);

  // Load an existing blog.
  useEffect(() => {
    if (!blogId) return;

    let cancelled = false;

    async function loadBlog() {
      setLoadingBlog(true);
      setError("");

      try {
        const response = await fetch(`/api/cms/blogs/${blogId}`, {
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

        setContentDocument(
          blog.content && typeof blog.content === "object"
            ? blog.content
            : EMPTY_DOCUMENT
        );

        if (blog.featuredImage) {
          setSelectedImage(blog.featuredImage);
          setAltText(blog.featuredImage.altText || "");
        }

        const existingDestinations = blog.destinations || [];

        setDestinations(existingDestinations);

        setSelectedWebsiteIds(
          existingDestinations.map(
            (destination) => destination.websiteId
          )
        );
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load blog."
          );
        }
      } finally {
        if (!cancelled) setLoadingBlog(false);
      }
    }

    loadBlog();

    return () => {
      cancelled = true;
    };
  }, [blogId]);

  // Load Media Library.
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
          throw new Error(result.message || "Unable to load media.");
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

  useEffect(() => {
    let cancelled = false;

    async function loadWebsites() {
      try {
        const response = await fetch("/api/cms/websites", {
          credentials: "include",
          cache: "no-store",
        });
        const result = await readJson<ApiResult<Website[]>>(response);

        if (!response.ok || !Array.isArray(result.data)) {
          throw new Error(result.message || "Unable to load websites.");
        }

        if (!cancelled) {
          setWebsites(
            result.data.filter(
              (website) =>
                website.isActive &&
                supportsImmediatePublishing(website)
            )
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load websites."
          );
        }
      } finally {
        if (!cancelled) setLoadingWebsites(false);
      }
    }

    loadWebsites();
    return () => {
      cancelled = true;
    };
  }, []);

  // Create or update a draft. Returns its database ID.
  async function saveDraft(): Promise<string | null> {
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Please enter a blog title.");
      return null;
    }

    if (!contentText.trim()) {
      setError("Please enter some blog content.");
      return null;
    }

    setSaving(true);

    try {
      if (selectedImage && altText !== (selectedImage.altText || "")) {
        const altTextResponse = await fetch(
          `/api/cms/media/${encodeURIComponent(selectedImage.id)}/alt-text`,
          {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ altText }),
          }
        );
        const altTextResult = await readJson<ApiResult<Media>>(altTextResponse);

        if (!altTextResponse.ok || altTextResult.success === false) {
          throw new Error(
            altTextResult.message || "Unable to save the featured image alt text."
          );
        }

        setSelectedImage({ ...selectedImage, altText });
        setMedia((previous) =>
          previous.map((item) =>
            item.id === selectedImage.id ? { ...item, altText } : item
          )
        );
      }

      const payload = {
        title: title.trim(),
        slug: slug.trim() || generatedSlug,
        excerpt: excerpt.trim(),
        content: contentDocument,
        featuredImageId: selectedImage?.id || null,
      };

      const response = await fetch(
        isEditing ? `/api/cms/blogs/${blogId}` : "/api/cms/blogs",
        {
          method: isEditing ? "PATCH" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const result = await readJson<ApiResult<Blog>>(response);

      if (!response.ok || result.success === false) {
        throw new Error(
          `${result.message || "Unable to save the blog."} (HTTP ${response.status})`
        );
      }

      const savedId = result.data?.id || blogId;

      if (!savedId) {
        throw new Error("The server saved the blog but did not return its ID.");
      }

      setBlogId(savedId);

      // Identify websites that do not already have a destination.
      const latestDestinations = result.data?.destinations || destinations;
      setDestinations(latestDestinations);
      const existingWebsiteIds = new Set(
        latestDestinations.map((destination) => destination.websiteId)
      );

      const newWebsiteIds = selectedWebsiteIds.filter(
        (websiteId) => !existingWebsiteIds.has(websiteId)
      );

      // Create destinations one by one.
      for (const websiteId of newWebsiteIds) {
        const destinationResponse = await fetch(
          "/api/cms/destinations",
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              blogId: savedId,
              websiteId,
            }),
          }
        );

        const destinationResult =
          await readJson<ApiResult<Destination>>(destinationResponse);

        if (!destinationResponse.ok || !destinationResult.data) {
          throw new Error(
            `${destinationResult.message ||
              `Unable to create destination for ${
                websites.find((website) => website.id === websiteId)?.name ||
                "selected website"
              }.`} (HTTP ${destinationResponse.status})`
          );
        }

        setDestinations((previous) => {
          if (
            previous.some(
              (destination) => destination.websiteId === websiteId
            )
          ) {
            return previous;
          }

          return [...previous, destinationResult.data!];
        });
      }

      setSuccess("Blog and website destinations saved successfully.");

      return savedId;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      console.error("[CMS Blog Save] Request failed", {
        blogId,
        message,
      });
      setError(message);
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishNow() {
    if (publishLockRef.current || publishDisabled) return;

    const destinationsToPublish = selectedWebsites;
    const confirmed = window.confirm(
      `Publish "${title.trim()}" now to ${destinationsToPublish
        .map((website) => website.name)
        .join(", ")}?\n\nThis confirms CMS publishing only. It does not confirm delivery to the public Obrive.com website.`
    );

    if (!confirmed) return;

    publishLockRef.current = true;
    setPublishing(true);
    setError("");
    setSuccess("Submitting the selected destination(s) for CMS publishing...");

    async function fetchLatestBlog(id: string) {
      const response = await fetch(
        `/api/cms/blogs/${encodeURIComponent(id)}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );
      const result = await readJson<ApiResult<Blog>>(response);

      if (!response.ok || !result.data) {
        throw new Error(result.message || "Unable to refresh blog status.");
      }

      return result.data;
    }

    try {
      const savedId = await saveDraft();
      // saveDraft owns the validation and backend error shown to the editor.
      // Returning here preserves that message instead of replacing it with a
      // generic Publish Now error.
      if (!savedId) return;

      let latestBlog = await fetchLatestBlog(savedId);
      let targetDestinations = latestBlog.destinations || [];

      for (const website of destinationsToPublish) {
        let destination = targetDestinations.find(
          (item) => item.websiteId === website.id
        );

        if (!destination) {
          const createResponse = await fetch("/api/cms/destinations", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ blogId: savedId, websiteId: website.id }),
          });
          const createResult =
            await readJson<ApiResult<Destination>>(createResponse);

          if (!createResponse.ok || !createResult.data) {
            throw new Error(
            `${createResult.message ||
              `Unable to prepare the ${website.name} destination.`} (HTTP ${createResponse.status})`
            );
          }

          destination = createResult.data;
          targetDestinations = [...targetDestinations, destination];
        }

        if (!supportsImmediatePublishing(website)) {
          throw new Error(
            `Immediate publishing is not supported for ${website.name}.`
          );
        }

        if (
          destination.status === "PUBLISHED" ||
          destinationIsProcessing(destination)
        ) {
          continue;
        }

        if (!["DRAFT", "FAILED", "SCHEDULED"].includes(destination.status)) {
          throw new Error(
            `${website.name} cannot be published from its current status (${destination.status}).`
          );
        }

        const publishResponse = await fetch(
          `/api/cms/destinations/${encodeURIComponent(destination.id)}/publish`,
          {
            method: "POST",
            credentials: "include",
            cache: "no-store",
          }
        );
        const publishResult =
          await readJson<ApiResult<Destination>>(publishResponse);

        if (!publishResponse.ok || publishResult.success === false) {
          throw new Error(
            `${publishResult.message ||
              `Unable to submit ${website.name} for publishing.`} (HTTP ${publishResponse.status})`
          );
        }
      }

      const deadline = Date.now() + 45_000;

      while (Date.now() < deadline) {
        latestBlog = await fetchLatestBlog(savedId);
        targetDestinations = latestBlog.destinations || [];
        setDestinations(targetDestinations);

        const currentTargets = destinationsToPublish
          .map((website) =>
            targetDestinations.find(
              (destination) => destination.websiteId === website.id
            )
          )
          .filter(
            (destination): destination is Destination => Boolean(destination)
          );

        const failedDestination = currentTargets.find(
          (destination) => destination.status === "FAILED"
        );

        if (failedDestination) {
          throw new Error(
            `${failedDestination.website?.name || "Destination"}: ${
              failedDestination.lastError || "Publishing failed."
            }`
          );
        }

        if (
          currentTargets.length === destinationsToPublish.length &&
          currentTargets.every(
            (destination) => destination.status === "PUBLISHED"
          )
        ) {
          setSuccess(
            "The backend confirms CMS publishing succeeded. Public website delivery is not confirmed."
          );
          return;
        }

        await wait(1500);
      }

      throw new Error(
        "Publishing is still processing. The latest status is shown under Target websites; refresh later to check again."
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to publish this blog.";
      console.error("[CMS Publish] Request failed", {
        blogId,
        message,
      });

      try {
        const latestBlog = blogId ? await fetchLatestBlog(blogId) : null;
        const latestDestinations = latestBlog?.destinations || [];
        setDestinations(latestDestinations);

        const latestTargets = destinationsToPublish
          .map((website) =>
            latestDestinations.find(
              (destination) => destination.websiteId === website.id
            )
          )
          .filter(
            (destination): destination is Destination => Boolean(destination)
          );

        if (
          latestTargets.length === destinationsToPublish.length &&
          latestTargets.length > 0 &&
          latestTargets.every(
            (destination) => destination.status === "PUBLISHED"
          )
        ) {
          setError("");
          setSuccess(
            "The backend confirms CMS publishing succeeded. Public website delivery is not confirmed."
          );
          return;
        }
      } catch {
        setStatusRefreshRequired(true);
        setError(
          `${message} The latest status could not be refreshed; reload this page before retrying.`
        );
        return;
      }

      setError(message);
      setSuccess("");
    } finally {
      publishLockRef.current = false;
      setPublishing(false);
    }
  }

  // Schedule one existing website destination.
  async function handleScheduleDestination(destination: Destination) {
    setError("");
    setSuccess("");

    const input = scheduleInputs[destination.id];

    if (!input?.date || !input?.time) {
      setError("Please select both a publishing date and time.");
      return;
    }

    // Scheduling fields use UTC, matching Scheduled Posts and the calendar.
    const scheduledDate = new Date(`${input.date}T${input.time}:00Z`);

    if (Number.isNaN(scheduledDate.getTime())) {
      setError("Please enter a valid publishing date and time.");
      return;
    }

    if (scheduledDate.getTime() <= Date.now()) {
      setError("Please select a future date and time.");
      return;
    }

    setSchedulingId(destination.id);

    try {
      const response = await fetch(
        `/api/cms/destinations/${encodeURIComponent(destination.id)}/schedule`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            scheduledAt: scheduledDate.toISOString(),
          }),
        }
      );

      const result = await readJson<ApiResult<Destination>>(response);

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to schedule this website destination."
        );
      }

      // Update local state after the backend confirms scheduling.
      setDestinations((previous) =>
        previous.map((item) =>
          item.id === destination.id
            ? {
                ...item,
                ...(result.data || {}),
                status: result.data?.status || "SCHEDULED",
                scheduledAt:
                  result.data?.scheduledAt || scheduledDate.toISOString(),
              }
            : item
        )
      );

      setSuccess(
        `Publishing scheduled for ${
          destination.website?.name || "this website"
        }.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to schedule this destination."
      );
    } finally {
      setSchedulingId(null);
    }
  }

  // Change the publishing date/time of an already scheduled destination.
  async function handleRescheduleDestination(destination: Destination) {
    setError("");
    setSuccess("");

    const input = scheduleInputs[destination.id];
    const date = input?.date || getUtcDatePart(destination.scheduledAt);
    const time = input?.time || getUtcTimePart(destination.scheduledAt);

    if (!date || !time) {
      setError("Please select both a new publishing date and time.");
      return;
    }

    const scheduledDate = new Date(`${date}T${time}:00Z`);

    if (Number.isNaN(scheduledDate.getTime())) {
      setError("Please enter a valid publishing date and time.");
      return;
    }

    if (scheduledDate.getTime() <= Date.now()) {
      setError("Please select a future date and time.");
      return;
    }

    setSchedulingId(destination.id);

    try {
      const response = await fetch(
        `/api/cms/destinations/${encodeURIComponent(destination.id)}/reschedule`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            scheduledAt: scheduledDate.toISOString(),
          }),
        }
      );

      const result = await readJson<ApiResult<Destination>>(response);

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to reschedule this destination."
        );
      }

      setDestinations((previous) =>
        previous.map((item) =>
          item.id === destination.id
            ? {
                ...item,
                ...(result.data || {}),
                status: result.data?.status || "SCHEDULED",
                scheduledAt:
                  result.data?.scheduledAt || scheduledDate.toISOString(),
              }
            : item
        )
      );

      setScheduleInputs((previous) => ({
        ...previous,
        [destination.id]: {
          date: getUtcDatePart(
            result.data?.scheduledAt || scheduledDate.toISOString()
          ),
          time: getUtcTimePart(
            result.data?.scheduledAt || scheduledDate.toISOString()
          ),
        },
      }));

      setSuccess(
        `Publishing rescheduled for ${
          destination.website?.name || "this website"
        }.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reschedule this destination."
      );
    } finally {
      setSchedulingId(null);
    }
  }

  // Cancel a scheduled delivery and return its destination to DRAFT.
  async function handleCancelSchedule(destination: Destination) {
    const confirmed = window.confirm(
      `Cancel the scheduled delivery for ${
        destination.website?.name || "this website"
      }?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setSchedulingId(destination.id);

    try {
      const response = await fetch(
        `/api/cms/destinations/${encodeURIComponent(destination.id)}/cancel`,
        {
          method: "POST",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await readJson<ApiResult<Destination>>(response);

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to cancel this scheduled destination."
        );
      }

      setDestinations((previous) =>
        previous.map((item) =>
          item.id === destination.id
            ? {
                ...item,
                ...(result.data || {}),
                status: result.data?.status || "DRAFT",
                scheduledAt: result.data?.scheduledAt ?? null,
              }
            : item
        )
      );

      setScheduleInputs((previous) => ({
        ...previous,
        [destination.id]: { date: "", time: "" },
      }));

      setSuccess(
        `Scheduled delivery cancelled for ${
          destination.website?.name || "this website"
        }. The destination is now a draft.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to cancel this scheduled destination."
      );
    } finally {
      setSchedulingId(null);
    }
  }

  async function handleSaveDraft() {
    const id = await saveDraft();

    if (id) {
      setTimeout(() => {
        router.push("/dashboard/blogs");
        router.refresh();
      }, 500);
    }
  }

  // Preview unsaved editor state; saving is never required.
  function handlePreview() {
    if (!title.trim()) {
      setError("Please enter a blog title before previewing.");
      return;
    }

    sessionStorage.setItem(
      "obrive-cms-blog-preview",
      JSON.stringify({
        id: blogId,
        title,
        slug: slug || generatedSlug,
        excerpt,
        content: contentDocument,
        featuredImage: selectedImage,
        altText,
      })
    );
    router.push("/dashboard/create-blog/preview");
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
            onClick={handleSaveDraft}
            disabled={saving}
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save draft"}
          </button>

          <button
            className="btn btn-outline"
            onClick={handlePreview}
            disabled={saving}
          >
            <Eye size={16} /> Preview
          </button>

          <button
            className="btn btn-mint"
            onClick={handleSaveDraft}
            disabled={saving}
          >
            <Send size={16} />
            {saving
              ? "Saving..."
              : isEditing
                ? "Save changes"
                : "Save and continue"}
          </button>

          <button
            className="btn btn-mint"
            onClick={handlePublishNow}
            disabled={publishDisabled}
            title={publishDisabledReason || "Publish the saved blog now"}
          >
            {publishing || destinationProcessing ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
            {publishing
              ? "Publishing..."
              : destinationProcessing
                ? "Processing..."
                : allSelectedDestinationsPublished
                  ? "Published"
                  : "Publish Now"}
          </button>
        </div>
      </div>

      {publishDisabledReason && (
        <p className="mb-4 text-xs text-muted-foreground" role="status">
          {publishDisabledReason}
        </p>
      )}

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
          {/* Article details */}
          <div className="editor-card">
            <h3 className="michroma">
              ARTICLE DETAILS
              <span className="badge-draft">Draft · not live</span>
            </h3>

            <input
              type="text"
              className="input-title"
              placeholder="Enter your blog title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setIsDirty(true);
              }}
            />

            <div className="slug-row">
              <LinkIcon size={12} />
              <span>/blog/</span>

              <input
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setIsDirty(true);
                }}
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
              onChange={(e) => {
                setExcerpt(e.target.value);
                setIsDirty(true);
              }}
            />
          </div>

          {/* Tiptap editor */}
          <div className="editor-card" style={{ padding: 0 }}>
            <div className="rich-text-toolbar">
              <span className="toolbar-select">Article content</span>
            </div>

            <div className="rich-text-content">
              <TipTapEditor
                content={contentDocument}
                onChange={(document) => {
                  setContentDocument(document);
                  setIsDirty(true);
                }}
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

          {/* SEO preview */}
          <div className="editor-card">
            <h3>Search engine preview</h3>

            <div className="seo-inputs">
              <div className="seo-input-group">
                <label>SEO title · {seoTitle.length} / 60</label>
                <input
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
              SEO fields are preview-only; the current blog API does not save
              SEO metadata.
            </p>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="editor-sidebar">
          {/* Featured image */}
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
                  onClick={() => {
                    setSelectedImage(null);
                    setAltText("");
                    setIsDirty(true);
                  }}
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

          {/* Organization */}
          <div className="editor-card">
            <h3 className="microgramma">Organization</h3>

            <p className="text-sm text-muted-foreground">
              The backend currently assigns the logged-in user as the author.
            </p>

            <div className="org-row mt-4">
              <label>Category</label>
              <span className="text-sm text-muted-foreground">
                Category selection is not connected yet.
              </span>
            </div>

            <div className="mt-4">
              <label className="excerpt-label">Tags</label>
              <p className="text-sm text-muted-foreground">
                Tag selection is not connected yet.
              </p>
            </div>
          </div>

          {/* Target websites */}
          <div className="editor-card">
            <h3 className="microgramma">Target websites</h3>

            <p className="text-sm text-muted-foreground mt-2">
              Select the websites where this blog should be available.
              Your selection will be saved when you click Save draft.
            </p>

            {loadingWebsites ? (
              <p className="mt-4 text-sm">Loading websites...</p>
            ) : websites.length === 0 ? (
              <p className="mt-4 text-sm text-amber-700">
                No active websites are available.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {websites.map((website) => {
                  const isSelected = selectedWebsiteIds.includes(website.id);

                  const existingDestination = destinations.find(
                    (destination) => destination.websiteId === website.id
                  );

                  const input = existingDestination
                    ? scheduleInputs[existingDestination.id]
                    : undefined;

                  const isScheduling =
                    schedulingId === existingDestination?.id;

                  return (
                    <div
                      key={website.id}
                      className="rounded-lg border p-3"
                    >
                      <label className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={Boolean(existingDestination) || saving}
                            onChange={(event) => {
                              setSelectedWebsiteIds((previous) =>
                                event.target.checked
                                  ? [...previous, website.id]
                                  : previous.filter((id) => id !== website.id)
                              );
                            }}
                          />

                          <div>
                            <p className="text-sm font-medium">
                              {website.domain}
                            </p>

                            {website.name.toLowerCase() !== website.domain.toLowerCase() && (
                              <p className="text-xs text-muted-foreground">
                                {website.name}
                              </p>
                            )}
                          </div>
                        </div>

                        {existingDestination ? (
                          <span className="text-xs font-medium text-green-700">
                            Linked · {existingDestination.status}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Available
                          </span>
                        )}
                      </label>

                      {existingDestination && (
                        <div className="mt-4 border-t pt-4">
                          {existingDestination.status === "SCHEDULED" ? (
                            <div className="space-y-3">
                              <p className="text-sm font-medium text-green-700">
                                This destination is scheduled.
                              </p>

                              <p className="text-xs text-muted-foreground">
                                Currently scheduled for:{" "}
                                {existingDestination.scheduledAt
                                  ? `${new Date(
                                      existingDestination.scheduledAt
                                    ).toLocaleString("en-IN", { timeZone: "UTC" })} UTC`
                                  : "Time not available"}
                              </p>

                              <p className="text-sm font-medium">
                                Change publishing date and time
                              </p>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label
                                    className="mb-1 block text-xs"
                                    htmlFor={`reschedule-date-${existingDestination.id}`}
                                  >
                                    New date
                                  </label>

                                  <input
                                    id={`reschedule-date-${existingDestination.id}`}
                                    type="date"
                                    className="w-full rounded-lg border p-2 text-sm"
                                    min={getUtcDateInputValue()}
                                    value={
                                      input?.date ||
                                      getUtcDatePart(existingDestination.scheduledAt)
                                    }
                                    disabled={Boolean(schedulingId) || saving}
                                    onChange={(event) =>
                                      setScheduleInputs((previous) => ({
                                        ...previous,
                                        [existingDestination.id]: {
                                          date: event.target.value,
                                          time:
                                            previous[existingDestination.id]?.time ||
                                            getUtcTimePart(existingDestination.scheduledAt),
                                        },
                                      }))
                                    }
                                  />
                                </div>

                                <div>
                                  <label
                                    className="mb-1 block text-xs"
                                    htmlFor={`reschedule-time-${existingDestination.id}`}
                                  >
                                    New time
                                  </label>

                                  <input
                                    id={`reschedule-time-${existingDestination.id}`}
                                    type="time"
                                    className="w-full rounded-lg border p-2 text-sm"
                                    value={
                                      input?.time ||
                                      getUtcTimePart(existingDestination.scheduledAt)
                                    }
                                    disabled={Boolean(schedulingId) || saving}
                                    onChange={(event) =>
                                      setScheduleInputs((previous) => ({
                                        ...previous,
                                        [existingDestination.id]: {
                                          date:
                                            previous[existingDestination.id]?.date ||
                                            getUtcDatePart(existingDestination.scheduledAt),
                                          time: event.target.value,
                                        },
                                      }))
                                    }
                                  />
                                </div>
                              </div>

                              <button
                                type="button"
                                className="btn btn-mint w-full"
                                disabled={Boolean(schedulingId) || saving}
                                onClick={() =>
                                  handleRescheduleDestination(existingDestination)
                                }
                              >
                                <Send size={14} />
                                {isScheduling ? "Updating schedule..." : "Reschedule"}
                              </button>

                              <button
                                type="button"
                                className="w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                                disabled={Boolean(schedulingId) || saving}
                                onClick={() =>
                                  handleCancelSchedule(existingDestination)
                                }
                              >
                                {isScheduling ? "Processing..." : "Cancel schedule"}
                              </button>
                            </div>
                          ) : existingDestination.status === "PUBLISHED" ? (
                            <p className="text-sm text-green-700">
                              This destination has already been published.
                            </p>
                          ) : (
                            <>
                              <p className="mb-3 text-sm font-medium">
                                Schedule publishing
                              </p>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label
                                    className="mb-1 block text-xs"
                                    htmlFor={`schedule-date-${existingDestination.id}`}
                                  >
                                    Publishing date (UTC)
                                  </label>

                                  <input
                                    id={`schedule-date-${existingDestination.id}`}
                                    type="date"
                                    className="w-full rounded-lg border p-2 text-sm"
                                    min={getUtcDateInputValue()}
                                    value={input?.date || ""}
                                    disabled={Boolean(schedulingId) || saving}
                                    onChange={(event) =>
                                      setScheduleInputs((previous) => ({
                                        ...previous,
                                        [existingDestination.id]: {
                                          date: event.target.value,
                                          time:
                                            previous[existingDestination.id]
                                              ?.time || "",
                                        },
                                      }))
                                    }
                                  />
                                </div>

                                <div>
                                  <label
                                    className="mb-1 block text-xs"
                                    htmlFor={`schedule-time-${existingDestination.id}`}
                                  >
                                    Publishing time (UTC)
                                  </label>

                                  <input
                                    id={`schedule-time-${existingDestination.id}`}
                                    type="time"
                                    className="w-full rounded-lg border p-2 text-sm"
                                    value={input?.time || ""}
                                    disabled={Boolean(schedulingId) || saving}
                                    onChange={(event) =>
                                      setScheduleInputs((previous) => ({
                                        ...previous,
                                        [existingDestination.id]: {
                                          date:
                                            previous[existingDestination.id]
                                              ?.date || "",
                                          time: event.target.value,
                                        },
                                      }))
                                    }
                                  />
                                </div>
                              </div>

                              <button
                                type="button"
                                className="btn btn-mint mt-3 w-full"
                                disabled={Boolean(schedulingId) || saving}
                                onClick={() =>
                                  handleScheduleDestination(existingDestination)
                                }
                              >
                                <Send size={14} />

                                {isScheduling
                                  ? "Scheduling..."
                                  : "Schedule publishing"}
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <p className="mt-3 text-xs text-muted-foreground">
              Save the blog first to create its website destinations.
              Scheduling is managed separately for each website. Existing
              destinations cannot be removed from this editor.
            </p>
          </div>
        </div>
      </div>

      {/* Media library modal */}
      {showMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                Choose featured image
              </h2>

              <button onClick={() => setShowMedia(false)} aria-label="Close">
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
                      setIsDirty(true);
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
