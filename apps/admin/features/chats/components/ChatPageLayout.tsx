"use client";

import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import { Spinner, useSidebar } from "@repo/ui";
import { MessagesSquare } from "lucide-react";

import PageHeader from "@/components/PageHeader";
import SearchFilter from "@/components/SearchFilter";
import { SortSelect } from "@/components/SortSelect";

import { useMyActiveRequests } from "@/features/requests/hooks/useMyActiveRequests";
import { ChatLayout } from "@/features/chats/components/ChatLayout";
import { ChatPage } from "@repo/chat";
import { useMarkMessagesAsRead } from "../hooks/useMarkMessagesAsRead";
import { SendFileModal } from "@/features/files/components/SendFileModal";
import { useEffect } from "react";

export default function ChatPageLayout() {
  const { requests, pagination, isLoading } = useMyActiveRequests();
  const { markAsRead } = useMarkMessagesAsRead();

  const { requestId } = useParams<{ requestId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const { setOpen, setOpenMobile, isMobile } = useSidebar();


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

  useEffect(() => {
    if (isMobile) {
      setOpenMobile(false);
    } else {
      setOpen(false);
    }
  }, [isMobile, setOpen, setOpenMobile]);

  if (isLoading) {
    return (
      <div className="flex min-h-72 items-center justify-center">
        <Spinner className="size-7" />
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="flex flex-col gap-5"
    >
      {/* Page Header */}
      <PageHeader
        title="گفتگوهای فعال"
        description="مشاهده و مدیریت گفتگوهای مربوط به درخواست‌های تأییدشده"
        icon={MessagesSquare}
      />

      {/* Filters */}
      <div className="flex shrink-0 flex-wrap justify-between items-center gap-3">
        <SearchFilter />

        <SortSelect
          items={[
            { label: "جدیدترین", value: "-createdAt" },
            { label: "قدیمی‌ترین", value: "createdAt" },
          ]}
        />
      </div>

      {/* Requests & Chat */}
      <div className="min-h-0 flex-1">
        <ChatLayout
          requests={requests ?? []}
          selectedRequestId={requestId}
          onSelectRequest={handleSelectRequest}
          page={pagination?.page ?? 1}
          totalPages={pagination?.totalPages ?? 1}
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
