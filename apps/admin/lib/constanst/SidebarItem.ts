import {
  CalendarClock,
  ClipboardCheck,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Users,
  MessageSquareText,
  Megaphone,
  MessagesSquare,
} from "lucide-react";

export const sidebarData = [
  {
    label: "داشبورد",
    icon: LayoutDashboard,
    href: "/",
  },
  {
    label: "کاربران",
    icon: Users,
    href: "/users",
  },
  {
    label: "مشاوره‌ها",
    icon: CalendarClock,
    href: "/appointments",
  },
  {
    label: "درخواست‌ها",
    icon: FileText,
    href: "/requests",
  },
  {
    label: "گفتگوهای فعال",
    icon: MessagesSquare,
    href: "/myActiveConversations",
  },
  {
    label: "فایل‌ها",
    icon: FolderOpen,
    href: "/files",
  },
  {
    label: "پیگیری گزارشات",
    icon: ClipboardCheck,
    href: "/followUps",
  },
  {
    label: "قالب‌های پیامکی",
    icon: MessageSquareText,
    href: "/smsTemplates",
  },
  {
    label: "کمپین‌های پیامکی",
    icon: Megaphone,
    href: "/smsCampaigns",
  },
];
