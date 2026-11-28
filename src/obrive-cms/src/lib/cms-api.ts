export interface CmsApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
  };
}

export interface CmsContentNode {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Array<{
    type: string;
    attrs?: Record<string, unknown>;
  }>;
  content?: CmsContentNode[];
}

export interface CmsMediaAsset {
  id: string;
  url: string;
  originalName: string;
  width: number | null;
  height: number | null;
  altText: string | null;
}

export interface CmsWebsite {
  id: string;
  name: string;
  domain: string;
  baseUrl: string;
  isActive: boolean;
}

export interface CmsDestination {
  id: string;
  websiteId: string;
  slug: string;
  status: "DRAFT" | "SCHEDULED" | "PUBLISHING" | "PUBLISHED" | "FAILED" | "ARCHIVED";
  publishedAt: string | null;
  publishedUrl: string | null;
  scheduledAt: string | null;
  lastError: string | null;
  website: CmsWebsite;
}

export interface CmsBlog {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: CmsContentNode;
  status: "DRAFT" | "ACTIVE" | "ARCHIVED";
  categoryId: string | null;
  category: { id: string; name: string } | null;
  author: { id: number };
  featuredImage: CmsMediaAsset | null;
  destinations: CmsDestination[];
  createdAt: string;
  updatedAt: string;
}

export class CmsApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "CmsApiError";
  }
}

export async function cmsRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<CmsApiEnvelope<T>> {
  const [resourcePath, query] = path.split("?", 2);
  const normalizedPath = resourcePath
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/");
  const requestUrl = `/api/cms/${normalizedPath}${query ? `?${query}` : ""}`;
  const response = await fetch(requestUrl, {
    ...options,
    cache: "no-store",
    credentials: "same-origin",
  });

  let payload: CmsApiEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as CmsApiEnvelope<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    throw new CmsApiError(
      payload?.message || `CMS request failed (${response.status})`,
      response.status,
    );
  }

  return payload;
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}
