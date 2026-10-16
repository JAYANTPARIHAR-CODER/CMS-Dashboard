"use client";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import FONTS from "@/assets/fonts";
import RightArrowIcon from "@/components/shared/icons/RightArrowIcon";
import WhiteLogo from "@/components/shared/logo/WhiteLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { showToast } from "@/lib/toast";

export default function EmployeeLogin() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState("");

  const triggerToast = (
    message: string,
    type: "success" | "error" | "warning" = "success",
  ) => {
    if (type === "success") {
      showToast.success(message);
    } else if (type === "error") {
      showToast.error(message);
    } else if (type === "warning") {
      showToast.warning(message);
    }
  };

  const isProfileIncomplete = (profile: any) => {
    return (
      !profile?.job_title ||
      !profile?.department ||
      !profile?.phone_number ||
      !profile?.join_date ||
      !profile?.biography
    );
  };

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      setError("");

      const cleanEmail = email.trim();
      if (!cleanEmail) {
        const msg = "Please enter your email address";
        setError(msg);
        triggerToast(msg, "warning");
        setLoading(false);
        return;
      }
      if (!password) {
        const msg = "Please enter your password";
        setError(msg);
        triggerToast(msg, "warning");
        setLoading(false);
        return;
      }

      // Fetch employee geolocation with a graceful 2.5s fallback
      let coords: {
        latitude?: number;
        longitude?: number;
        accuracy?: number;
      } = {};

      if (typeof window !== "undefined" && navigator.geolocation) {
        try {
          coords = await new Promise((resolve) => {
            const timer = setTimeout(() => resolve({}), 2500);
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                clearTimeout(timer);
                resolve({
                  latitude: pos.coords.latitude,
                  longitude: pos.coords.longitude,
                  accuracy: pos.coords.accuracy || undefined,
                });
              },
              () => {
                clearTimeout(timer);
                resolve({});
              },
              { enableHighAccuracy: true, timeout: 2500, maximumAge: 60000 },
            );
          });
        } catch {
          // Geolocation unavailable or denied; proceed with IP-only fallback
        }
      }

      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: cleanEmail,
          password,
          ...coords,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(
          data?.message ||
            (res.status === 401
              ? "Invalid email or password"
              : res.status === 404
                ? "API service unreachable"
                : "Login failed"),
        );
      }

      if (data?.data?.accessToken) {
        localStorage.setItem("token", data.data.accessToken);
        localStorage.setItem("accessToken", data.data.accessToken);
      }

      if (data?.data?.user) {
        localStorage.setItem("user", JSON.stringify(data.data.user));

        const role = data.data.user?.role || "employee";
        let redirectPath = "/dashboard/employee";

        if (role === "supervisor") {
          redirectPath = "/dashboard/supervisor";
        } else if (role === "hr") {
          redirectPath = "/dashboard/hr";
        } else if (role === "admin") {
          redirectPath = "/dashboard/admin";
        }

        try {
          const profileRes = await apiFetch("/employee/me");
          const profileJson = await profileRes.json();

          if (profileRes.ok && profileJson?.success && role === "employee") {
            if (isProfileIncomplete(profileJson.data)) {
              redirectPath = `/profile/${profileJson.data.id}`;
            }
          }
        } catch (profileError) {
          console.error(
            "Failed to fetch employee profile after login:",
            profileError,
          );
        }

        router.push(redirectPath);
      }

      triggerToast("Login successful!", "success");
    } catch (err: any) {
      const msg = err?.message || "Invalid credentials. Please try again.";
      setError(msg);
      triggerToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2.5fr_2fr] w-full min-h-screen">
      {/* LEFT SIDE - HIDDEN ON MOBILE */}
      <div className="bg-primary hidden lg:flex items-center justify-center">
        <div className="text-white text-center flex items-center gap-6 flex-col justify-center px-10">
          <div className="mb-10">
            <WhiteLogo />
          </div>

          <h1
            className={`${FONTS.microgrammaBold.className} text-2xl lg:text-4xl`}
          >
            Obrive Employee Portal
          </h1>

          <p className="text-base lg:text-xl max-w-3xl">
            Your secure gateway to company resources, project updates, and
            collaboration tools. Please log in with your authorised employee
            credentials.
          </p>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="bg-accent flex flex-col items-center justify-center gap-12 lg:gap-30 px-6 py-10">
        {/* Mobile Logo */}
        <div className="lg:hidden mb-4">
          <div className="bg-primary p-4 rounded-xl">
            <WhiteLogo />
          </div>
        </div>

        <div className="text-center">
          <h1
            className={`${FONTS.microgrammaBold.className} text-2xl lg:text-4xl uppercase`}
          >
            WELCOME OTTERS
          </h1>
        </div>

        <div className="w-full max-w-sm">
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <Label htmlFor="email">Email Address</Label>

              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                id="email"
                placeholder="Type your Email Address"
                className="border mt-2 py-6 border-primary outline-none"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>

              <div className="relative mt-2">
                <Input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="Type your Password"
                  className="border py-6 pe-12 border-primary outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-4 top-1/2 -translate-y-1/2 text-primary/70 hover:text-primary transition-colors focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <div className="flex justify-end mt-2">
                <a
                  href="/forgot-password"
                  className="text-xs text-primary hover:underline font-medium"
                >
                  Forgot Password?
                </a>
              </div>
            </div>

            <div className="min-h-[22px] -mt-1 flex items-center">
              {error && (
                <p className="text-red-600 text-xs font-medium transition-opacity duration-150">
                  {error}
                </p>
              )}
            </div>

            <Button
              size="lg"
              type="submit"
              disabled={loading}
              className="cursor-pointer uppercase mt-2 w-fit text-accent text-xs px-10"
            >
              {loading ? "Logging in..." : "Log-in"}
            </Button>
          </form>

          <div className="text-start mt-12 lg:mt-20">
            <p>
              Don't have an account? <br /> yet email?
            </p>

            <span
              className={`${FONTS.microgrammaBold.className} text-primary uppercase flex items-center gap-2 mt-2`}
            >
              Hr@obrive.com <RightArrowIcon />
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
