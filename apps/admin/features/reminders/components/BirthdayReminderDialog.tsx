"use client";

import { Cake } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui";
import BirthdaySmsTemplateSetting from "./BirthdaySmsTemplateSetting";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function BirthdayReminderDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        dir="rtl"
        className="
          w-[calc(100%-2rem)]
          max-w-6xl!
          max-h-[90vh]
          overflow-y-auto
          gap-0
          p-0
        "
      >
        <DialogHeader className="border-b px-6 py-5 text-right">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Cake className="size-5" />
            </div>
            <div className="space-y-1">
              <DialogTitle className="text-base">
                تنظیم پیامک تبریک تولد
              </DialogTitle>
              <DialogDescription>
                قالب ارسال خودکار در روز تولد کاربران را انتخاب کنید.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6">
          <BirthdaySmsTemplateSetting />
        </div>
      </DialogContent>
    </Dialog>
  );
}
