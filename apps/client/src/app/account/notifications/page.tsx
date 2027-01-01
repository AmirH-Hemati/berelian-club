import { Bell } from "lucide-react";
import { Suspense } from "react";

import Spinner from "@/components/spinner/Spinner";
import NotificationsList from "@/features/account/notifications/components/NotificationsList";

export default function NotificationsPage() {
  return (
    <div
      dir="rtl"
      className="mx-auto w-full max-w-5xl space-y-4 p-3 sm:space-y-5 sm:p-5"
    >
      {/* Page header */}
      <div className="flex items-center gap-3">
        <div
          className="
            flex size-11 shrink-0 items-center justify-center
            rounded-xl bg-primary/10 text-primary
            sm:size-12
          "
        >
          <Bell className="size-5 sm:size-6" strokeWidth={1.8} />
        </div>

        <div className="min-w-0 space-y-0.5">
          <h1 className="text-400 font-bold leading-tight text-foreground">
            اعلان‌ها
          </h1>

          <p className="text-200 leading-6 text-muted-foreground">
            تمام پیام‌ها و رویدادهای مرتبط با حساب کاربری شما
          </p>
        </div>
      </div>

      <Suspense fallback={<Spinner />}>
        <NotificationsList />
      </Suspense>
    </div>
  );
}
