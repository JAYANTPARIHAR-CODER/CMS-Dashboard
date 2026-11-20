import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("obrive_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const query = request.nextUrl.searchParams.toString();

    const url = getBackendApiUrl(
      `cms/admins${query ? `?${query}` : ""}`
    );

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Cookie: `accessToken=${token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("CMS admins API proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch CMS admins",
      },
      { status: 500 }
    );
  }
}
