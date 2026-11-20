
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

type Context = { params: Promise<{ id: string }> };

async function forward(
  request: NextRequest,
  context: Context,
  method: "PATCH" | "DELETE"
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
    const { id } = await context.params;
    const body = method === "PATCH" ? await request.text() : undefined;

    const response = await fetch(
      getBackendApiUrl(`/cms/categories/${id}`),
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

    return new NextResponse(await response.text(), {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") || "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to CMS backend." },
      { status: 502 }
    );
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  return forward(request, context, "PATCH");
}

export async function DELETE(request: NextRequest, context: Context) {
  return forward(request, context, "DELETE");
}
