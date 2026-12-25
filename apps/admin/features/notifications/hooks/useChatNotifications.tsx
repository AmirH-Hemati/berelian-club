"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useSocket } from "@repo/chat";
import { MessageSquareText, ArrowLeft, Bell } from "lucide-react";

interface ChatNotificationPayload {
  _id: string;
  conversationId: string;
  requestId: string;
  sender: {
    firstName: string;
    lastName: string;
  };
  content: string;
  createdAt: string;
}

export function useChatNotifications() {
  const { socket, isConnected } = useSocket();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleChatNotification = (notification: ChatNotificationPayload) => {
      const isAccountPanel = pathname.startsWith("/account");

      const isCurrentConversation =
        pathname === `/myActiveConversations/${notification.requestId}` ||
        pathname === `/chat/${notification.requestId}` ||
        pathname === `/account/chat/${notification.requestId}`;

      const chatPath = isAccountPanel
        ? `/account/chat/${notification.requestId}`
        : `/chat/${notification.requestId}`;

      if (isCurrentConversation) return;
      if (pathname === chatPath) return;

      const senderName = `${notification.sender.firstName} ${notification.sender.lastName}`;

      const initials = `${notification.sender.firstName?.[0] ?? ""}${notification.sender.lastName?.[0] ?? ""}`;

      toast(
        <button
          type="button"
          dir="rtl"
          onClick={() => {
            toast.dismiss(notification._id);
            router.push(chatPath);
          }}
          className="group flex w-full flex-col text-right"
        >
          {/* Header */}
          <div className="flex w-full items-center gap-3">
            <div className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <MessageSquareText size={23} strokeWidth={2} />

              <span className="absolute -left-1 -top-1 flex size-4 items-center justify-center rounded-full border-2 border-white bg-primary dark:border-gray-900">
                <span className="size-1.5 rounded-full bg-white" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate   text-200   font-bold text-gray-900 dark:text-white">
                  {senderName}
                </p>

                <span className="flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary">
                  <Bell size={11} />
                  پیام جدید
                </span>
              </div>

              <p className="mt-1   text-100   text-gray-500 dark:text-gray-400">
                برای شما پیام ارسال کرده است
              </p>
            </div>
          </div>

          {/* Message */}
          <div className="mt-3 rounded-xl bg-gray-50 px-3 py-2.5 dark:bg-gray-800/80">
            <p className="line-clamp-2 break-words   text-200   leading-6 text-gray-700 dark:text-gray-200">
              {notification.content}
            </p>
          </div>

          {/* Footer */}
          <div className="mt-3 flex w-full items-center justify-between">
            <span className="  text-100   font-semibold text-primary">
              مشاهده گفتگو
            </span>

            <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:-translate-x-1">
              <ArrowLeft size={15} />
            </span>
          </div>
        </button>,
        {
          toastId: notification._id,
          position: "bottom-right",
          autoClose: 6000,
          closeOnClick: false,
          pauseOnHover: true,
          draggable: true,
          rtl: true,
          icon: false,
          className:
            "!overflow-hidden !rounded-2xl !border !border-gray-200 !border-r-4 !border-r-primary !bg-white !p-3.5 !shadow-2xl dark:!border-gray-700 dark:!border-r-primary dark:!bg-gray-900",
        },
      );
    };

    socket.on("chat:notification", handleChatNotification);

    return () => {
      socket.off("chat:notification", handleChatNotification);
    };
  }, [socket, isConnected, pathname, router]);
}
