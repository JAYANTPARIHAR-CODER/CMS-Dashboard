"use client";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import FONTS from "@/assets/fonts";
import CustomToast from "@/components/pages/resources/components/Toast";
import WhiteLogo from "@/components/shared/logo/WhiteLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";

export default function ClientLogin() {
  const [loading, setLoading] = React.useState(false);
  const [clientId, setClientId] = React.useState("");
  const router = useRouter();
  const [showToast, setShowToast] = React.useState(false);
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState("");

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      setError("");

      const cleanClientId = clientId.trim();
      const cleanPassword = password.trim();

      if (!cleanClientId) {
        setError("Please enter your Client ID or Email");
        setLoading(false);
        return;
      }

      if (!cleanPassword) {
        setError("Please enter your password");
        setLoading(false);
        return;
      }

      const res = await apiFetch("/auth/client/login", {
        method: "POST",
        body: JSON.stringify({
          clientId: cleanClientId,
          password: cleanPassword,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(
          data?.message ||
            (res.status === 404 ? "API service unreachable" : "Login failed"),
        );
      }

      if (data?.data?.accessToken) {
        localStorage.setItem("token", data.data.accessToken);
        localStorage.setItem("accessToken", data.data.accessToken);
      }

      if (data?.data?.client) {
        const clientUser = {
          ...data.data.client,
          role: "client",
        };
        localStorage.setItem("user", JSON.stringify(clientUser));
        router.push("/dashboard/client");
      }

      setShowToast(true);
    } catch (err: any) {
      setError(err.message || "Login failed");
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
            Welcome to the Obrive Client Portal
          </h1>
          <p className="text-base lg:text-xl max-w-3xl">
            Access your projects, reports, and collaboration tools in one secure
            place. Please log in with your authorised client credentials to
            continue.
          </p>
        </div>
      </div>

      <div className="bg-accent flex flex-col items-center justify-center gap-12 lg:gap-30 px-6 py-12">
        {/* Mobile Logo */}
        <div className="lg:hidden mb-4">
          <div className="bg-primary p-4 rounded-xl">
            <WhiteLogo />
          </div>
        </div>

        <div>
          <h1
            className={`${FONTS.microgrammaBold.className} text-3xl lg:text-4xl uppercase`}
          >
            WELCOME !
          </h1>
        </div>

        <div className="w-full max-w-sm">
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <Label htmlFor="clientId">Unique Client Id</Label>
              <Input
                type="text"
                id="clientId"
                placeholder="Type your client Id"
                className="border mt-2 py-6 border-primary outline-none"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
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
            </div>

            <Button
              size="lg"
              type="submit"
              disabled={loading}
              className="cursor-pointer uppercase mt-6 w-fit text-accent text-xs px-10"
            >
              {loading ? "Logging in..." : "Log-in"}
            </Button>

            {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
          </form>
        </div>
      </div>
      {showToast && (
        <CustomToast show={showToast} message={"Login successful!"} />
      )}
    </div>
  );
}
