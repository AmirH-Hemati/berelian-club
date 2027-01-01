"use client";

import Link from "next/link";

import { Button, Spinner, cn } from "@repo/ui";

import {
  Bell,
  Check,
  CheckCheck,
  Inbox,
  RefreshCw,
  Trash2,
} from "lucide-react";

import type { NotificationType } from "@repo/schema";

import { formatDate } from "@/utils/helper";

import { useMarkAllNotificationsAsRead } from "../hooks/useMarkAllNotificationsAsRead";
import { useMarkNotificationAsRead } from "../hooks/useMarkNotificationAsRead";
import { useMyNotifications } from "../hooks/useMyNotifications";
import { useUnreadNotificationsCount } from "../hooks/useUnreadNotificationsCount";


import { notificationTypes } from "../data/notificationTypes";
import { NotificationFilter } from "./NotificationFilter";
import { PaginationControls } from "../../files/components/PaginationControls";

export default function NotificationsList() {
  const { notifications, pagination, isLoading, isError, refetch } =
    useMyNotifications();

  const { markAllAsRead, isMarkingAll } = useMarkAllNotificationsAsRead();

  const { markAsRead, isMarking } = useMarkNotificationAsRead();

  const { unreadCount } = useUnreadNotificationsCount();

  const hasNotifications = notifications.length > 0;

  const hasReadNotifications = notifications.some(
    (notification: NotificationType) => notification.isRead,
  );

  return (
    <div dir="rtl" className="space-y-3 sm:space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <NotificationFilter />
        </div>

        {(unreadCount > 0 || hasReadNotifications) && (
          <div className="flex flex-wrap items-center gap-1">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="
                  h-9 gap-1.5 rounded-lg px-2.5
                  text-100 text-primary
                  hover:bg-primary/10 hover:text-primary
                "
                onClick={() => markAllAsRead()}
                disabled={isMarkingAll}
              >
                {isMarkingAll ? (
                  <Spinner className="size-4" />
                ) : (
                  <CheckCheck className="size-4" />
                )}
                خواندن همه
              </Button>
            )}

            {hasReadNotifications && (
              <Button
                variant="ghost"
                size="sm"
                className="
                  h-9 gap-1.5 rounded-lg px-2.5
                  text-100 text-destructive
                  hover:bg-destructive/10
                  hover:text-destructive
                "
              >
                <Trash2 className="size-4" />
                حذف خوانده‌شده‌ها
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="flex min-h-48 items-center justify-center">
          <Spinner className="size-6 text-primary" />
        </div>
      ) : isError ? (
        /* Error */
        <div
          className="
            flex min-h-48 flex-col items-center
            justify-center gap-3 rounded-xl
            border border-border/60 bg-card p-4
          "
        >
          <RefreshCw className="size-6 text-destructive" />

          <p className="text-200 text-muted-foreground">
            دریافت اعلان‌ها با مشکل مواجه شد.
          </p>

          <Button variant="outline" size="sm" onClick={() => refetch()}>
            تلاش مجدد
          </Button>
        </div>
      ) : !hasNotifications ? (
        /* Empty state */
        <div
          className="
            flex min-h-56 flex-col items-center
            justify-center gap-3 rounded-xl
            border border-dashed border-border
            bg-card p-4
          "
        >
          <div
            className="
              flex size-12 items-center justify-center
              rounded-xl bg-muted text-muted-foreground
            "
          >
            <Inbox className="size-6" />
          </div>

          <div className="space-y-1 text-center">
            <p className="text-300 font-semibold">صندوق اعلان‌ها خالی است</p>

            <p className="text-100 text-muted-foreground">
              به محض دریافت اعلان جدید، آن را در این قسمت مشاهده می‌کنید.
            </p>
          </div>
        </div>
      ) : (
        /* Notifications */
        <div
          className="
            overflow-hidden rounded-xl
            border border-border/70 bg-card
          "
        >
          {notifications.map((notif: NotificationType, index: number) => {
            const config = notificationTypes[
              notif.type as keyof typeof notificationTypes
            ] ?? {
              icon: Bell,
              className: "bg-muted text-muted-foreground",
            };

            const Icon = config.icon;

            return (
              <article
                key={notif._id}
                className={cn(
                  "relative flex items-start gap-2.5",
                  "px-3 py-3 sm:gap-3 sm:px-4 sm:py-3.5",
                  "transition-colors",
                  index > 0 && "border-t border-border/60",
                  notif.isRead
                    ? "bg-card hover:bg-muted/30"
                    : "bg-primary/[0.04] hover:bg-primary/[0.07] dark:bg-primary/[0.08]",
                )}
              >
                {/* Notification icon */}
                <div
                  className={cn(
                    "flex size-9 shrink-0 items-center",
                    "justify-center rounded-lg sm:size-10",
                    config.className,
                  )}
                >
                  <Icon className="size-[18px] sm:size-5" strokeWidth={1.8} />
                </div>

                {/* Notification content */}
                <div className="min-w-0 flex-1 space-y-1">
                  {/* Title */}
                  <div className="flex items-center gap-2">
                    <h3
                      className={cn(
                        "text-200 leading-6 text-foreground",
                        notif.isRead ? "font-medium" : "font-semibold",
                      )}
                    >
                      {notif.link ? (
                        <Link
                          href={notif.link}
                          className="
                            outline-none
                            after:absolute after:inset-0
                            focus-visible:after:ring-2
                            focus-visible:after:ring-inset
                            focus-visible:after:ring-primary
                          "
                          onClick={() => {
                            if (!notif.isRead) {
                              markAsRead(notif._id);
                            }
                          }}
                        >
                          {notif.title}
                        </Link>
                      ) : (
                        notif.title
                      )}
                    </h3>

                    {!notif.isRead && (
                      <span
                        className="size-2 shrink-0 rounded-full bg-primary"
                        aria-label="خوانده‌نشده"
                      />
                    )}
                  </div>

                  {/* Message */}
                  <p
                    className={cn(
                      "text-100 leading-6 sm:text-200",
                      "break-words",
                      notif.isRead
                        ? "text-muted-foreground"
                        : "text-foreground/80",
                    )}
                  >
                    {notif.message}
                  </p>

                  {/* Date and action */}
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-100 text-muted-foreground">
                      {formatDate(notif.createdAt)}
                    </span>

                    {!notif.isRead && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="
                          relative z-10 h-7 gap-1
                          rounded-md px-2 text-100
                          text-primary
                          hover:bg-primary/10
                          hover:text-primary
                        "
                        disabled={isMarking}
                        onClick={() => markAsRead(notif._id)}
                      >
                        <Check className="size-3.5" />
                        خواندم
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !isError && (pagination?.totalPages ?? 0) > 1 && (
        <div className="pt-2">
          <PaginationControls
            page={pagination.page}
            totalPages={pagination.totalPages}
          />
        </div>
      )}
    </div>
  );
}
