"use client";

import { PaginationControls } from "@/features/files/components/PaginationControls";
import { RequestType } from "@repo/schema";

import {
  Card,
  ScrollArea,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
} from "@repo/ui";
import { ReactNode } from "react";

type RequestTypeWithUnreadCount = RequestType & { unreadCount: number };
type Props = {
  requests: RequestTypeWithUnreadCount[];
  selectedRequestId?: string;
  onSelectRequest: (requestId: string) => void;
  children: ReactNode;
  page: number;
  totalPages: number;
};

const requestTypeLabels: Record<RequestType["type"], string> = {
  renew_contract: "تمدید قرارداد",
  increase_capital: "افزایش سرمایه",
  decrease_capital: "کاهش سرمایه",
  cancel_contract: "لغو قرارداد",
};

export function ChatLayout({
  requests,
  selectedRequestId,
  onSelectRequest,
  children,
  totalPages,
  page,
}: Props) {
  return (
    <div
      dir="rtl"
      className="grid h-full min-h-0 grid-cols-1 gap-4 overflow-hidden lg:grid-cols-[320px_minmax(0,1fr)]"
    >
      <Card className="flex h-full min-h-0 flex-col overflow-hidden">
        <ScrollArea className="min-h-0 flex-1">
          <div className="space-y-1.5 p-2 divide-y-2">
            {requests.length === 0 ? (
              <p className="py-8 text-center text-200 text-muted-foreground">
                درخواست فعالی وجود ندارد.
              </p>
            ) : (
              requests.map((request) => {
                const isSelected = request._id === selectedRequestId;

                const imageUrl = request.investor?.photo
                  ? `https://api.berelianbg.ir/images/users/${request.investor.photo}`
                  : undefined;

                return (
                  <button
                    key={request._id}
                    type="button"
                    onClick={() => onSelectRequest(request._id)}
                    className={`w-full rounded-xl border p-3 text-right transition-all ${
                      isSelected
                        ? "border-primary/30 bg-primary/5 shadow-sm"
                        : "border-transparent hover:border-border hover:bg-accent/60"
                    }`}
                  >
                    <div className="flex min-w-0 items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`size-2 shrink-0 rounded-full ${
                            isSelected ? "bg-primary" : "bg-muted-foreground/30"
                          }`}
                        />

                        <p className="truncate text-200 font-semibold">
                          درخواست {requestTypeLabels[request.type]}
                        </p>
                      </div>

                      {request.unreadCount > 0 && (
                        <Badge
                          variant="destructive"
                          className="size-5 shrink-0 justify-center rounded-full p-0 text-100"
                        >
                          {request.unreadCount > 99
                            ? "99+"
                            : request.unreadCount}
                        </Badge>
                      )}
                    </div>

                    <div className="mt-3 flex items-center gap-2 pr-4">
                      <Avatar className="size-9 shrink-0 rounded-xl border shadow-sm">
                        <AvatarImage
                          src={imageUrl}
                          alt={`${request.investor?.firstName ?? ""} ${request.investor?.lastName ?? ""}`}
                        />

                        <AvatarFallback className="rounded-xl bg-primary/10 text-100 font-semibold text-primary">
                          {request.investor?.firstName?.[0]}
                          {request.investor?.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0">
                        <p className="truncate text-100 font-medium">
                          {request.investor?.firstName}{" "}
                          {request.investor?.lastName}
                        </p>

                        <p className="mt-0.5 text-100 text-muted-foreground">
                          درخواست‌کننده
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </ScrollArea>

        {totalPages > 1 && (
          <div className="shrink-0 border-t px-3 py-1">
            <PaginationControls page={page} totalPages={totalPages} />
          </div>
        )}
      </Card>

      <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border bg-card">
        {children}
      </section>
    </div>
  );
}
