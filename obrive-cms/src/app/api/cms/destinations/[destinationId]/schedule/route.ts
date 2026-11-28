import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function POST(
  request: Request,
  context: { params: Promise<{ destinationId: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("obrive_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { destinationId } = await context.params;
    const body = await request.json();
    const response = await fetch(
      getBackendApiUrl(`cms/destinations/${destinationId}/schedule`),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `accessToken=${token}`,
        },
        body: JSON.stringify(body),
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Schedule destination proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to schedule destination.",
      },
      { status: 500 }
    );
  }
}
