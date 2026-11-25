
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBackendApiUrl } from "@/lib/backend-api";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Media ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json();

    if (typeof body.altText !== "string") {
      return NextResponse.json(
        { success: false, message: "Alt text must be a string" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("obrive_session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const backendResponse = await fetch(
      getBackendApiUrl(`/cms/media/${encodeURIComponent(id)}/alt-text`),
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `accessToken=${sessionToken}`,
        },
        body: JSON.stringify({
          altText: body.altText,
        }),
        cache: "no-store",
      }
    );

    const responseText = await backendResponse.text();

    let responseData: unknown = null;

    if (responseText.trim()) {
      try {
        responseData = JSON.parse(responseText);
      } catch {
        return NextResponse.json(
          {
            success: false,
            message: "Backend returned an invalid response",
            details: responseText,
          },
          { status: 502 }
        );
      }
    }

    if (!backendResponse.ok) {
      return NextResponse.json(
        responseData ?? {
          success: false,
          message: "Failed to update media alt text",
        },
        { status: backendResponse.status }
      );
    }

    return NextResponse.json(
      responseData ?? {
        success: true,
        message: "Alt text updated successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[CMS Media Alt Text PATCH]", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Internal server error",
      },
      { status: 500 }
    );
  }
}
