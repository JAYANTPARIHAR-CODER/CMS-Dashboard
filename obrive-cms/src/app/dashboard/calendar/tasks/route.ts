
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function GET(request: NextRequest) {
  try {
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

    const backendResponse = await fetch(
      getBackendApiUrl("/calendar/tasks"),
      {
        method: "GET",
        headers: {
          Cookie: `accessToken=${accessToken}`,
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    const responseText = await backendResponse.text();

    let data;

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Backend returned an invalid response.",
          backendResponse: responseText.slice(0, 500),
        },
        { status: 502 }
      );
    }

    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("Calendar API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to connect to calendar backend",
      },
      { status: 502 }
    );
  }
}
