import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBackendApiUrl } from "@/lib/backend-api";

type RouteContext = {
  params: Promise<{ destinationId: string }>;
};

export async function POST(
  _request: Request,
  context: RouteContext
) {
  try {
    const { destinationId } = await context.params;
    const cookieStore = await cookies();
    const token = cookieStore.get("obrive_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const response = await fetch(
      getBackendApiUrl(
        `/cms/destinations/${encodeURIComponent(destinationId)}/publish`
      ),
      {
        method: "POST",
        headers: {
          Cookie: `accessToken=${token}`,
        },
        cache: "no-store",
      }
    );

    const responseText = await response.text();

    return new NextResponse(
      responseText ||
        JSON.stringify({
          success: response.ok,
          message: response.ok ? "Request successful" : "Request failed",
        }),
      {
        status: response.status,
        headers: {
          "Content-Type":
            response.headers.get("content-type") || "application/json",
        },
      }
    );
  } catch (error) {
    console.error("[CMS Publish Destination API]", error);

    return NextResponse.json(
      { success: false, message: "Unable to submit destination for publishing" },
      { status: 500 }
    );
  }
}
