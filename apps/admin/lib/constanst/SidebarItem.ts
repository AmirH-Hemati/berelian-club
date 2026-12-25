import {
  CalendarClock,
  ClipboardCheck,
  FileText,
  FileSignature,
  FolderOpen,
  LayoutDashboard,
  Users,
  MessageSquareText,
  Megaphone,
  MessagesSquare,
  BellRing,
  type LucideIcon,
} from "lucide-react";

type SidebarItem = {
  label: string;
  icon: LucideIcon;
  href: string;
};

type SidebarGroup = {
  label: string;
  items: SidebarItem[];
};

export const sidebarData: SidebarGroup[] = [
  {
    label: "عمومی",
    items: [
      {
        label: "داشبورد",
        icon: LayoutDashboard,
        href: "/",
      },
    ],
  },
  {
    label: "مدیریت کاربران و خدمات",
    items: [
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
    ],
  },
  {
    label: "مدیریت اسناد",
    items: [
      {
        label: "فایل‌ها",
        icon: FolderOpen,
        href: "/files",
      },
      {
        label: "مدیریت قراردادها",
        icon: FileSignature,
        href: "/contract",
      },
      {
        label: "پیگیری گزارش‌ها",
        icon: ClipboardCheck,
        href: "/followUps",
      },
    ],
  },
  {
    label: "مدیریت پیامک",
    items: [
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
      {
        label: "یادآورهای پیامکی",
        icon: BellRing,
        href: "/remindersSettings",
      },
    ],
  },
];
