"use client";

import Image from "next/image";

import shadow from "@/../public/shadow.svg";

import dashboardPage from "@/../public/dashboard.png";
import dashboardDarkPage from "@/../public/dashboardDark.png";

import requestsPage from "@/../public/requestsPage.png";
import requestsDarkPage from "@/../public/requestsDarkPage.png";

import appointmentsPage from "@/../public/appoinementsPage.png";
import appointmentsDarkPage from "@/../public/appoinementsDarkPage.png";

import learningPage from "@/../public/learningPage.png";
import learningDarkPage from "@/../public/learningDarkPage.png";

import Styles from "./screenShots.module.css";

import { cn } from "@repo/ui";
import { useActive } from "@/components/Active.provider";

const screenshots = [
  {
    light: dashboardPage,
    dark: dashboardDarkPage,
    alt: "داشبورد",
  },
  {
    light: requestsPage,
    dark: requestsDarkPage,
    alt: "درخواست‌ها",
  },
  {
    light: appointmentsPage,
    dark: appointmentsDarkPage,
    alt: "نوبت‌ها",
  },
  {
    light: learningPage,
    dark: learningDarkPage,
    alt: "آموزش‌ها",
  },
];

export default function ScreenShots() {
  const { activeIndex } = useActive();

  return (
    <div className={Styles.test}>
      <Image className={Styles.shadow} src={shadow} alt="" />

      {screenshots.map((screenshot, index) => (
        <div
          key={screenshot.alt}
          className={cn(
            Styles.image,
            index === activeIndex && "opacity-100! z-20!",
          )}
        >
          <Image
            src={screenshot.light}
            alt={screenshot.alt}
            className="block dark:hidden"
          />

          <Image
            src={screenshot.dark}
            alt={screenshot.alt}
            className="hidden dark:block"
          />
        </div>
      ))}

      <ol className="absolute left-1 top-1/2 z-30 flex -translate-y-1/2 flex-col gap-1">
        {screenshots.map((screenshot, index) => (
          <li
            key={screenshot.alt}
            className={cn(
              "h-1.5 w-1.5 rounded-full bg-white opacity-50 transition-all",
              index === activeIndex && "h-10 opacity-100",
            )}
          />
        ))}
      </ol>
    </div>
  );
}
