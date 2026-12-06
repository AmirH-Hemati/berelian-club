"use client";

import { useState, type ReactNode } from "react";
import { Pencil } from "lucide-react";

import { Button, Dialog, DialogContent, DialogTrigger } from "@repo/ui";

import { SmsTemplateData, SmsTemplateForm } from "./CreateSmsTemplateForm";

type EditSmsTemplateDialogProps = {
  template: SmsTemplateData;
  trigger?: ReactNode;
};

export function EditSmsTemplateDialog({
  template,
  trigger,
}: EditSmsTemplateDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="icon">
            <Pencil className="size-4" />
          </Button>
        )}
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
        <SmsTemplateForm
          key={template._id}
          template={template}
          onCloseDialog={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
