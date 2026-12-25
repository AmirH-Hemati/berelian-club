"use client";

import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { Spinner } from "@repo/ui";
import { MessagesSquare } from "lucide-react";

import { useMyActiveRequests } from "@/features/requests/hooks/useMyActiveRequests";
import { ChatLayout } from "@/features/chats/components/ChatLayout";
import { ChatPage } from "@repo/chat";
import { useMarkMessagesAsRead } from "../hooks/useMarkMessagesAsRead";
import { SendFileModal } from "@/features/files/components/SendFileModal";

export default function ChatPageLayout() {
  const { requests, pagination, isLoading } = useMyActiveRequests();
  const { markAsRead } = useMarkMessagesAsRead();

  const { requestId } = useParams<{ requestId?: string }>();
  const pathname = usePathname();
  const router = useRouter();

  const searchParams = useSearchParams();

  const handleSelectRequest = (selectedRequestId: string) => {
    if (selectedRequestId !== requestId) {
      markAsRead(selectedRequestId);
    }

    const targetPath = requestId
      ? pathname.replace(/\/[^/]+$/, `/${selectedRequestId}`)
      : `${pathname}/${selectedRequestId}`;

    const queryString = searchParams.toString();

    router.push(queryString ? `${targetPath}?${queryString}` : targetPath, {
      scroll: false,
    });
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="flex h-[calc(100dvh-5rem)] flex-col gap-5 overflow-hidden">
      {/* Page Header */}
      <div className="shrink-0">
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

      <div className="min-h-0 flex-1 overflow-hidden">
        <ChatLayout
          requests={requests}
          selectedRequestId={requestId}
          onSelectRequest={handleSelectRequest}
          page={pagination?.page}
          totalPages={pagination?.totalPages}
        >
          <ChatPage
            renderSendFileIconAction={({
              userId,
              userName,
              conversationId,
            }) => (
              <SendFileModal
                userId={userId}
                userName={userName}
                conversationId={conversationId}
                iconChat
              />
            )}
          />
        </ChatLayout>
      </div>
    </div>
  );
}
