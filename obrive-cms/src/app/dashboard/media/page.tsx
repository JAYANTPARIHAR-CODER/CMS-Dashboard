
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  FolderPlus,
  Upload,
  Search,
  Globe,
  Grid,
  List,
  MoreHorizontal,
  Link as LinkIcon,
  RefreshCw,
  Check,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Loader2,
  X,
  Trash2,
} from "lucide-react";

type MediaAsset = {
  id: string;
  fileName?: string;
  originalName: string;
  url?: string | null;
  storageKey?: string;
  provider?: string;
  mimeType: string;
  sizeBytes: number;
  altText: string | null;
  width: number | null;
  height: number | null;
  uploadedBy?: number;
  createdAt: string;

  uploader?: {
    id?: number;
    name?: string;
    email?: string;
  };

  website?: string;

  websites?: Array<
    string | {
      name?: string;
    }
  >;
};

type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

function isMediaAsset(value: unknown): value is MediaAsset {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string"
  );
}

function MediaPreviewImage({
  src,
  alt,
  className = "",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const source = typeof src === "string" ? src.trim() : "";
  const [failedSource, setFailedSource] = useState("");

  if (!source || failedSource === source) {
    return (
      <div
        className={`media-image-placeholder ${className}`.trim()}
        role="img"
        aria-label={`${alt || "Media"} preview unavailable`}
      >
        <ImageIcon size={28} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={source}
      alt={alt}
      className={className}
      onError={() => setFailedSource(source)}
    />
  );
}

function formatBytes(bytes: number) {
  if (!bytes) return "0 KB";

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(date: string) {
  if (!date) return "Unknown date";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getAssetWebsites(asset: MediaAsset): string[] {
  const names: string[] = [];

  if (asset.website) {
    names.push(asset.website);
  }

  if (Array.isArray(asset.websites)) {
    asset.websites.forEach((website) => {
      if (typeof website === "string") {
        names.push(website);
      } else if (website?.name) {
        names.push(website.name);
      }
    });
  }

  return [...new Set(names)];
}

export default function MediaLibraryPage() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(
    null
  );

  // Search and filters
  const [search, setSearch] = useState("");
  const [fileType, setFileType] = useState("images");
  const [websiteFilter, setWebsiteFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Pagination
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 100,
    totalPages: 1,
  });

  // UI states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [altText, setAltText] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedAsset = useMemo(() => {
    return (
      assets.find((asset) => asset.id === selectedAssetId) ?? null
    );
  }, [assets, selectedAssetId]);
  const selectedAssetUrl =
    typeof selectedAsset?.url === "string"
      ? selectedAsset.url.trim()
      : "";

  // Fetch media from backend
  const fetchAssets = useCallback(async (requestedPage = 1) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/cms/media?page=${requestedPage}&limit=100`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to load media."
        );
      }

      const mediaRecords: unknown[] = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.data?.media)
          ? result.data.media
          : [];
      const mediaList = mediaRecords.filter(isMediaAsset);

      setAssets(mediaList);

      const pageInfo =
        result.pagination || result.data?.pagination;

      setPagination({
        total: Number(pageInfo?.total ?? mediaList.length),
        page: Number(pageInfo?.page ?? requestedPage),
        limit: Number(pageInfo?.limit ?? 100),
        totalPages: Number(pageInfo?.totalPages ?? 1),
      });

      setPage(requestedPage);

      setSelectedAssetId((currentId) => {
        if (
          currentId &&
          mediaList.some((asset) => asset.id === currentId)
        ) {
          return currentId;
        }

        return mediaList[0]?.id ?? null;
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load media."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssets(1);
  }, [fetchAssets]);

  // Update alt text when selected asset changes
  useEffect(() => {
    setAltText(selectedAsset?.altText || "");
  }, [selectedAsset]);

  // Website options are derived from actual asset associations.
  const websiteOptions = useMemo(() => {
    return [
      ...new Set(
        assets.flatMap((asset) => getAssetWebsites(asset))
      ),
    ];
  }, [assets]);

  // Search and filtering
  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        asset.originalName?.toLowerCase().includes(query) ||
        asset.fileName?.toLowerCase().includes(query) ||
        asset.altText?.toLowerCase().includes(query) ||
        asset.mimeType?.toLowerCase().includes(query);

      const mime = asset.mimeType?.toLowerCase() || "";

      const matchesType =
        fileType === "all" ||
        (fileType === "images" && mime.startsWith("image/")) ||
        (fileType === "videos" && mime.startsWith("video/"));

      const websites = getAssetWebsites(asset);

      const matchesWebsite =
        websiteFilter === "all" ||
        websites.includes(websiteFilter);

      return (
        matchesSearch &&
        matchesType &&
        matchesWebsite
      );
    });
  }, [assets, search, fileType, websiteFilter]);

  // Save alt text
  async function handleSaveAltText() {
    if (!selectedAsset) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/cms/media/${selectedAsset.id}/alt-text`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            altText,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Could not save alt text."
        );
      }

      setAssets((current) =>
        current.map((asset) =>
          asset.id === selectedAsset.id
            ? { ...asset, altText }
            : asset
        )
      );

      setSuccess("Alt text saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save alt text."
      );
    } finally {
      setSaving(false);
    }
  }

  // Upload media
  async function handleUpload(file?: File) {
    if (!file) return;

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch("/api/cms/media", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Media upload failed."
        );
      }

      setSuccess("Media uploaded successfully.");

      await fetchAssets(1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Media upload failed."
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }

  }

  async function handleDelete() {
    if (!selectedAsset) return;
    if (
      !window.confirm(
        `Delete "${selectedAsset.originalName || selectedAsset.fileName || "this media asset"}"? This cannot be undone.`
      )
    ) {
      return;
    }

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/cms/media/${encodeURIComponent(selectedAsset.id)}`,
        { method: "DELETE", credentials: "include", cache: "no-store" }
      );
      const result = await response.json().catch(() => null);

      if (!response.ok || result?.success === false) {
        throw new Error(result?.message || "Unable to delete media.");
      }

      setSelectedAssetId(null);
      setAltText("");
      setSuccess("Media deleted successfully.");
      await fetchAssets(page);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete media."
      );
    } finally {
      setDeleting(false);
    }
  }

  // Copy image URL
  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);

      setSuccess("Image URL copied.");
      setError("");
    } catch {
      setError("Could not copy the image URL.");
    }
  }

  const totalPages = Math.max(1, pagination.totalPages);

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="microgramma">Media Library</h1>
          <p>
            A shared home for the visuals behind your stories.
          </p>
        </div>

        <div className="welcome-actions">
          <button
            className="btn btn-outline"
            type="button"
            onClick={() =>
              setError(
                "Folder creation is not available in the current media API."
              )
            }
          >
            <FolderPlus size={16} />
            New folder
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            hidden
            onChange={(event) =>
              handleUpload(event.target.files?.[0])
            }
          />

          <button
            className="btn btn-mint"
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? (
              <Loader2
                size={16}
                className="animate-spin"
              />
            ) : (
              <Upload size={16} />
            )}

            {uploading ? "Uploading..." : "Upload media"}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}

          <button
            type="button"
            className="float-right"
            onClick={() => setError("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}

          <button
            type="button"
            className="float-right"
            onClick={() => setSuccess("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="media-toolbar">
        {/* Search */}
        <div className="media-search">
          <Search size={16} />

          <input
            type="text"
            placeholder="Search files by name or alt text..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {/* File Type Filter */}
        <select
          className="media-select"
          value={fileType}
          onChange={(event) =>
            setFileType(event.target.value)
          }
          aria-label="Filter by file type"
        >
          <option value="images">Images</option>
          <option value="videos">Videos</option>
          <option value="all">All files</option>
        </select>

        {/* Website Filter */}
        <select
          className="media-select"
          value={websiteFilter}
          onChange={(event) =>
            setWebsiteFilter(event.target.value)
          }
          aria-label="Filter by website"
        >
          <option value="all">All websites</option>

          {websiteOptions.map((website) => (
            <option key={website} value={website}>
              {website}
            </option>
          ))}
        </select>

        {/* Storage Information */}
        <div className="storage-meter">
          <div className="storage-text">
            {pagination.total} assets
          </div>

          <div className="storage-progress">
            <span style={{ width: "0%" }} />
          </div>

          <div className="storage-subtext">
            Storage usage is not provided by the current API
          </div>
        </div>
      </div>

      {/* Main Media Layout */}
      <div className="media-layout">
        {/* Left Column */}
        <div>
          <div className="media-grid-header">
            <div>
              <strong>All media</strong> /{" "}
              {pagination.total} assets
            </div>

            <div className="view-toggles">
              <button
                type="button"
                onClick={() => fetchAssets(page)}
                title="Refresh media"
              >
                <RefreshCw size={15} />
              </button>

              <button
                type="button"
                className={viewMode === "grid" ? "active" : ""}
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                onClick={() => setViewMode("grid")}
              >
                <Grid
                  size={16}
                  className={viewMode === "grid" ? "active" : ""}
                />
              </button>
              <button
                type="button"
                className={viewMode === "list" ? "active" : ""}
                aria-label="List view"
                aria-pressed={viewMode === "list"}
                onClick={() => setViewMode("list")}
              >
                <List
                  size={16}
                  className={viewMode === "list" ? "active" : ""}
                />
              </button>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-2 text-gray-500">
              <Loader2
                className="animate-spin"
                size={20}
              />
              Loading media library...
            </div>
          ) : filteredAssets.length === 0 ? (
            /* Empty State */
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-gray-500">
              <ImageIcon size={36} />

              <p>
                {search ||
                fileType !== "images" ||
                websiteFilter !== "all"
                  ? "No media matches your filters."
                  : "No media assets found."}
              </p>
            </div>
          ) : (
            /* Media Grid */
            <div
              className={`media-grid ${
                viewMode === "list" ? "media-grid-list" : ""
              }`}
            >
              {filteredAssets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() =>
                    setSelectedAssetId(asset.id)
                  }
                  className={`media-card text-left ${
                    selectedAssetId === asset.id
                      ? "selected"
                      : ""
                  }`}
                >
                  <div className="media-thumb-wrap">
                    <MediaPreviewImage
                      src={asset.url}
                      alt={
                        asset.altText ||
                        asset.originalName ||
                        "Media preview"
                      }
                    />

                    <div className="media-checkbox">
                      {selectedAssetId === asset.id && (
                        <Check size={12} />
                      )}
                    </div>
                  </div>

                  <div className="media-info">
                    <div className="media-name">
                      {asset.originalName}
                    </div>

                    <div className="media-meta">
                      {formatBytes(asset.sizeBytes)}
                      {" · "}
                      {asset.width ?? "?"} x{" "}
                      {asset.height ?? "?"}
                    </div>

                    <div className="media-usage">
                      {formatDate(asset.createdAt)}
                      <MoreHorizontal size={16} />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="media-pagination">
            <span>
              Showing {filteredAssets.length} of{" "}
              {pagination.total} assets
            </span>

            <div className="page-controls">
              <button
                className="page-btn"
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => fetchAssets(page - 1)}
              >
                <ChevronLeft size={14} />
                Previous
              </button>

              <span className="px-3 text-sm">
                {page} / {totalPages}
              </span>

              <button
                className="page-btn"
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => fetchAssets(page + 1)}
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Asset Details */}
        <div className="asset-details">
          <h2 className="microgramma">
            Asset details
          </h2>

          {selectedAsset ? (
            <>
              <MediaPreviewImage
                src={selectedAsset.url}
                alt={
                  selectedAsset.altText ||
                  selectedAsset.originalName ||
                  "Media preview"
                }
                className="asset-preview"
              />

              <div className="asset-title">
                {selectedAsset.originalName}
              </div>

              <div className="asset-info">
                {selectedAsset.mimeType}
                {" · "}
                {formatBytes(selectedAsset.sizeBytes)}
                {" · "}
                {selectedAsset.width ?? "?"} x{" "}
                {selectedAsset.height ?? "?"} px

                <br />

                Uploaded{" "}
                {formatDate(selectedAsset.createdAt)}

                {selectedAsset.uploader?.name
                  ? ` by ${selectedAsset.uploader.name}`
                  : ""}
              </div>

              {/* Alt Text */}
              <label className="michroma asset-label">
                Alt text
              </label>

              <textarea
                className="asset-alt-input"
                rows={3}
                placeholder="Describe the image"
                value={altText}
                onChange={(event) =>
                  setAltText(event.target.value)
                }
              />

              {/* Asset Actions */}
              <div className="asset-actions">
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() =>
                    setError(
                      "Replace is not supported by the current media API."
                    )
                  }
                >
                  <RefreshCw size={14} />
                  Replace
                </button>

                <button
                  className="btn btn-outline"
                  type="button"
                  disabled={!selectedAssetUrl}
                  onClick={() => copyUrl(selectedAssetUrl)}
                >
                  <LinkIcon size={14} />
                  Copy URL
                </button>
              </div>

              {/* Asset Information */}
              <div className="used-in-header">
                Asset information
              </div>

              <div className="used-in-list">
                <div className="used-in-item">
                  <h4 className="microgramma">
                    Uploaded by
                  </h4>

                  <p>
                    {selectedAsset.uploader?.name ||
                      "Unknown"}
                  </p>
                </div>

                <div className="used-in-item">
                  <h4 className="microgramma">
                    File ID
                  </h4>

                  <p className="break-all">
                    {selectedAsset.id}
                  </p>
                </div>

                <div className="used-in-item">
                  <h4 className="microgramma">
                    Storage provider
                  </h4>

                  <p>
                    {selectedAsset.provider ||
                      "Not available"}
                  </p>
                </div>

                <div className="used-in-item">
                  <h4 className="microgramma">
                    Assigned websites
                  </h4>

                  <p>
                    {getAssetWebsites(selectedAsset).length
                      ? getAssetWebsites(selectedAsset).join(
                          ", "
                        )
                      : "No website association available"}
                  </p>
                </div>
              </div>

              <p className="asset-warning">
                Changes to alt text are saved to the media
                record.
              </p>

              <button
                className="btn btn-mint btn-block"
                type="button"
                disabled={saving}
                onClick={handleSaveAltText}
              >
                {saving ? (
                  <Loader2
                    size={14}
                    className="animate-spin"
                  />
                ) : (
                  <Check size={14} />
                )}

                {saving
                  ? "Saving..."
                  : "Save asset details"}
              </button>

              <button
                className="btn btn-outline btn-block mt-3"
                type="button"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
                {deleting ? "Deleting..." : "Delete image"}
              </button>
            </>
          ) : (
            <div className="py-10 text-center text-gray-500">
              <ImageIcon
                size={32}
                className="mx-auto mb-3"
              />

              <p>
                Select an asset to see its details.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
