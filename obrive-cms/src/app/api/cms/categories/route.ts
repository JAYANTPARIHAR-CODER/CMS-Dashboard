
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

async function forwardRequest(
  request: NextRequest,
  method: "GET" | "POST"
) {
  const token =
    request.cookies.get("obrive_session")?.value ||
    request.cookies.get("accessToken")?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const query = request.nextUrl.searchParams.toString();
    const body = method === "POST" ? await request.text() : undefined;

    const response = await fetch(
      `${getBackendApiUrl("/cms/categories")}${query ? `?${query}` : ""}`,
      {
        method,
        headers: {
          Cookie: `accessToken=${token}`,
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        body,
        cache: "no-store",
      }
    );

    const responseBody = await response.text();

    return new NextResponse(responseBody, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("content-type") || "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to CMS backend." },
      { status: 502 }
    );
  }
}

export async function GET(request: NextRequest) {
  return forwardRequest(request, "GET");
}

export async function POST(request: NextRequest) {
  return forwardRequest(request, "POST");
}
