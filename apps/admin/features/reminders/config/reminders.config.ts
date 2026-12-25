import { Cake, FileCheck, CalendarCheck, type LucideIcon } from "lucide-react";

export type ReminderType =
  "birthday" | "request_approved" | "consultation_approved";

export type ReminderConfig = {
  type: ReminderType;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
  background: string;
};

export const remindersConfig: ReminderConfig[] = [
  {
    type: "birthday",
    label: "تبریک تولد",
    description: "ارسال خودکار پیامک تبریک در روز تولد کاربران",
    icon: Cake,
    color: "text-pink-600 dark:text-pink-400",
    background: "bg-pink-500/10",
  },
  {
    type: "request_approved",
    label: "تأیید درخواست",
    description: "ارسال پیامک پس از تأیید درخواست کاربر",
    icon: FileCheck,
    color: "text-blue-600 dark:text-blue-400",
    background: "bg-blue-500/10",
  },
  {
    type: "consultation_approved",
    label: "تأیید مشاوره",
    description: "ارسال پیامک پس از تأیید مشاوره کاربر",
    icon: CalendarCheck,
    color: "text-violet-600 dark:text-violet-400",
    background: "bg-violet-500/10",
  },
];
