"use client";

import {
  Card,
  ScrollArea,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
} from "@repo/ui";

import type { ReactNode } from "react";

export type ActiveRequest = {
  _id: string;
  type: "renew_contract" | "increase_capital" | "decrease_capital";
  description: string;
  investor: {
    _id: string;
    firstName: string;
    lastName: string;
    photo?: string;
  };
  unreadCount: number;
};

type Props = {
  requests: ActiveRequest[];
  selectedRequestId?: string;
  onSelectRequest: (requestId: string) => void;
  children: ReactNode;
};

const requestTypeLabels: Record<ActiveRequest["type"], string> = {
  renew_contract: "تمدید قرارداد",
  increase_capital: "افزایش سرمایه",
  decrease_capital: "کاهش سرمایه",
};

export function ChatLayout({
  requests,
  selectedRequestId,
  onSelectRequest,
  children,
}: Props) {
  return (
    <div
      dir="rtl"
      className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_minmax(0,4fr)]"
    >
      <Card className="flex min-h-0 flex-col overflow-hidden">
        <div className="border-b px-4 py-3">
          <h2 className="text-sm font-semibold">درخواست‌ها</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            برای مشاهده گفتگو، یک درخواست را انتخاب کنید.
          </p>
        </div>
        <ScrollArea className="min-h-0 flex-1">
          <div className="space-y-1.5 p-2">
            {requests.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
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
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            isSelected ? "bg-primary" : "bg-muted-foreground/30"
                          }`}
                        />

                        <p className="truncate text-sm font-semibold">
                          درخواست {requestTypeLabels[request.type]}
                        </p>
                      </div>

                      {request.unreadCount > 0 && (
                        <Badge
                          variant="destructive"
                          className="size-5 shrink-0 justify-center rounded-full p-0 text-[10px]"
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

                        <AvatarFallback className="rounded-xl bg-primary/10 text-xs font-semibold text-primary">
                          {request.investor?.firstName?.[0]}
                          {request.investor?.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium">
                          {request.investor?.firstName}{" "}
                          {request.investor?.lastName}
                        </p>
                        <p className="mt-0.5 text-[10px] text-muted-foreground">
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
      </Card>
      <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border bg-card">
        {children}
      </section>
    </div>
  );
}
