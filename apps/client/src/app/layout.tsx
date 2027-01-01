import type { Metadata } from "next";

import { Vazirmatn } from "next/font/google";

import { ThemeProvider } from "@/components/providers/ThemeProviders";
import QueryProvider from "@/components/providers/QueryClientProvider";
import ToastProvider from "@/components/providers/ToastProvider";

import { DirectionProvider } from "@repo/ui";

import { AuthListener } from "@/components/AuthListener";

import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "باشگاه مشتریان برلیان",
    template: "%s | باشگاه برلیان",
  },

  description:
    "باشگاه مشتریان سبدگردان برلیان؛ مدیریت قراردادها، پیگیری درخواست‌ها، دریافت اعلان‌ها و دسترسی به خدمات اختصاصی اعضای باشگاه.",

  applicationName: "باشگاه مشتریان برلیان",

  keywords: [
    "برلیان",
    "سبدگردان برلیان",
    "باشگاه مشتریان برلیان",
    "باشگاه مشتریان",
    "سرمایه‌گذاری",
    "مدیریت قرارداد",
    "پیگیری درخواست‌ها",
  ],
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
      className={`${vazirmatn.variable} scroll-smooth`}
    >
      <body className="font-sans antialiased">
        <QueryProvider>
          <AuthListener />

          <DirectionProvider dir="rtl">
            <ThemeProvider
              attribute="class"
              defaultTheme="light"
              enableSystem
              disableTransitionOnChange
            >
              {children}

              <ToastProvider />
            </ThemeProvider>
          </DirectionProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
