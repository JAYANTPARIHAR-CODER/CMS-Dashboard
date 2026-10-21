"use client";

import type { ReactNode } from "react";
import ImpersonationBanner from "@/components/dashboard/ImpersonationBanner";
import LocationPermissionGate from "@/components/dashboard/LocationPermissionGate";
import { SocketProvider } from "@/context/SocketContext";
import { TimerProvider } from "@/context/TimerContext";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <TimerProvider>
      <SocketProvider>
        <LocationPermissionGate>
          <div className="flex flex-col h-screen max-h-screen w-full overflow-hidden bg-[#F4F9FD]">
            <ImpersonationBanner />
            <div className="flex flex-1 min-h-0 min-w-0 gap-2 p-2 overflow-hidden">
              {children}
            </div>
          </div>
        </LocationPermissionGate>
      </SocketProvider>
    </TimerProvider>
  );
}
