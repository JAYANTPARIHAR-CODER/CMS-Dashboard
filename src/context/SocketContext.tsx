"use client";
import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { io, type Socket } from "socket.io-client";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { API_BASE_URL } from "@/lib/api";

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  onlineUsers: number[];
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  onlineUsers: [],
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const { me } = useCurrentUser();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<number[]>([]);

  useEffect(() => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("accessToken")
        : null;

    if (!token) return;

    const socketUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      process.env.NEXT_PUBLIC_SOCKET_URL ||
      (typeof window !== "undefined" && API_BASE_URL.startsWith("http")
        ? API_BASE_URL.replace(/\/api\/?$/, "")
        : typeof window !== "undefined"
          ? window.location.origin
          : "http://localhost:5000");

    const socketInstance = io(socketUrl, {
      withCredentials: true,
      auth: {
        token,
      },
    });

    socketInstance.on("connect", () => {
      setIsConnected(true);
      console.log("Socket connected");
    });

    socketInstance.on("disconnect", () => {
      setIsConnected(false);
      console.log("Socket disconnected");
    });

    socketInstance.on("connect_error", (error) => {
      setIsConnected(false);
      console.error("Socket connection error", error.message);

      // If token expired or auth failed, read fresh token and retry
      if (
        error.message?.includes("token") ||
        error.message?.includes("auth") ||
        error.message?.includes("jwt")
      ) {
        const freshToken =
          typeof window !== "undefined"
            ? localStorage.getItem("token") ||
              localStorage.getItem("accessToken")
            : null;
        if (freshToken && freshToken !== token) {
          socketInstance.auth = { token: freshToken };
          socketInstance.connect();
        }
      }
    });

    socketInstance.on("initial_online_users", (userIds) => {
      setOnlineUsers(userIds);
    });

    socketInstance.on("user_online", ({ userId }) => {
      setOnlineUsers((prev) => Array.from(new Set([...prev, userId])));
    });

    socketInstance.on("user_offline", ({ userId }) => {
      setOnlineUsers((prev) => prev.filter((id) => id !== userId));
    });

    // Global Push Notifications
    const handleNotification = (data: {
      title?: string;
      message: string;
      type?: "success" | "error" | "info";
    }) => {
      if (data.type === "success") {
        toast.success(data.message);
      } else if (data.type === "error") {
        toast.error(data.message);
      } else {
        toast(data.message);
      }
    };
    socketInstance.on("notification", handleNotification);
    socketInstance.on("new_notification", handleNotification);

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [me?.id]);

  return (
    <SocketContext.Provider value={{ socket, isConnected, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};
