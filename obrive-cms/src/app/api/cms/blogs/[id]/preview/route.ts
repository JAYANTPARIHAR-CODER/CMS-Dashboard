
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBackendApiUrl } from "@/lib/backend-api";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("obrive_session")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    const backendUrl = getBackendApiUrl(
      `/cms/blogs/${encodeURIComponent(id)}/preview`
    );

    console.log("[Blog Preview API] Requesting:", backendUrl);

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Cookie: `accessToken=${token}`,
      },
      cache: "no-store",
    });

    const responseText = await response.text();

    console.log(
      "[Blog Preview API] Backend status:",
      response.status
    );

    let data;

    try {
      data = responseText ? JSON.parse(responseText) : {
        success: response.ok,
        message: "Empty response from backend",
      };
    } catch {
      console.error(
        "[Blog Preview API] Invalid backend response:",
        responseText.slice(0, 300)
      );

      return NextResponse.json(
        {
          success: false,
          message: "Backend returned an invalid response.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("[Blog Preview API] Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch blog preview.",
      },
      { status: 500 }
    );
  }
}
