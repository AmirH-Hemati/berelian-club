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
    <div
      dir="rtl"
      className="
        flex w-full flex-col gap-3
        p-3
        md:flex-row md:items-center md:justify-between
        md:px-4 md:py-3
      "
    >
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
