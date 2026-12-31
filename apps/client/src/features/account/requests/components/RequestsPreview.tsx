"use client";

import { useMemo, useState } from "react";

import {
  Card,
  Button,
  Input,
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui";

import {
  Search,
  SlidersHorizontal,
  ArrowDownWideNarrow,
  Inbox,
} from "lucide-react";

const mockRequests = [
  {
    id: "1",
    type: "افزایش سرمایه",
    status: "pending",
    createdAt: "2026-12-30",
    assignedTo: "رضا احمدی",
  },
  {
    id: "2",
    type: "تمدید قرارداد",
    status: "approved",
    createdAt: "2026-12-28",
    assignedTo: "علی محمدی",
  },
  {
    id: "3",
    type: "کاهش سرمایه",
    status: "completed",
    createdAt: "2026-12-25",
    assignedTo: "مریم رضایی",
  },
  {
    id: "4",
    type: "افزایش سرمایه",
    status: "rejected",
    createdAt: "2026-12-20",
    assignedTo: "رضا احمدی",
  },
  {
    id: "5",
    type: "تمدید قرارداد",
    status: "pending",
    createdAt: "2026-12-18",
    assignedTo: "علی محمدی",
  },
];

const statusMap = {
  pending: "در انتظار بررسی",
  approved: "تأیید شده",
  completed: "تکمیل شده",
  rejected: "رد شده",
};

type Status = keyof typeof statusMap;

const statusStyles: Record<Status, string> = {
  pending:
    "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",

  approved: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400",

  completed:
    "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400",

  rejected: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
};

export default function RequestsPreview() {
  const [search, setSearch] = useState("");

  const [sort, setSort] = useState("newest");

  const [status, setStatus] = useState("all");

  const [type, setType] = useState("all");

  const [sheetOpen, setSheetOpen] = useState(false);

  const filteredRequests = useMemo(() => {
    return mockRequests
      .filter((request) => {
        const matchesSearch = request.type
          .toLowerCase()
          .includes(search.trim().toLowerCase());

        const matchesStatus = status === "all" || request.status === status;

        const matchesType = type === "all" || request.type === type;

        return matchesSearch && matchesStatus && matchesType;
      })
      .sort((a, b) =>
        sort === "newest"
          ? b.createdAt.localeCompare(a.createdAt)
          : a.createdAt.localeCompare(b.createdAt),
      );
  }, [search, sort, status, type]);

  return (
    <Card className="gap-0 overflow-hidden rounded-xl border-border shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو در درخواست‌ها..."
            className="pr-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Sort */}
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-[140px]">
              <ArrowDownWideNarrow className="size-4 text-muted-foreground" />

              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="newest">جدیدترین</SelectItem>

              <SelectItem value="oldest">قدیمی‌ترین</SelectItem>
            </SelectContent>
          </Select>

          {/* Status */}
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[165px]">
              <SelectValue placeholder="وضعیت درخواست" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">همه وضعیت‌ها</SelectItem>

              {Object.entries(statusMap).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Advanced Filters */}
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="gap-2">
                <SlidersHorizontal className="size-4" />
                فیلترها
                {type !== "all" && (
                  <span className="size-2 rounded-full bg-primary" />
                )}
              </Button>
            </SheetTrigger>

            <SheetContent side="left" className="flex flex-col">
              <SheetHeader>
                <SheetTitle>فیلتر درخواست‌ها</SheetTitle>
              </SheetHeader>

              <div className="flex-1 space-y-5 py-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">نوع درخواست</label>

                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="all">همه درخواست‌ها</SelectItem>

                      <SelectItem value="افزایش سرمایه">
                        افزایش سرمایه
                      </SelectItem>

                      <SelectItem value="کاهش سرمایه">کاهش سرمایه</SelectItem>

                      <SelectItem value="تمدید قرارداد">
                        تمدید قرارداد
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => setSheetOpen(false)}>
                  نمایش نتایج
                </Button>

                <Button
                  variant="outline"
                  onClick={() => {
                    setType("all");
                    setStatus("all");
                    setSearch("");
                  }}
                >
                  پاک کردن فیلترها
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border-t border-border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>نوع درخواست</TableHead>
              <TableHead>مسئول پیگیری</TableHead>
              <TableHead>تاریخ ثبت</TableHead>
              <TableHead>وضعیت</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredRequests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-48">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Inbox className="size-8" />

                    <span className="text-sm">
                      درخواستی با این مشخصات پیدا نشد.
                    </span>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSearch("");
                        setStatus("all");
                        setType("all");
                      }}
                    >
                      پاک کردن فیلترها
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{request.type}</TableCell>

                  <TableCell>{request.assignedTo}</TableCell>

                  <TableCell>
                    {new Date(request.createdAt).toLocaleDateString("fa-IR")}
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={statusStyles[request.status as Status]}
                    >
                      {statusMap[request.status as Status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer */}
      <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
        تعداد درخواست‌ها: {filteredRequests.length.toLocaleString("fa-IR")}
      </div>
    </Card>
  );
}
