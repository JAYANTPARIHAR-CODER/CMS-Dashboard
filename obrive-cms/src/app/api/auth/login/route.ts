
import { NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

type LoginUser = {
  id?: number | string;
  role?: string;
  [key: string]: unknown;
};

type BackendLoginResponse = {
  success?: boolean;
  message?: string;
  data?: {
    accessToken?: string;
    user?: LoginUser;
  };
  result?: {
    accessToken?: string;
    user?: LoginUser;
  };
  accessToken?: string;
  user?: LoginUser;
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const authResponse = await fetch(
      getBackendApiUrl("/auth/login"),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
        cache: "no-store",
      }
    );

    const responseData =
      (await authResponse.json()) as BackendLoginResponse;

    if (!authResponse.ok) {
      return NextResponse.json(
        {
          error:
            responseData.message || "Invalid credentials",
        },
        { status: authResponse.status }
      );
    }

    // Support both backend response structures.
    const userData =
      responseData.result ||
      responseData.data ||
      responseData;

    const accessToken = userData.accessToken;
    const user = userData.user;

    if (!accessToken || !user) {
      console.error(
        "Login response missing accessToken or user:",
        {
          hasResult: !!responseData.result,
          hasData: !!responseData.data,
          hasToken: !!accessToken,
          hasUser: !!user,
        }
      );

      return NextResponse.json(
        {
          error:
            "Authentication service returned an invalid response",
        },
        { status: 502 }
      );
    }

    // Keep the direct login fallback, but issue a CMS session only when the
    // backend confirms the account currently has CMS permissions.
    const cmsAccessResponse = await fetch(getBackendApiUrl("/cms/me"), {
      method: "GET",
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!cmsAccessResponse.ok) {
      return NextResponse.json(
        { error: "Your account does not have CMS access" },
        { status: 403 }
      );
    }

    const response = NextResponse.json({
      success: true,
      user,
    });

    // Store access token in an HttpOnly cookie.
    response.cookies.set("obrive_session", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 86400,
    });

    if (user.role) {
      response.cookies.set("obrive_role", user.role, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 86400,
      });
    }

    if (user.id) {
      response.cookies.set(
        "obrive_user_id",
        String(user.id),
        {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 86400,
        }
      );
    }

    return response;
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
