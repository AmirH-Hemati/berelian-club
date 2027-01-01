"use client";

import PageToolbar from "@/components/PageToolbar";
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
    <PageToolbar
      search={<SearchFilter placeholder="جستجو در فایل‌های آموزشی..." />}
    >
      {/* Sort */}
      <div
        className="
          min-w-0
          [&>*]:w-full
          lg:[&>*]:w-36
        "
      >
        <SortSelect items={sortItems} defaultValue="-createdAt" />
      </div>
    </PageToolbar>
  );
}
