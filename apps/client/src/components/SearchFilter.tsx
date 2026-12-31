"use client";

import { Input } from "@repo/ui";
import { Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import { useUpdateQueryParams } from "../hooks/useUpdateQueryParams";

type Props = { placeholder?: string };
export default function SearchFilter({ placeholder }: Props) {
  const searchParams = useSearchParams();
  const updateQueryParams = useUpdateQueryParams();

  const search = searchParams.get("search") || "";

  const [searchValue, setSearchValue] = useState(search);
  const [debounceValue] = useDebounce(searchValue, 300);

  useEffect(() => {
    const nextSearch = debounceValue.trim();

    if (nextSearch === search) return;

    updateQueryParams({
      search: nextSearch,
      page: "1",
    });
  }, [debounceValue, search, updateQueryParams]);

  useEffect(() => {
    setSearchValue(search);
  }, [search]);

  return (
    <div className="relative w-full sm:w-64">
      <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

      <Input
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
        placeholder={placeholder ? placeholder : "جستجو..."}
        className="h-10 w-full pr-9 pl-9   text-200  "
      />

      {searchValue && (
        <button
          type="button"
          onClick={() => setSearchValue("")}
          aria-label="پاک کردن جستجو"
          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
