import { Bell } from "lucide-react";

import NotificationsList from "@/features/notifications/components/NotificationsList";
import PageHeader from "@/components/PageHeader";

export default function NotificationsPage() {
  return (
    <div className="space-y-6 mt-5">
      <PageHeader
        title="اعلان‌ها"
        description="تمام پیام‌ها و رویدادهای مرتبط با حساب کاربری شما"
        icon={Bell}
      />

      <NotificationsList />
    </div>
  );
}
