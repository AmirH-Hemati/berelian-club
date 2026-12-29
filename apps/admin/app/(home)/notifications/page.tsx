import { Bell } from "lucide-react";

import NotificationsList from "@/features/notifications/components/NotificationsList";
import PageHeader from "@/components/PageHeader";

export default function NotificationsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <PageHeader
        title="اعلان‌ها"
        description="تمام پیام‌ها و رویدادهای مرتبط با حساب کاربری شما"
        icon={Bell}
      />

      <NotificationsList />
    </div>
  );
}
