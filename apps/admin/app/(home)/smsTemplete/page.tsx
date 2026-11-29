"use client";

import { useState } from "react";

import { CreateSmsTemplateForm } from "@/features/sms-templates/components/Create-sms-template-form";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui";

import { Plus, MessageSquareText } from "lucide-react";

export default function CreateSmsTemplatePage() {
  const [open, setOpen] = useState(false);

  const handleCreate = async (data: any) => {
    console.log("Create SMS Template:", data);

    // بعداً درخواست API اینجا قرار می‌گیرد.

    setOpen(false);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight">قالب‌های پیامکی</h1>

          <p className="text-sm text-muted-foreground">
            قالب‌های پیامکی را ایجاد و مدیریت کنید.
          </p>
        </div>

        {/* Create Dialog */}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="h-10 gap-2">
              <Plus className="size-4" />
              ساخت قالب جدید
            </Button>
          </DialogTrigger>

          <DialogContent
            dir="rtl"
            className="
              w-[calc(100%-2rem)]
              max-w-5xl!
              max-h-[90vh]
              overflow-y-auto
              gap-5
            "
          >
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MessageSquareText className="size-5" />
                </div>

                <div className="space-y-1">
                  <DialogTitle className="text-lg">
                    ساخت قالب پیامکی
                  </DialogTitle>

                  <DialogDescription>
                    اطلاعات قالب و متن پیامک را وارد کنید و پیش‌نمایش آن را
                    مشاهده کنید.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <CreateSmsTemplateForm onCreate={handleCreate} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Templates List - Later */}
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted">
          <MessageSquareText className="size-5 text-muted-foreground" />
        </div>

        <h3 className="text-sm font-semibold">هنوز قالبی ثبت نشده است</h3>

        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          برای شروع، اولین قالب پیامکی خود را ایجاد کنید.
        </p>
      </div>
    </div>
  );
}
