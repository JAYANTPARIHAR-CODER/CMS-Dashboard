import { NextResponse } from "next/server";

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

    // Forward credentials to the Obrive backend authentication API
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "https://obrive.com/api";

    const authResponse = await fetch(`${backendUrl}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
      credentials: "include",
    });

    if (!authResponse.ok) {
      const errorData = await authResponse.json();
      return NextResponse.json(
        { error: errorData.message || "Invalid credentials" },
        { status: authResponse.status }
      );
    }

    const userData = await authResponse.json();

    // Create a session with user role and permissions
    const response = NextResponse.json({
      success: true,
      user: userData.user,
    });

    // Set authentication cookie - HttpOnly, secure flag for production
    response.cookies.set("obrive_session", userData.sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 86400, // 24 hours
    });

    // Set user role cookie for role-based access control
    if (userData.user?.role) {
      response.cookies.set("obrive_role", userData.user.role, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 86400,
      });
    }

    // Set user ID cookie
    if (userData.user?.id) {
      response.cookies.set("obrive_user_id", userData.user.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 86400,
      });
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