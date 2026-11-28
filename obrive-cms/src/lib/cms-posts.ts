
export interface CmsWebsite {
  id: string;
  name: string;
  domain: string;
  baseUrl?: string;
  platform?: string;
}

export interface CmsDestination {
  id: string;
  blogId: string;
  websiteId: string;
  status: string;
  scheduledAt: string | null;
  publishedAt: string | null;
  publishedUrl: string | null;
  lastError?: string | null;
  retryCount?: number;
  website?: CmsWebsite | null;
}

export interface CmsBlog {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  category?: {
    id: string;
    name: string;
  } | null;
  author?: {
    name?: string;
  } | null;
  featuredImage?: {
    url: string;
    altText?: string;
  } | null;
  destinations: CmsDestination[];
}

interface BlogsResponse {
  success: boolean;
  message?: string;
  data: CmsBlog[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isBlogsResponse(value: unknown): value is BlogsResponse {
  if (!isRecord(value) || value.success !== true || !Array.isArray(value.data)) {
    return false;
  }

  if (!isRecord(value.pagination)) return false;

  return (
    typeof value.pagination.totalPages === "number" &&
    Number.isInteger(value.pagination.totalPages) &&
    value.pagination.totalPages >= 0
  );
}

async function readBlogsResponse(
  response: Response,
  page: number
): Promise<BlogsResponse> {
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error("Authentication required. Please sign in and retry.");
    }

    throw new Error(
      `Unable to fetch CMS blogs${page > 1 ? ` page ${page}` : ""} (HTTP ${response.status})`
    );
  }

  let result: unknown;

  try {
    result = await response.json();
  } catch {
    throw new Error(
      `The CMS returned an invalid blogs response${page > 1 ? ` on page ${page}` : ""}.`
    );
  }

  if (!isBlogsResponse(result)) {
    const message =
      isRecord(result) && typeof result.message === "string"
        ? result.message
        : `The CMS returned an invalid blogs response${page > 1 ? ` on page ${page}` : ""}.`;
    throw new Error(message);
  }

  return result;
}

export async function getAllCmsBlogs(): Promise<CmsBlog[]> {
  const limit = 100;

  const firstResponse = await fetch(
    `/api/cms/blogs?page=1&limit=${limit}`,
    { cache: "no-store" }
  );
  const firstPage = await readBlogsResponse(firstResponse, 1);

  const totalPages = firstPage.pagination.totalPages;

  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) => {
      const page = index + 2;

      return fetch(
        `/api/cms/blogs?page=${page}&limit=${limit}`,
        { cache: "no-store" }
      ).then(async (response) => {
        const result = await readBlogsResponse(response, page);
        return result.data;
      });
    })
  );

  return [
    ...firstPage.data,
    ...remainingPages.flat(),
  ];
}
