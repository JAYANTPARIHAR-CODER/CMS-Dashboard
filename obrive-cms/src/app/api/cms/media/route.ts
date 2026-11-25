
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

function getAccessToken(request: NextRequest) {
  return (
    request.cookies.get("obrive_session")?.value ||
    request.cookies.get("accessToken")?.value
  );
}

// Safely return the backend response without assuming it is valid JSON.
async function forwardResponse(response: Response) {
  const responseBody = await response.text();

  return new NextResponse(responseBody || JSON.stringify({
    success: response.ok,
    message: response.ok ? "Request successful" : "Backend request failed",
  }), {
    status: response.status,
    headers: {
      "Content-Type":
        response.headers.get("content-type") || "application/json",
    },
  });
}

// GET: Fetch media
export async function GET(request: NextRequest) {
  const accessToken = getAccessToken(request);

  if (!accessToken) {
    return NextResponse.json(
      { success: false, message: "Authentication required. Please log in again." },
      { status: 401 }
    );
  }

  const query = request.nextUrl.searchParams.toString();

  try {
    const backendResponse = await fetch(
      `${getBackendApiUrl("/cms/media")}${query ? `?${query}` : ""}`,
      {
        method: "GET",
        headers: {
          Cookie: `accessToken=${accessToken}`,
        },
        cache: "no-store",
      }
    );

    return await forwardResponse(backendResponse);
  } catch (error) {
    console.error("[CMS Media GET] Backend connection error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to connect to the CMS backend." },
      { status: 502 }
    );
  }
}

// POST: Upload media
export async function POST(request: NextRequest) {
  const accessToken = getAccessToken(request);

  if (!accessToken) {
    return NextResponse.json(
      { success: false, message: "Authentication required. Please log in again." },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select a valid file to upload." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { success: false, message: "The selected file is empty." },
        { status: 400 }
      );
    }

    console.log("[CMS Media Upload] Uploading:", {
      name: file.name,
      type: file.type,
      size: file.size,
    });

    const backendResponse = await fetch(
      getBackendApiUrl("/cms/media/upload"),
      {
        method: "POST",
        headers: {
          Cookie: `accessToken=${accessToken}`,
        },
        // Do not manually set Content-Type.
        // fetch must generate the multipart boundary.
        body: formData,
        cache: "no-store",
      }
    );

    const responseBody = await backendResponse.text();

    console.log("[CMS Media Upload] Backend response:", {
      status: backendResponse.status,
      body: responseBody.slice(0, 2000),
    });

    return new NextResponse(
      responseBody || JSON.stringify({
        success: backendResponse.ok,
        message: backendResponse.ok
          ? "Media uploaded successfully."
          : "Backend media upload failed.",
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
    console.error("[CMS Media Upload] Error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "An unexpected media upload error occurred.",
      },
      { status: 502 }
    );
  }
}
