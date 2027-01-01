import type { Metadata } from "next";

import { Vazirmatn } from "next/font/google";

import "./globals.css";

import { ThemeProvider } from "@/components/providers/ThemeProvider";
import QueryProvider from "@/components/providers/QueryProvider";
import ToastProvider from "@/components/providers/ToastProvider";

import { DirectionProvider } from "@repo/ui";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "پنل مدیریت باشگاه برلیان",
    template: "%s | باشگاه برلیان",
  },

  description: "سامانه مدیریت و راهبری باشگاه مشتریان سبدگردان برلیان",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={vazirmatn.variable}
    >
      <body className="font-sans antialiased" suppressHydrationWarning>
        <DirectionProvider dir="rtl">
          <QueryProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="light"
              enableSystem
              disableTransitionOnChange
            >
              {children}

              <ToastProvider />
            </ThemeProvider>
          </QueryProvider>
        </DirectionProvider>
      </body>
    </html>
  );
}
