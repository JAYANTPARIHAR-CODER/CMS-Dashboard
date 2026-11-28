import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function PATCH(
  request: Request,
  context: { params: { destinationId: string } }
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

    const { destinationId } = context.params;
    const body = await request.json();
    const response = await fetch(
      getBackendApiUrl(`cms/destinations/${destinationId}/reschedule`),
      {
        method: "PATCH",
        headers: {
          Cookie: `accessToken=${token}`,
          "Content-Type": "application/json",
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
    console.error("Reschedule destination proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to reschedule destination.",
      },
      { status: 500 }
    );
  }
}
