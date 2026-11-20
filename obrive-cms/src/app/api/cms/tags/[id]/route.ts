
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

type Context = {
  params: Promise<{ id: string }>;
};

async function forwardRequest(
  request: NextRequest,
  context: Context,
  method: "PATCH" | "DELETE"
) {
  const token =
    request.cookies.get("obrive_session")?.value ||
    request.cookies.get("accessToken")?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Authentication required. Please log in again." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;

    const body = method === "PATCH"
      ? await request.text()
      : undefined;

    const response = await fetch(
      getBackendApiUrl(`/cms/tags/${id}`),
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

export async function PATCH(
  request: NextRequest,
  context: Context
) {
  return forwardRequest(request, context, "PATCH");
}

export async function DELETE(
  request: NextRequest,
  context: Context
) {
  return forwardRequest(request, context, "DELETE");
}
