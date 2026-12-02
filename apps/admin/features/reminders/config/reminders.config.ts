import { Cake, FileWarning, FileCheck } from "lucide-react";

export const remindersConfig = [
  {
    type: "birthday",
    label: "تبریک تولد",
    description: "ارسال پیامک تبریک در روز تولد کاربران",
    icon: Cake,
    href: "/settings/reminders/birthday",
    enabled: true,
  },
  {
    type: "contract-expiry",
    label: "پایان قرارداد",
    description: "یادآوری اتمام قرارداد سرمایه‌گذاران",
    icon: FileWarning,
    href: "/settings/reminders/contract-expiry",
    enabled: false,
  },
  {
    type: "contract-start",
    label: "شروع قرارداد",
    description: "یادآوری شروع قرارداد",
    icon: FileCheck,
    href: "/settings/reminders/contract-start",
    enabled: false,
  },
] as const;
