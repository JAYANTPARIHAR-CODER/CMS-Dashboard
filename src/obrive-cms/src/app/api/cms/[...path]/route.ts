import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

const ALLOWED_RESOURCES = new Set([
  "admins",
  "blogs",
  "destinations",
  "media",
  "websites",
]);

type RouteContext = {
  params: { path: string[] } | Promise<{ path: string[] }>;
};

async function forwardCmsRequest(
  request: NextRequest,
  context: RouteContext,
) {
  const { path } = await context.params;
  const safePath = path.filter(Boolean);
  const accessToken = request.cookies.get("accessToken")?.value;

  if (
    safePath.length === 0 ||
    !ALLOWED_RESOURCES.has(safePath[0]) ||
    safePath.some((segment) => !/^[A-Za-z0-9._~-]+$/.test(segment))
  ) {
    return NextResponse.json(
      { success: false, message: "Invalid CMS API path" },
      { status: 404 },
    );
  }

  if (!accessToken) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  }

  const backendUrl = new URL(
    `${getBackendApiUrl()}/cms/${safePath.join("/")}`,
  );
  request.nextUrl.searchParams.forEach((value, key) => {
    backendUrl.searchParams.append(key, value);
  });

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);
  headers.set("Accept", "application/json");
  headers.set("Cookie", `accessToken=${accessToken}`);

  try {
    const upstreamResponse = await fetch(backendUrl, {
      method: request.method,
      headers,
      body:
        request.method === "GET" || request.method === "HEAD"
          ? undefined
          : await request.arrayBuffer(),
      cache: "no-store",
      redirect: "manual",
    });
    const responseHeaders = new Headers();
    const upstreamContentType = upstreamResponse.headers.get("content-type");
    if (upstreamContentType) {
      responseHeaders.set("Content-Type", upstreamContentType);
    }

    return new NextResponse(await upstreamResponse.arrayBuffer(), {
      status: upstreamResponse.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("CMS backend request failed", {
      method: request.method,
      resource: safePath[0],
      error,
    });
    return NextResponse.json(
      { success: false, message: "CMS backend is unavailable" },
      { status: 502 },
    );
  }
}

export const GET = forwardCmsRequest;
export const POST = forwardCmsRequest;
export const PATCH = forwardCmsRequest;
export const DELETE = forwardCmsRequest;
