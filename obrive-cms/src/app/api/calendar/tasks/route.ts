
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function GET(request: NextRequest) {
  try {
    // Read the logged-in user's session cookie
    const accessToken =
      request.cookies.get("obrive_session")?.value;

    if (!accessToken) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required",
        },
        { status: 401 }
      );
    }

    // Build the backend API URL
    const backendUrl = getBackendApiUrl("/calendar/tasks");

    console.log("[Calendar API] Requesting:", backendUrl);

    // Forward the request to Express backend
    const backendResponse = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Cookie: `accessToken=${accessToken}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    // Read backend response
    const responseText = await backendResponse.text();

    let data: unknown;

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      console.error(
        "[Calendar API] Invalid backend response:",
        responseText.slice(0, 500)
      );

      return NextResponse.json(
        {
          success: false,
          message: "Backend returned an invalid response.",
          backendStatus: backendResponse.status,
          backendResponse: responseText.slice(0, 500),
        },
        { status: 502 }
      );
    }

    console.log(
      "[Calendar API] Backend status:",
      backendResponse.status
    );

    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("[Calendar API] Proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to connect to calendar backend",
        error:
          error instanceof Error
            ? error.message
            : "Unknown error",
      },
      { status: 502 }
    );
  }
}
