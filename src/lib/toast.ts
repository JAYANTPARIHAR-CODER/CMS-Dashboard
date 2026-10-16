import toast from "react-hot-toast";

/**
 * Converts technical or raw API error messages into human-understandable text.
 */
export function formatHumanErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (!error) return fallback;

  let raw = "";
  if (typeof error === "string") {
    raw = error;
  } else if (error instanceof Error) {
    raw = error.message;
  } else if (typeof error === "object" && error !== null && "message" in error) {
    raw = String((error as any).message);
  } else {
    raw = String(error);
  }

  const lower = raw.toLowerCase();

  if (
    lower.includes("failed to fetch") ||
    lower.includes("networkerror") ||
    lower.includes("econnrefused") ||
    lower.includes("unreachable")
  ) {
    return "Unable to connect to the server. Please check your internet connection.";
  }

  if (
    lower.includes("invalid credential") ||
    lower.includes("invalid client") ||
    lower.includes("wrong password") ||
    lower.includes("incorrect password")
  ) {
    return "Invalid credentials. Please check your email/ID and password.";
  }

  if (
    lower.includes("401") ||
    lower.includes("unauthorized") ||
    lower.includes("token expired") ||
    lower.includes("jwt")
  ) {
    return "Your session has expired. Please log in again.";
  }

  if (lower.includes("403") || lower.includes("forbidden")) {
    return "You do not have permission to perform this action.";
  }

  if (lower.includes("404") || lower.includes("not found")) {
    return "The requested record could not be found.";
  }

  if (
    lower.includes("500") ||
    lower.includes("internal server") ||
    lower.includes("unexpected token") ||
    lower.includes("json at position")
  ) {
    return "The server encountered a temporary issue. Please try again in a moment.";
  }

  // If the error message is already user-facing and clean, return it
  if (raw.length > 0 && raw.length < 120 && !raw.includes("TypeError") && !raw.includes("ReferenceError")) {
    return raw;
  }

  return fallback;
}

export const showToast = {
  success: (message: string) => {
    return toast.success(message, {
      style: {
        borderRadius: "12px",
        background: "#073933",
        color: "#fff",
        fontSize: "13px",
        fontWeight: "500",
      },
      iconTheme: {
        primary: "#10b981",
        secondary: "#ffffff",
      },
    });
  },

  error: (errorOrMessage: unknown, fallback?: string) => {
    const text = formatHumanErrorMessage(errorOrMessage, fallback);
    return toast.error(text, {
      style: {
        borderRadius: "12px",
        background: "#ffffff",
        color: "#991b1b",
        border: "1px solid #fecaca",
        fontSize: "13px",
        fontWeight: "500",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.08)",
      },
      iconTheme: {
        primary: "#ef4444",
        secondary: "#ffffff",
      },
    });
  },

  warning: (message: string) => {
    return toast(message, {
      icon: "⚠️",
      style: {
        borderRadius: "12px",
        background: "#ffffff",
        color: "#92400e",
        border: "1px solid #fde68a",
        fontSize: "13px",
        fontWeight: "500",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.08)",
      },
    });
  },

  info: (message: string) => {
    return toast(message, {
      icon: "ℹ️",
      style: {
        borderRadius: "12px",
        background: "#ffffff",
        color: "#073933",
        border: "1px solid #d9ecff",
        fontSize: "13px",
        fontWeight: "500",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.08)",
      },
    });
  },
};

export default showToast;
