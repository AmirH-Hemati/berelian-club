"use client";

import Link from "next/link";

import { Badge, Button, Spinner, cn } from "@repo/ui";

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
import { PaginationControls } from "@/features/files/components/PaginationControls";
import { NotificationFilter } from "./NotificationFilter";

export default function NotificationsList() {
  const { notifications, pagination, isLoading, isError, refetch } =
    useMyNotifications();

  const { markAllAsRead, isMarkingAll } = useMarkAllNotificationsAsRead();
  const { markAsRead, isMarking } = useMarkNotificationAsRead();
  const { unreadCount } = useUnreadNotificationsCount();

  const hasNotifications = notifications.length > 0;
  const hasReadNotifications = notifications.some(
    (notification) => notification.isRead,
  );

  return (
    <div className="space-y-5">
      {/* List toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-foreground">اعلان‌های شما</h2>

          {unreadCount > 0 && (
            <Badge
              variant="secondary"
              className="rounded-full bg-primary/10 text-primary"
            >
              {unreadCount} خوانده‌نشده
            </Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <NotificationFilter />

          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-10 gap-2 text-primary hover:bg-primary/10"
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
              className="h-10 gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
              disabled
            >
              <Trash2 className="size-4" />
              حذف خوانده‌شده‌ها
            </Button>
          )}
        </div>
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Spinner className="size-7" />
        </div>
      ) : isError ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <RefreshCw className="size-5" />
          </div>

          <p className="text-sm text-muted-foreground">
            دریافت اعلان‌ها با مشکل مواجه شد.
          </p>

          <Button variant="outline" size="sm" onClick={() => refetch()}>
            تلاش مجدد
          </Button>
        </div>
      ) : !hasNotifications ? (
        <div className="flex min-h-72 flex-col items-center justify-center gap-4">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Inbox className="size-8" />
          </div>

          <div className="space-y-1 text-center">
            <p className="font-semibold">صندوق اعلان‌ها خالی است</p>

            <p className="text-sm text-muted-foreground">
              به محض دریافت اعلان جدید، آن را در این قسمت مشاهده می‌کنید.
            </p>
          </div>
        </div>
      ) : (
        /* Notifications */
        <div className="space-y-3">
          {notifications.map((notif: NotificationType) => {
            const config = notificationTypes[
              notif.type as keyof typeof notificationTypes
            ] ?? {
              icon: Bell,
              className: "bg-muted text-muted-foreground",
            };

            const Icon = config.icon;

            const content = (
              <div
                className={cn(
                  "group relative flex gap-4 rounded-xl border p-4",
                  "transition-all duration-200",
                  notif.isRead
                    ? [
                        "border-border/70",
                        "bg-transparent",
                        "hover:border-primary/20",
                        "hover:bg-muted/30",
                      ]
                    : [
                        "border-primary/20",
                        "bg-primary/[0.035]",
                        "hover:border-primary/30",
                        "hover:bg-primary/[0.06]",
                      ],
                )}
              >
                {/* Icon */}
                <div
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-xl",
                    config.className,
                  )}
                >
                  <Icon className="size-5" />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <h3
                      className={cn(
                        "text-sm leading-6",
                        notif.isRead
                          ? "font-medium text-foreground"
                          : "font-semibold text-foreground",
                      )}
                    >
                      {notif.title}
                    </h3>

                    {!notif.isRead && (
                      <span className="size-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </div>

                  <p className="text-sm leading-7 text-muted-foreground">
                    {notif.message}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-muted-foreground">
                      {formatDate(notif.createdAt)}
                    </span>

                    {!notif.isRead && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1.5 px-2 text-xs text-muted-foreground hover:text-primary"
                        disabled={isMarking}
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          markAsRead(notif._id);
                        }}
                      >
                        <Check className="size-3.5" />
                        خواندم
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );

            return notif.link ? (
              <Link
                key={notif._id}
                href={notif.link}
                onClick={() => {
                  if (!notif.isRead) markAsRead(notif._id);
                }}
                className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {content}
              </Link>
            ) : (
              <div key={notif._id}>{content}</div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !isError && (pagination?.totalPages ?? 0) > 1 && (
        <div className="pt-4">
          <PaginationControls
            page={pagination.page}
            totalPages={pagination.totalPages}
          />
        </div>
      )}
    </div>
  );
}
