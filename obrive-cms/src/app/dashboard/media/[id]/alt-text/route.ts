import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Media ID is required." },
        { status: 400 }
      );
    }

    const sessionCookie = request.cookies.get("obrive_session")?.value;

    if (!sessionCookie) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const response = await fetch(
      getBackendApiUrl(`/cms/media/${encodeURIComponent(id)}/alt-text`),
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `accessToken=${sessionCookie}`,
        },
        body: JSON.stringify({
          altText: body.altText ?? "",
        }),
        cache: "no-store",
      }
    );

    const responseData = await response.json();

    return NextResponse.json(responseData, {
      status: response.status,
    });
  } catch (error) {
    console.error("Update media alt text error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update media alt text.",
      },
      { status: 500 }
    );
  }
}
