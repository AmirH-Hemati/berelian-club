"use client";

import { DataTable } from "@/components/DataTable";
import PageToolbar from "@/components/PageToolbar";
import SearchFilter from "@/components/SearchFilter";

import { useFiles } from "../hooks/useFiles";
import { columns } from "./columns";

import FilterButton from "@/features/filters/components/FilterButton";
import { fileFiltersConfig } from "@/features/filters/config/filters.config";
import { SortSelect } from "@/components/SortSelect";
import { FileMobileCard } from "./FileMobileCard";

export default function FilesTable() {
  const { files, isLoading, pagination, isError, refetch, error } = useFiles();

  return (
    <DataTable
      columns={columns}
      data={files ?? []}
      currentPage={pagination?.page ?? 1}
      totalPages={pagination?.totalPages ?? 1}
      limit={pagination?.limit ?? 10}
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      errorMessage={
        error?.response?.data?.message ||
        "دریافت اطلاعات فایل‌ها با خطا مواجه شد."
      }
      toolbar={
        <PageToolbar search={<SearchFilter placeholder="جستجوی فایل‌ها..." />}>
          <SortSelect
            items={[
              { label: "جدیدترین فایل", value: "-createdAt" },
              { label: "قدیمی‌ترین فایل", value: "createdAt" },
              { label: "نام فایل (الف تا ی)", value: "name" },
              { label: "نام فایل (ی تا الف)", value: "-name" },
            ]}
          />

          <FilterButton config={fileFiltersConfig} />
        </PageToolbar>
      }
      renderMobileCard={(file) => <FileMobileCard file={file} />}
    />
  );
}
