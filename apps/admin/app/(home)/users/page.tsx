"use client";

import { Suspense } from "react";
import { Users } from "lucide-react";

import PageHeader from "@/components/PageHeader";
import PageSpinner from "@/components/PageSpinner";

import AddNewUserDialog from "@/features/users/components/AddNewUserDialog";
import UsersTable from "@/features/users/components/UsersTable";

export default function Page() {
  return (
    <div className="mt-5 space-y-6">
      <PageHeader
        title="مدیریت کاربران"
        description="مشاهده، مدیریت و افزودن کاربران سامانه"
        icon={Users}
        action={<AddNewUserDialog />}
      />

      <Suspense fallback={<PageSpinner />}>
        <UsersTable />
      </Suspense>
    </div>
  );
}
