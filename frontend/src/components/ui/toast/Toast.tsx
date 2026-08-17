"use client";

import { motion } from "framer-motion";
import React from "react";

interface ToastProps {
  type: "success" | "error";
  message: string;
}

export default function Toast({ type, message }: ToastProps) {
  const isSuccess = type === "success";

  return (
    <motion.div
      initial={{ opacity: 0, y: -12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.98 }}
      transition={{ duration: 0.16 }}
      className="w-full max-w-sm rounded-2xl border shadow-2xl"
    >
      <div
        className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-sm ${
          isSuccess
            ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/90 dark:border-emerald-700 dark:text-emerald-200"
            : "bg-red-50 border-red-200 text-red-800 dark:bg-red-900/90 dark:border-red-700 dark:text-red-200"
        }`}
      >
        <div className="mt-0.5 flex h-9 w-9 flex-none items-center justify-center rounded-full bg-white text-lg shadow-sm dark:bg-gray-900">
          {isSuccess ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-emerald-500 dark:text-emerald-400">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-red-500 dark:text-red-400">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4" />
              <path d="M12 16h.01" />
            </svg>
          )}
        </div>
        <div className="text-sm leading-6">
          <p className="font-semibold">{isSuccess ? "Éxito" : "Error"}</p>
          <p>{message}</p>
        </div>
      </div>
    </motion.div>
  );
}
