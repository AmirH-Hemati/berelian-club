"use client";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Checkbox,
  Badge,
} from "@repo/ui";

import type { Contract } from "../types/contract.types";

interface Props {
  contracts: Contract[];
  selectedIds: string[];

  onSelect: (contractId: string, checked: boolean) => void;

  onSelectAll: (checked: boolean) => void;
}

export function ContractsTable({
  contracts,
  selectedIds,
  onSelect,
  onSelectAll,
}: Props) {
  const allSelected =
    contracts.length > 0 &&
    contracts.every((contract) => selectedIds.includes(contract._id));

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox
                checked={allSelected}
                onCheckedChange={(checked) => onSelectAll(checked === true)}
              />
            </TableHead>

            <TableHead>نام عضو</TableHead>

            <TableHead>شماره موبایل</TableHead>

            <TableHead>شروع قرارداد</TableHead>

            <TableHead>پایان قرارداد</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {contracts.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center">
                قراردادی یافت نشد.
              </TableCell>
            </TableRow>
          )}

          {contracts.map((contract) => (
            <TableRow
              key={contract._id}
              data-state={
                selectedIds.includes(contract._id) ? "selected" : undefined
              }
            >
              <TableCell>
                <Checkbox
                  checked={selectedIds.includes(contract._id)}
                  onCheckedChange={(checked) =>
                    onSelect(contract._id, checked === true)
                  }
                />
              </TableCell>

              <TableCell className="font-medium">
                {contract.user?.firstName} {contract.user?.lastName}
              </TableCell>

              <TableCell dir="rtl">
                {contract.user?.phoneNumber ?? "—"}
              </TableCell>

              <TableCell>{contract.startDate}</TableCell>

              <TableCell>
                <Badge variant="outline">{contract.endDate}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
