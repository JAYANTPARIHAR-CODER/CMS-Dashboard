
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBackendApiUrl } from "@/lib/backend-api";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function forwardRequest(
  request: NextRequest,
  context: RouteContext,
  method: "GET" | "PATCH" | "DELETE"
) {
  try {
    const { id } = await context.params;
    const cookieStore = await cookies();
    const token = cookieStore.get("obrive_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const headers: Record<string, string> = {
      Cookie: `accessToken=${token}`,
    };

    const options: RequestInit = {
      method,
      headers,
      cache: "no-store",
    };

    if (method === "PATCH") {
      headers["Content-Type"] = "application/json";
      options.body = await request.text();
    }

    const response = await fetch(
      getBackendApiUrl(`/cms/blogs/${encodeURIComponent(id)}`),
      options
    );

    const responseText = await response.text();

    return new NextResponse(
      responseText || JSON.stringify({
        success: response.ok,
        message: response.ok ? "Request successful" : "Request failed",
      }),
      {
        status: response.status,
        headers: {
          "Content-Type":
            response.headers.get("content-type") || "application/json",
        },
      }
    );
  } catch (error) {
    console.error("[CMS Blog Detail API]", error);

    return NextResponse.json(
      { success: false, message: "Unable to process blog request" },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  return forwardRequest(request, context, "GET");
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  return forwardRequest(request, context, "PATCH");
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  return forwardRequest(request, context, "DELETE");
}
