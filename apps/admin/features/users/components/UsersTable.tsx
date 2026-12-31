"use client";

import { useState } from "react";

import { useGetUsers } from "../hooks/useGetUsers";
import { DataTable } from "@/components/DataTable";
import { columns } from "./columns";

import PageToolbar from "@/components/PageToolbar";
import SearchFilter from "@/components/SearchFilter";
import BulkActions from "@/components/BulkActions";

import FilterButton from "@/features/filters/components/FilterButton";
import { userFiltersConfig } from "@/features/filters/config/filters.config";
import { SortSelect } from "@/components/SortSelect";
import { SendFileToUsersModal } from "@/features/files/components/SendFileToUsersModal";
import { UserMobileCard } from "./UserMobileCard";

export default function UsersTable() {
  const { users, pagination, isLoading, isError, refetch, error } =
    useGetUsers();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSendFileOpen, setIsSendFileOpen] = useState(false);

  const handleSendSms = () => {
    console.log("SMS recipients:", selectedIds);
  };

  const handleSendFile = () => {
    if (selectedIds.length === 0) return;
    setIsSendFileOpen(true);
  };

  return (
    <>
      <DataTable
        columns={columns}
        data={users ?? []}
        currentPage={pagination?.page ?? 1}
        totalPages={pagination?.totalPages ?? 1}
        limit={pagination?.limit ?? 10}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        errorMessage={
          error?.response?.data?.message ||
          "دریافت اطلاعات کاربران با خطا مواجه شد."
        }
        enableRowSelection
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        getRowId={(row: any) => String(row.id)}
        toolbar={
          <div className="flex flex-col gap-4">
            <PageToolbar search={<SearchFilter />}>
              <SortSelect
                items={[
                  { label: "جدیدترین", value: "-createdAt" },
                  { label: "قدیمی‌ترین", value: "createdAt" },
                  { label: "نام (الف تا ی)", value: "firstName" },
                  { label: "نام (ی تا الف)", value: "-firstName" },
                ]}
              />

              <FilterButton config={userFiltersConfig} />
            </PageToolbar>

            <BulkActions
              selectedIds={selectedIds}
              onClear={() => setSelectedIds([])}
              onSendSms={handleSendSms}
              onSendFile={handleSendFile}
            />
          </div>
        }
        renderMobileCard={(user, options) => (
          <UserMobileCard
            user={user}
            isSelected={options.isSelected}
            onSelectionChange={options.toggleSelected}
          />
        )}
      />

      <SendFileToUsersModal
        open={isSendFileOpen}
        onOpenChange={setIsSendFileOpen}
        selectedIds={selectedIds}
        onSuccess={() => setSelectedIds([])}
      />
    </>
  );
}
