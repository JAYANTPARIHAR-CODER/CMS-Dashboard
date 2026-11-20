
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

function getAccessToken(request: NextRequest) {
  return (
    request.cookies.get("obrive_session")?.value ||
    request.cookies.get("accessToken")?.value
  );
}

// GET: Fetch media
export async function GET(request: NextRequest) {
  const accessToken = getAccessToken(request);

  if (!accessToken) {
    return NextResponse.json(
      { message: "Authentication required. Please log in again." },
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

    const responseBody = await backendResponse.text();

    return new NextResponse(responseBody, {
      status: backendResponse.status,
      headers: {
        "Content-Type":
          backendResponse.headers.get("content-type") ||
          "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the CMS backend." },
      { status: 502 }
    );
  }
}

// POST: Upload media
export async function POST(request: NextRequest) {
  const accessToken = getAccessToken(request);

  if (!accessToken) {
    return NextResponse.json(
      { message: "Authentication required. Please log in again." },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "Please select a file to upload." },
        { status: 400 }
      );
    }

    const backendResponse = await fetch(
      getBackendApiUrl("/cms/media/upload"),
      {
        method: "POST",
        headers: {
          Cookie: `accessToken=${accessToken}`,
        },
        body: formData,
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
  } catch {
    return NextResponse.json(
      { message: "Media upload failed." },
      { status: 502 }
    );
  }
}
