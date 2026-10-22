"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";

// import axios from 'axios';

interface SessionData {
  id: number;
  status: string;
  startedAt: string | null;
  totalActiveDuration: number;
  lastHeartbeat?: string | null;
}

interface TimerContextType {
  session: SessionData | null;

  displaySeconds: number;

  loading: boolean;
}

const TimerContext = createContext<TimerContextType | null>(null);

// =====================================================
// PROVIDER
// =====================================================

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<SessionData | null>(null);

  const [displaySeconds, setDisplaySeconds] = useState(0);

  const [loading, setLoading] = useState(true);

  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const sessionRefreshRef = useRef<NodeJS.Timeout | null>(null);

  // ===================================================
  // INITIALIZE SESSION
  // ===================================================

  useEffect(() => {
    initializeSession();

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }

      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current);
        heartbeatIntervalRef.current = null;
      }

      if (sessionRefreshRef.current) {
        clearInterval(sessionRefreshRef.current);
        sessionRefreshRef.current = null;
      }
    };
  }, []);

  // ===================================================
  // INIT
  // ===================================================

  async function initializeSession() {
    try {
      setLoading(true);

      if (typeof window === "undefined") {
        setLoading(false);
        return;
      }

      // Check if user is logged in
      const token =
        localStorage.getItem("token") || localStorage.getItem("accessToken");
      if (!token) {
        setSession(null);
        setLoading(false);
        return;
      }

      // Check user role from localStorage if available
      try {
        const userStr = localStorage.getItem("user");
        if (userStr) {
          const userObj = JSON.parse(userStr);
          // Only employees track work sessions with timer
          if (userObj?.role && userObj.role !== "employee") {
            setSession(null);
            setLoading(false);
            return;
          }
        }
      } catch {
        // Non-fatal, continue
      }

      // If user is on a client route, skip timer initialization
      if (
        window.location.pathname.startsWith("/client") ||
        window.location.pathname.includes("/dashboard/client")
      ) {
        setSession(null);
        setLoading(false);
        return;
      }

      // --------------------------------------------
      // FIRST TRY FETCH EXISTING SESSION FOR TODAY
      // --------------------------------------------

      let sessionData: SessionData | null = null;
      let shouldInitNewSession = false;

      try {
        const existingResponse = await apiFetch("/work-sessions/current");

        if (existingResponse.ok) {
          const existingJson = await existingResponse.json().catch(() => null);
          if (existingJson?.data) {
            sessionData = existingJson.data;
            // If session exists but was ended (e.g. from previous logout or disconnect),
            // auto-resume it so the timer turns active (green) and tracks immediately
            if (sessionData && sessionData.status !== "active") {
              shouldInitNewSession = true;
              sessionData = null;
            }
          } else {
            // 200 OK with null data means no session exists yet for today
            shouldInitNewSession = true;
          }
        } else if (
          existingResponse.status === 401 ||
          existingResponse.status === 403
        ) {
          // Authentication error; do not attempt to initialize new session
          setSession(null);
          setLoading(false);
          return;
        } else if (existingResponse.status === 404) {
          shouldInitNewSession = true;
        }
      } catch (err) {
        console.warn("Could not fetch current work session:", err);
        setSession(null);
        setLoading(false);
        return;
      }

      // --------------------------------------------
      // CREATE ONLY IF NONE EXISTS
      // --------------------------------------------

      if (!sessionData && shouldInitNewSession) {
        try {
          const response = await apiFetch("/work-sessions/init", {
            method: "POST",
          });

          if (response.ok) {
            const json = await response.json().catch(() => null);
            if (json?.data) {
              sessionData = json.data;
            }
          } else {
            console.warn("Work session init returned status:", response.status);
          }
        } catch (initErr) {
          console.warn("Could not initialize new work session:", initErr);
        }
      }

      // --------------------------------------------
      // STORE SESSION & START HEARTBEAT / REFRESH
      // --------------------------------------------

      if (sessionData && typeof sessionData.id === "number") {
        setSession(sessionData);
        startHeartbeat(sessionData.id);
        startSessionRefresh();
      } else {
        setSession(null);
      }
    } catch (err) {
      console.error("❌ Timer initialization failed:", err);
      setSession(null);
    } finally {
      setLoading(false);
    }
  }

  // ===================================================
  // VISUAL TIMER - RUNS CONTINUOUSLY
  // ===================================================

  useEffect(() => {
    if (!session) {
      setDisplaySeconds(0);
      return;
    }

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    const updateTimer = () => {
      let total = session.totalActiveDuration || 0;

      if (session.status === "active" && session.startedAt) {
        const startedAtMs = new Date(session.startedAt).getTime();
        const elapsed = Math.floor((Date.now() - startedAtMs) / 1000);
        // Safety cap: maximum 8 hours for a single live continuous session
        total += Math.max(0, Math.min(elapsed, 8 * 3600));
      }

      setDisplaySeconds(total);
    };

    // Initial render
    updateTimer();

    // Tick every second
    timerIntervalRef.current = setInterval(updateTimer, 1000);

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [session]);

  // ===================================================
  // WINDOW UNLOAD / CLOSE HANDLER
  // ===================================================

  useEffect(() => {
    const handleUnload = () => {
      try {
        const token =
          localStorage.getItem("token") || localStorage.getItem("accessToken");
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        // Fire-and-forget keepalive request on window close
        fetch("/api/attendance/leave", {
          method: "POST",
          headers,
          credentials: "include",
          keepalive: true,
          body: JSON.stringify({ sessionId: session?.id }),
        }).catch(() => {});
      } catch {
        // Ignore unload errors
      }
    };

    window.addEventListener("pagehide", handleUnload);
    window.addEventListener("beforeunload", handleUnload);

    return () => {
      window.removeEventListener("pagehide", handleUnload);
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, [session?.id]);

  // ===================================================
  // HEARTBEAT (PROVE USER IS ALIVE)
  // ===================================================

  function startHeartbeat(sessionId: number) {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = null;
    }

    // Every 30 seconds - aggressive enough to prove life
    // Backend auto-ends if no heartbeat for 15 minutes
    heartbeatIntervalRef.current = setInterval(async () => {
      try {
        const response = await apiFetch("/work-sessions/heartbeat", {
          method: "POST",
          body: JSON.stringify({ sessionId }),
        });

        if (response.ok) {
          const data = await response.json().catch(() => null);

          // CRITICAL: Update session state from heartbeat
          // This syncs totalActiveDuration calculated by backend
          if (data?.data) {
            setSession(data.data);
          }
        } else if (
          response.status === 401 ||
          response.status === 403 ||
          response.status === 404
        ) {
          // Stop heartbeat on auth failure or dead session
          if (heartbeatIntervalRef.current) {
            clearInterval(heartbeatIntervalRef.current);
            heartbeatIntervalRef.current = null;
          }
        }
      } catch (err) {
        console.warn("Heartbeat skipped:", err);
      }
    }, 30 * 1000); // 30 seconds
  }

  // ===================================================
  // SESSION REFRESH (PERIODIC SYNC)
  // ===================================================

  function startSessionRefresh() {
    if (sessionRefreshRef.current) {
      clearInterval(sessionRefreshRef.current);
      sessionRefreshRef.current = null;
    }

    // Every 3 minutes - refresh full session state
    // Ensures frontend never gets too out of sync with backend
    sessionRefreshRef.current = setInterval(
      async () => {
        try {
          const response = await apiFetch("/work-sessions/current");

          if (response.ok) {
            const data = await response.json().catch(() => null);

            if (data?.data) {
              setSession(data.data);
            }
          } else if (
            response.status === 401 ||
            response.status === 403
          ) {
            if (sessionRefreshRef.current) {
              clearInterval(sessionRefreshRef.current);
              sessionRefreshRef.current = null;
            }
          }
        } catch (err) {
          console.warn("Session refresh skipped:", err);
        }
      },
      3 * 60 * 1000,
    ); // 3 minutes
  }

  return (
    <TimerContext.Provider
      value={{
        session,
        displaySeconds,
        loading,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
}

// =====================================================
// HOOK
// =====================================================

export function useTimer() {
  const context = useContext(TimerContext);

  if (!context) {
    throw new Error("useTimer must be used inside TimerProvider");
  }

  return context;
}
