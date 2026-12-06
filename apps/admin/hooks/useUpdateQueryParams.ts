"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export function useUpdateQueryParams() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const updateQueryParams = useCallback(
    (params: Record<string, string | number>) => {
      const urlParams = new URLSearchParams(searchParams.toString());

      Object.entries(params).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          urlParams.set(key, String(value));
        } else {
          urlParams.delete(key);
        }
      });

      const currentQuery = searchParams.toString();
      const nextQuery = urlParams.toString();

      if (currentQuery === nextQuery) return;

      const queryString = nextQuery ? `?${nextQuery}` : "";

      router.replace(`${pathname}${queryString}`, {
        scroll: false,
      });
    },
    [pathname, searchParams, router],
  );

  return updateQueryParams;
}
