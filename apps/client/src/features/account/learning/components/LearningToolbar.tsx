"use client";

import SearchFilter from "@/components/SearchFilter";
import { SortSelect } from "@/components/SortSelect";

const sortItems = [
  {
    label: "جدیدترین",
    value: "-createdAt",
  },
  {
    label: "قدیمی‌ترین",
    value: "createdAt",
  },
];

export default function LearningToolbar() {
  return (
    <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Search */}
      <div className="w-full sm:max-w-sm">
        <SearchFilter placeholder="جستجو در فایل‌های آموزشی..." />
      </div>

      {/* Sort */}
      <div className="w-full sm:w-auto">
        <SortSelect items={sortItems} defaultValue="-createdAt" />
      </div>
    </div>
  );
}
