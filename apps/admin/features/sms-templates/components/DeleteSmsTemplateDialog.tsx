"use client";

import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@repo/ui";
import { useDeleteSmsTemplate } from "../hooks/useDeleteSmsTemplate";

type Props = { templateId: string };

export function DeleteSmsTemplateDialog({ templateId }: Props) {
  const mutation = useDeleteSmsTemplate();

  return (
    <AlertDialog>
      <AlertDialogTrigger className="flex w-full items-center gap-2 text-destructive">
        <Trash2 className="size-4" />
        حذف قالب
      </AlertDialogTrigger>
      <AlertDialogContent dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle>حذف قالب پیامکی</AlertDialogTitle>
          <AlertDialogDescription>
            آیا از حذف این قالب مطمئن هستید؟ این عمل قابل بازگشت نیست.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>انصراف</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={() => {
              mutation.mutate(templateId);
            }}
          >
            حذف
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
