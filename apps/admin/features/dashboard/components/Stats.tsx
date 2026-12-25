"use client";

import { Card, CardContent, StatsSkeleton } from "@repo/ui";
import type { LucideIcon } from "lucide-react";

export interface StatItem {
  title: string;
  value: number | string;
  suffix?: string;
  icon: LucideIcon;
}

interface StatsProps {
  items: StatItem[];
  isLoading?: boolean;
}

const themes = [
  {
    card: "border-blue-500/20 bg-gradient-to-bl from-blue-500/10 via-card to-card",
    icon: "border-blue-500/20 bg-blue-500/15 text-blue-600 dark:text-blue-400",
    accent: "bg-blue-500",
  },
  {
    card: "border-amber-500/20 bg-gradient-to-bl from-amber-500/10 via-card to-card",
    icon: "border-amber-500/20 bg-amber-500/15 text-amber-600 dark:text-amber-400",
    accent: "bg-amber-500",
  },
  {
    card: "border-violet-500/20 bg-gradient-to-bl from-violet-500/10 via-card to-card",
    icon: "border-violet-500/20 bg-violet-500/15 text-violet-600 dark:text-violet-400",
    accent: "bg-violet-500",
  },
  {
    card: "border-emerald-500/20 bg-gradient-to-bl from-emerald-500/10 via-card to-card",
    icon: "border-emerald-500/20 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    accent: "bg-emerald-500",
  },
];

const numberFormatter = new Intl.NumberFormat("fa-IR");

export default function Stats({ items, isLoading = false }: StatsProps) {
  if (isLoading) return <StatsSkeleton />;

  return (
    <div dir="rtl" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item, index) => {
        const Icon = item.icon;
        const theme = themes[index % themes.length];

        return (
          <Card
            key={item.title}
            className={`
              group relative overflow-hidden
              rounded-xl shadow-sm
              transition-all duration-200
              hover:-translate-y-0.5 hover:shadow-md
              ${theme.card}
            `}
          >
            {/* Color Accent */}
            <div
              className={`
                absolute right-4 top-0
                h-0.5 w-10 rounded-b-full
                opacity-70
                ${theme.accent}
              `}
            />

            <CardContent className="flex items-center gap-3 p-3 sm:p-4">
              {/* Icon */}
              <div
                className={`
                  flex size-11 shrink-0
                  items-center justify-center
                  rounded-xl border
                  transition-transform duration-200
                  group-hover:scale-105
                  ${theme.icon}
                `}
              >
                <Icon className="size-5" strokeWidth={1.8} />
              </div>

              {/* Content */}
              <div className="min-w-0 space-y-1">
                <p className="  text-100   font-medium leading-5 text-muted-foreground">
                  {item.title}
                </p>

                <div className="flex flex-wrap items-baseline gap-1">
                  <span className="text-2xl font-bold leading-none tracking-tight tabular-nums text-foreground">
                    {typeof item.value === "number"
                      ? numberFormatter.format(item.value)
                      : item.value}
                  </span>

                  {item.suffix && (
                    <span className="  text-100   text-muted-foreground">
                      {item.suffix}
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
