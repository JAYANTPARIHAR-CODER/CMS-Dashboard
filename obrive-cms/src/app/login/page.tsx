"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, AlertCircle, Loader2, User } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const [showCmsAccess, setShowCmsAccess] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    setAuthError(new URLSearchParams(window.location.search).get("error"));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Invalid credentials");
        setIsLoading(false);
        return;
      }

      // The login API already verifies CMS authorization before setting a cookie.
      router.push("/dashboard");
    } catch (err) {
      setError("Internal server error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-8 relative overflow-x-hidden">
      <div className="max-w-md mx-auto w-full">
        <div className="bg-card rounded-xl p-8 shadow-xl border border-border max-w-xs mx-auto">
          <h2 className="text-2xl font-bold mb-2 text-center">Obrive Employee Login</h2>
          <p className="text-muted-foreground text-center mb-6">Sign in to access your resources</p>

          {error && (
            <div className="mb-4 p-3 rounded bg-destructive/10 text-destructive text-sm">
              <AlertCircle className="mr-2 h-4 w-4" /> {error}
            </div>
          )}

          {authError === "access-denied" && (
            <div className="mb-4 p-3 rounded bg-destructive/10 text-destructive text-sm" role="alert">
              Your account does not have permission to access the CMS.
            </div>
          )}

          {authError === "sso-failed" && (
            <div className="mb-4 p-3 rounded bg-destructive/10 text-destructive text-sm" role="alert">
              We could not verify your employee session. Please sign in to the CMS.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                placeholder="employee@obrive.com"
                required
                className="w-full rounded-md border border-border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-md border border-border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none"
            >
              {isLoading ? (
                <><Loader2 className="mr-2 h-4 w-4" /> Signing in...</>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {showCmsAccess && (
            <div className="mt-4 p-3 rounded bg-primary/10 text-primary text-sm">
              <CheckCircle className="mr-2 h-4 w-4" /> You have been granted CMS access and will be redirected to the dashboard.
            </div>
          )}

          <div className="mt-6 text-center text-sm">
            <a href="https://obrive.com/employee-login" className="hover:underline">
              Don't have an account? Request access
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
