"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button, Dialog, DialogContent, DialogTrigger } from "@repo/ui";

import { SmsTemplateForm } from "./CreateSmsTemplateForm";

export function CreateSmsTemplateDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-10 gap-2 w-full sm:w-fit">
          <Plus className="size-4" />
          ساخت قالب جدید
        </Button>
      </DialogTrigger>

      <DialogContent
        dir="rtl"
        className="
          w-[calc(100%-2rem)]
          max-w-6xl!
          max-h-[90vh]
          overflow-y-auto
          gap-5
        "
      >
        <SmsTemplateForm onCloseDialog={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
