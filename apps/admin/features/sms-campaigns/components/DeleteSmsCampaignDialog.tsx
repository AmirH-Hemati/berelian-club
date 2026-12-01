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

type Props = { campaignId: string };

export function DeleteSmsCampaignDialog({ campaignId }: Props) {
  // const mutation = useDeleteSmsCampaign();

  return (
    <AlertDialog>
      <AlertDialogTrigger className="flex w-full items-center gap-2 text-destructive">
        <Trash2 className="size-4" />
        حذف کمپین
      </AlertDialogTrigger>
      <AlertDialogContent dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle>حذف کمپین پیامکی</AlertDialogTitle>
          <AlertDialogDescription>
            آیا از حذف این کمپین مطمئن هستید؟ این عمل قابل بازگشت نیست.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>انصراف</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={() => {
              /* mutation.mutate(campaignId) */
            }}
          >
            حذف
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
