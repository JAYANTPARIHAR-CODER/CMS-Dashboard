
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

async function forwardRequest(
  request: NextRequest,
  method: "GET" | "POST"
) {
  try {
    const accessToken = request.cookies.get("obrive_session")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const headers: HeadersInit = {
      Cookie: `accessToken=${accessToken}`,
    };

    let body: string | undefined;

    if (method === "POST") {
      headers["Content-Type"] = "application/json";
      body = await request.text();
    }

    const backendResponse = await fetch(
      getBackendApiUrl("/cms/admins"),
      {
        method,
        headers,
        body,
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
    console.error("CMS admins proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to connect to CMS backend",
      },
      { status: 502 }
    );
  }
}

export async function GET(request: NextRequest) {
  return forwardRequest(request, "GET");
}

export async function POST(request: NextRequest) {
  return forwardRequest(request, "POST");
}
