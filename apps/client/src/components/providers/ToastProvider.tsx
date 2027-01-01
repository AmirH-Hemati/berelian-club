"use client";

import { ToastContainer } from "react-toastify";
import { useTheme } from "next-themes";

export default function ToastProvider() {
  const { resolvedTheme } = useTheme();

  return (
    <ToastContainer
      position="top-right"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      autoClose={5000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      rtl
      pauseOnFocusLoss
      draggable
      pauseOnHover
      toastClassName="app-toast"
    />
  );
}
