
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBackendApiUrl } from "@/lib/backend-api";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Blog ID is required." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("obrive_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    const backendResponse = await fetch(
      getBackendApiUrl(
        `/cms/blogs/${encodeURIComponent(id)}/archive`
      ),
      {
        method: "PATCH",
        headers: {
          Cookie: `accessToken=${token}`,
        },
        cache: "no-store",
      }
    );

    const responseText = await backendResponse.text();

    return new NextResponse(
      responseText || JSON.stringify({
        success: backendResponse.ok,
        message: backendResponse.ok
          ? "Blog archived successfully."
          : "Unable to archive blog.",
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
    console.error("[CMS Blog Archive API]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to archive blog.",
      },
      { status: 500 }
    );
  }
}
