"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";

import { Button, Dialog, DialogContent, DialogTrigger } from "@repo/ui";

import { CreateUserForm } from "./CreateUserForm";

export default function AddNewUserDialog() {
  const [open, setOpen] = useState(false);

  function handleCloseDialog() {
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="h-10 w-full gap-2 px-4 shadow-sm sm:w-fit">
          <UserPlus className="size-4" />
          افزودن کاربر
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[80vh] w-full max-w-3xl! overflow-y-auto p-6!">
        <CreateUserForm onCloseDialog={handleCloseDialog} />
      </DialogContent>
    </Dialog>
  );
}
