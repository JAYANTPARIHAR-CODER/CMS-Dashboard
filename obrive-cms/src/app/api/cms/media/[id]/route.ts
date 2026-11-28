import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  const { id } = await context.params;

  if (!id) {
    return NextResponse.json(
      { success: false, message: "Media ID is required." },
      { status: 400 }
    );
  }

  const accessToken =
    request.cookies.get("obrive_session")?.value ||
    request.cookies.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.json(
      { success: false, message: "Authentication required. Please log in again." },
      { status: 401 }
    );
  }

  try {
    const backendResponse = await fetch(
      getBackendApiUrl(`/cms/media/${encodeURIComponent(id)}`),
      {
        method: "DELETE",
        headers: {
          Cookie: `accessToken=${accessToken}`,
        },
        cache: "no-store",
      }
    );
    const responseBody = await backendResponse.text();

    return new NextResponse(
      responseBody ||
        JSON.stringify({
          success: backendResponse.ok,
          message: backendResponse.ok
            ? "Media deleted successfully."
            : "Backend media deletion failed.",
        }),
      {
        status: backendResponse.status,
        headers: {
          "Content-Type":
            backendResponse.headers.get("content-type") ||
            "application/json",
        },
      }
    );
  } catch (error) {
    console.error("[CMS Media DELETE] Backend connection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to connect to the CMS backend.",
      },
      { status: 502 }
    );
  }
}
