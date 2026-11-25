
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const accessToken = request.cookies.get("obrive_session")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const { userId } = await context.params;

    const backendResponse = await fetch(
      getBackendApiUrl(`/cms/admins/${userId}`),
      {
        method: "DELETE",
        headers: {
          Cookie: `accessToken=${accessToken}`,
        },
        cache: "no-store",
      }
    );

    const responseBody = await backendResponse.text();

    return new NextResponse(responseBody, {
      status: backendResponse.status,
      headers: {
        "Content-Type":
          backendResponse.headers.get("content-type") ||
          "application/json",
      },
    });
  } catch (error) {
    console.error("CMS admin revoke proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to revoke CMS admin access",
      },
      { status: 502 }
    );
  }
}
