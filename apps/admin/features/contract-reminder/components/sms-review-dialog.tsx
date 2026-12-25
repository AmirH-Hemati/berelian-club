"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  Card,
  CardContent,
} from "@repo/ui";

import { MessageSquareText, UserRound } from "lucide-react";

import type { SmsRecipientPayload } from "../types/contract.types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  payload: SmsRecipientPayload[];

  onBack: () => void;
  onConfirm: () => void;
  isSending: boolean;
}

export function SmsReviewDialog({
  open,
  onOpenChange,
  payload,
  onBack,
  onConfirm,
  isSending,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        dir="rtl"
        className="
          flex h-[90vh] max-h-[950px]
          w-[95vw] max-w-[1200px]
          flex-col gap-0 overflow-hidden p-0
          sm:max-w-[95vw]
          lg:max-w-[1200px]
        "
      >
        <DialogHeader className="shrink-0 border-b px-6 py-5">
          <DialogTitle className="text-xl">بررسی نهایی پیامک‌ها</DialogTitle>

          <DialogDescription>
            شماره گیرندگان و متن نهایی پیامک‌ها را بررسی کنید.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-6">
          <div className="flex items-center gap-2 rounded-lg bg-muted p-4">
            <MessageSquareText className="size-5" />

            <span className="font-medium">
              {payload.length} پیامک آماده بررسی
            </span>
          </div>

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
            {payload.map((item, index) => (
              <Card key={`${item.contractId}-${item.phoneNumber}-${index}`}>
                <CardContent className="space-y-3 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <UserRound className="size-4" />

                      <span className="font-medium">{item.recipientName}</span>
                    </div>

                    <span className="rounded-md bg-muted px-2 py-1   text-100  ">
                      {item.recipientType === "member"
                        ? "عضو اصلی"
                        : "گیرنده اضافه"}
                    </span>
                  </div>

                  <p
                    dir="ltr"
                    className="text-right   text-200   text-muted-foreground"
                  >
                    {item.phoneNumber}
                  </p>

                  <div
                    dir="rtl"
                    className="whitespace-pre-wrap rounded-lg bg-muted p-3   text-200   leading-7"
                  >
                    {item.message}
                  </div>

                  <p className="  text-100   text-muted-foreground">
                    تعداد کاراکتر: {item.message.length}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <DialogFooter className="shrink-0 border-t px-6 py-4">
          <div className="flex w-full justify-end gap-2">
            <Button type="button" variant="outline" onClick={onBack}>
              ویرایش تنظیمات
            </Button>

            <Button
              type="button"
              disabled={payload.length === 0 || isSending}
              onClick={onConfirm}
            >
              {isSending ? "در حال ارسال " : "تایید نهایی"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
