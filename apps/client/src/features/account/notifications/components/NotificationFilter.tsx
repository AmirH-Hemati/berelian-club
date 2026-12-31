"use client";

import { SortSelect } from "@/components/SortSelect";


export function NotificationFilter() {
  return (
    <SortSelect
      items={[
        { label: "جدیدترین", value: "-createdAt" },
        { label: "قدیمی‌ترین", value: "createdAt" },
        { label: "عنوان (الف تا ی)", value: "title" },
        { label: "عنوان (ی تا الف)", value: "-title" },
      ]}
    />
  );
}
