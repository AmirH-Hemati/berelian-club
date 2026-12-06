"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { Spinner } from "@repo/ui";
import { MessagesSquare } from "lucide-react";

import { useMyActiveRequests } from "@/features/requests/hooks/useMyActiveRequests";
import { ChatLayout } from "@/features/chats/components/ChatLayout";
import { ChatPage } from "@repo/chat";
import { useMarkMessagesAsRead } from "../hooks/useMarkMessagesAsRead";

export default function ChatPageLayout() {
  const { requests, isLoading } = useMyActiveRequests();
  const { markAsRead } = useMarkMessagesAsRead();

  const { requestId } = useParams<{ requestId?: string }>();
  const pathname = usePathname();
  const router = useRouter();

  const handleSelectRequest = (selectedRequestId: string) => {
    if (selectedRequestId !== requestId) {
      markAsRead(selectedRequestId);
    }

    const targetPath = requestId
      ? pathname.replace(/\/[^/]+$/, `/${selectedRequestId}`)
      : `${pathname}/${selectedRequestId}`;

    router.push(targetPath);
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessagesSquare className="size-5" />
          </div>

          <div>
            <h1 className="text-400 font-bold text-foreground">
              گفتگوهای فعال
            </h1>

            <p className="mt-1 text-200 text-muted-foreground">
              مشاهده و مدیریت گفتگوهای مربوط به درخواست‌های تأییدشده
            </p>
          </div>
        </div>
      </div>

      <ChatLayout
        requests={requests}
        selectedRequestId={requestId}
        onSelectRequest={handleSelectRequest}
      >
        <ChatPage />
      </ChatLayout>
    </div>
  );
}
