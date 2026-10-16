"use client";

import { AnimatePresence, motion } from "framer-motion";

type CustomToastProps = {
  show: boolean;
  message: string;
  type?: "success" | "error" | "warning";
};

export default function CustomToast({
  show,
  message,
  type = "success",
}: CustomToastProps) {
  const bg =
    type === "error"
      ? "bg-[#b91c1c]"
      : type === "warning"
        ? "bg-[#d97706]"
        : "bg-[#198450]";

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-4 start-4 z-50 pointer-events-none"
        >
          <div
            className={`${bg} text-white px-6 py-2.5 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2`}
          >
            {type === "error" && (
              <span className="text-base leading-none">✕</span>
            )}
            {type === "warning" && (
              <span className="text-base leading-none">⚠️</span>
            )}
            {type === "success" && (
              <span className="text-base leading-none">✓</span>
            )}
            <span>{message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
