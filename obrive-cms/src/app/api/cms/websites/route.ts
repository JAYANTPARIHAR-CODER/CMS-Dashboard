
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const token =
      request.cookies.get("obrive_session")?.value ||
      request.cookies.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const response = await fetch(
      getBackendApiUrl("cms/websites"),
      {
        method: "GET",
        headers: {
          Cookie: `accessToken=${token}`,
        },
        cache: "no-store",
      }
    );

    const body = await response.text();

    return new NextResponse(body || JSON.stringify({
      success: response.ok,
      message: response.ok
        ? "CMS publishing websites fetched successfully."
        : "Unable to fetch CMS publishing websites.",
    }), {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("content-type") || "application/json",
      },
    });
  } catch (error) {
    console.error("Websites API proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch websites",
      },
      { status: 500 }
    );
  }
}
