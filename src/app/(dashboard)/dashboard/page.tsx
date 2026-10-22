"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function DashboardRootPage() {
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    async function redirectByRole() {
      try {
        const res = await apiFetch("/auth/me");
        if (res.ok) {
          const json = await res.json();
          const role = String(json?.data?.role || "").toLowerCase();

          if (!isMounted) return;

          if (role === "admin" || role === "super_admin" || role === "superadmin") {
            router.replace("/dashboard/admin");
          } else if (role === "supervisor") {
            router.replace("/dashboard/supervisor");
          } else if (role === "hr") {
            router.replace("/dashboard/hr");
          } else if (role === "client") {
            router.replace("/dashboard/client");
          } else {
            router.replace("/dashboard/employee");
          }
          return;
        }
      } catch {
        // Fallback below
      }

      if (isMounted) {
        router.replace("/dashboard/employee");
      }
    }

    redirectByRole();

    return () => {
      isMounted = false;
    };
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#051F1D] text-white">
      <div className="flex flex-col items-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
        <p className="text-sm font-medium text-gray-300">Loading your workspace...</p>
      </div>
    </div>
  );
}
