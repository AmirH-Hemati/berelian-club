"use client";

import { useMemo, type ReactNode } from "react";

import {
  type ColumnDef,
  type RowSelectionState,
  type Updater,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Button,
  Checkbox,
  TableSkeleton,
} from "@repo/ui";

import { DataTablePagination } from "@/components/DataTablePagination";
import { CircleAlert, SearchX } from "lucide-react";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];

  totalPages: number;
  currentPage: number;
  limit: number;

  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  onRetry: () => void;

  // Toolbar
  toolbar?: ReactNode;

  // Mobile
  renderMobileCard?: (
    row: TData,
    options: {
      isSelected: boolean;
      toggleSelected: (selected: boolean) => void;
    },
  ) => ReactNode;

  // Row selection
  enableRowSelection?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  getRowId?: (row: TData) => string;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  totalPages = 1,
  currentPage = 1,
  limit = 10,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  toolbar,
  renderMobileCard,
  enableRowSelection = false,
  selectedIds = [],
  onSelectionChange,
  getRowId,
}: DataTableProps<TData, TValue>) {
  const rowSelection = useMemo<RowSelectionState>(() => {
    return Object.fromEntries(selectedIds.map((id) => [id, true]));
  }, [selectedIds]);

  const tableColumns = useMemo<ColumnDef<TData, TValue>[]>(() => {
    if (!enableRowSelection) return columns;

    const selectionColumn: ColumnDef<TData, TValue> = {
      id: "select",
      enableSorting: false,
      enableHiding: false,

      header: ({ table }) => (
        <Checkbox
          aria-label="انتخاب همه ردیف‌های صفحه"
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(checked) =>
            table.toggleAllPageRowsSelected(checked === true)
          }
          disabled={table.getRowModel().rows.length === 0}
        />
      ),

      cell: ({ row }) => (
        <Checkbox
          aria-label="انتخاب ردیف"
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onCheckedChange={(checked) => row.toggleSelected(checked === true)}
        />
      ),
    };

    return [selectionColumn, ...columns];
  }, [columns, enableRowSelection]);

  const handleRowSelectionChange = (updater: Updater<RowSelectionState>) => {
    if (!enableRowSelection || !onSelectionChange) return;

    const nextSelection =
      typeof updater === "function" ? updater(rowSelection) : updater;

    const nextSelectedIds = Object.keys(nextSelection).filter(
      (id) => nextSelection[id],
    );

    onSelectionChange(nextSelectedIds);
  };

  const table = useReactTable({
    data,
    columns: tableColumns,

    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),

    manualPagination: true,
    pageCount: totalPages,

    getRowId,

    enableRowSelection,
    onRowSelectionChange: handleRowSelectionChange,

    state: {
      rowSelection,
      pagination: {
        pageIndex: Math.max(0, currentPage - 1),
        pageSize: limit,
      },
    },
  });

  const rows = table.getRowModel().rows;
  const columnCount = table.getVisibleLeafColumns().length;

  const allPageSelected = table.getIsAllPageRowsSelected();
  const somePageSelected = table.getIsSomePageRowsSelected();

  return (
    <div
      dir="rtl"
      className="
        flex flex-col gap-3

        md:block md:gap-0
        md:overflow-hidden md:rounded-xl
        md:border md:border-border
        md:bg-card md:shadow-sm
      "
    >
      {/* Toolbar */}
      {toolbar && (
        <div
          className="
            rounded-xl border border-border/70
            bg-card p-3 shadow-sm

            md:rounded-none md:border-0
            md:border-b md:border-border
            md:bg-card md:p-4 md:shadow-none

            sm:md:p-5
          "
        >
          {toolbar}
        </div>
      )}

      {/* Loading */}
      {isLoading ? (
        <TableSkeleton />
      ) : (
        <>
          {/* Error */}
          {isError ? (
            <div
              className="
                flex min-h-64 flex-col
                items-center justify-center gap-3
                rounded-xl border border-border/70
                bg-card p-6

                md:rounded-none md:border-0
              "
            >
              <div
                className="
                  flex size-12 items-center justify-center
                  rounded-full bg-destructive/10
                  text-destructive
                "
              >
                <CircleAlert className="size-6" />
              </div>

              <div className="text-center">
                <p className="font-semibold text-foreground">
                  خطا در دریافت اطلاعات
                </p>

                <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                  {errorMessage ||
                    "متأسفانه اطلاعات در حال حاضر قابل دریافت نیست. لطفاً دوباره تلاش کنید."}
                </p>
              </div>

              <Button variant="outline" size="sm" onClick={onRetry}>
                تلاش مجدد
              </Button>
            </div>
          ) : rows.length === 0 ? (
            /* Empty State */
            <div
              className="
                flex min-h-64 flex-col
                items-center justify-center gap-3
                rounded-xl border border-border/70
                bg-card p-6

                md:rounded-none md:border-0
              "
            >
              <div
                className="
                  flex size-12 items-center justify-center
                  rounded-full bg-muted text-muted-foreground
                "
              >
                <SearchX className="size-6" />
              </div>

              <div className="text-center">
                <p className="font-semibold text-foreground">
                  نتیجه‌ای یافت نشد
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  اطلاعاتی مطابق با جستجو یا فیلترهای انتخاب‌شده وجود ندارد.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              {renderMobileCard && (
                <div className="space-y-3 md:hidden">
                  {enableRowSelection && (
                    <div
                      className="
                        flex items-center justify-between
                        rounded-xl border border-border/70
                        bg-card px-3.5 py-2.5 shadow-sm
                      "
                    >
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={
                            allPageSelected
                              ? true
                              : somePageSelected
                                ? "indeterminate"
                                : false
                          }
                          onCheckedChange={(checked) =>
                            table.toggleAllPageRowsSelected(checked === true)
                          }
                          aria-label="انتخاب همه ردیف‌های صفحه"
                        />

                        <span className="text-sm text-muted-foreground">
                          انتخاب همه
                        </span>
                      </div>

                      <span className="text-xs text-muted-foreground">
                        {selectedIds.length} انتخاب شده
                      </span>
                    </div>
                  )}

                  {rows.map((row) => (
                    <div key={row.id} className="w-full">
                      {renderMobileCard(row.original, {
                        isSelected: row.getIsSelected(),

                        toggleSelected: (selected) =>
                          row.toggleSelected(selected),
                      })}
                    </div>
                  ))}
                </div>
              )}

              {/* Desktop Table */}
              <div
                className={
                  renderMobileCard
                    ? "hidden w-full overflow-x-auto md:block"
                    : "w-full overflow-x-auto"
                }
              >
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow
                        key={headerGroup.id}
                        className="border-b border-border bg-muted/50 hover:bg-muted/50"
                      >
                        {headerGroup.headers.map((header) => (
                          <TableHead
                            key={header.id}
                            colSpan={header.colSpan}
                            className={
                              header.column.id === "select"
                                ? "h-12 w-12 px-4"
                                : "h-12 whitespace-nowrap px-4 text-right font-semibold text-muted-foreground"
                            }
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                          </TableHead>
                        ))}
                      </TableRow>
                    ))}
                  </TableHeader>

                  <TableBody>
                    {rows.map((row) => (
                      <TableRow
                        key={row.id}
                        data-state={
                          row.getIsSelected() ? "selected" : undefined
                        }
                        className="border-b border-border/60 transition-colors hover:bg-muted/30 data-[state=selected]:bg-primary/5"
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className="whitespace-nowrap px-4 py-3.5 align-middle"
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}

          {/* Pagination */}
          {!isError && (
            <div
              className="
                rounded-xl border border-border/70
                bg-card px-3 py-3 shadow-sm

                md:rounded-none md:border-0
                md:border-t md:border-border
                md:px-4 md:py-3 md:shadow-none
              "
            >
              <DataTablePagination table={table} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
