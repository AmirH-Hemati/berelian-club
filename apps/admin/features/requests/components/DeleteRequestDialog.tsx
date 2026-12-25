"use client";

import { useState } from "react";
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
import { Button } from "@repo/ui";
import { Trash2, Loader2 } from "lucide-react";
import { useDeleteRequest } from "../hooks/useDeleteRequest";

interface DeleteRequestDialogProps {
  requestId: string;
}

export function DeleteRequestDialog({ requestId }: DeleteRequestDialogProps) {
  const [open, setOpen] = useState(false);
  const { deleteRequest, isDeleting } = useDeleteRequest();

  const handleDelete = () => {
    deleteRequest(requestId, {
      onSuccess: () => {
        setOpen(false);
      },
    });
  };

  return (
    <>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button
            variant="ghost"
            className="w-full flex justify-start text-destructive"
          >
            <Trash2 className="size-4" />
            حذف درخواست
          </Button>
        </AlertDialogTrigger>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              آیا از حذف این درخواست مطمئن هستید؟
            </AlertDialogTitle>
            <AlertDialogDescription>
              با حذف این درخواست، اطلاعات مرتبط با آن نیز حذف خواهند شد:
            </AlertDialogDescription>
            <ul className="list-disc pr-6 mt-2 space-y-1   text-200   text-muted-foreground">
              <li>گفتگوی مرتبط با درخواست</li>
              <li>همه پیام‌های موجود در گفتگو</li>
              <li>اطلاعات درخواست</li>{" "}
            </ul>
            <p className="mt-2   text-200   font-medium text-destructive">
              این عمل قابل بازگشت نیست!
            </p>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>انصراف</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="size-4 ml-2 animate-spin" />
                  در حال حذف...
                </>
              ) : (
                "حذف درخواست"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
