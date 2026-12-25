"use client";

import { useMemo, useState } from "react";

import { FileSignature } from "lucide-react";

import { DataTable } from "@/components/DataTable";

import { useContracts } from "../hooks/useContracts";
import { useSendContractReminder } from "../hooks/useSendContractReminder";

import { RecipientsDialog } from "./recipients-dialog";
import { SmsReviewDialog } from "./sms-review-dialog";
import { ContractStatusFilter } from "./contract-status-filter";

import { createDefaultSettings } from "../utils/sms-message";

import type {
  Contract,
  ContractRecipientDraft,
  SmsDefaultSettings,
  SmsRecipientPayload,
} from "../types/contract.types";

import { useSmsTemplates } from "@/features/sms-templates/hooks/useSmsTemplates";

import { columns } from "./contracts-columns";
import PageHeader from "@/components/PageHeader";
import PageToolbar from "@/components/PageToolbar";
import SearchFilter from "@/components/SearchFilter";
import { Button } from "@repo/ui";

export default function ContractReminderPage() {
  const [selectedContracts, setSelectedContracts] = useState<
    Record<string, Contract>
  >({});

  const selectedIds = useMemo(
    () => Object.keys(selectedContracts),
    [selectedContracts],
  );

  const [recipientsOpen, setRecipientsOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  const [recipients, setRecipients] = useState<ContractRecipientDraft[]>([]);

  const [defaults, setDefaults] = useState<SmsDefaultSettings>(
    createDefaultSettings,
  );

  const [payload, setPayload] = useState<SmsRecipientPayload[]>([]);

  const { contracts, pagination, isLoading, isError, refetch } = useContracts();

  const { mutate: sendReminder, isPending: isSending } =
    useSendContractReminder();

  const {
    templates,
    isLoading: templatesLoading,
    isError: templatesError,
  } = useSmsTemplates();

  // ==============================
  // Row Selection
  // ==============================

  const handleSelectionChange = (nextSelectedIds: string[]) => {
    setSelectedContracts((previous) => {
      const updated: Record<string, Contract> = {};

      const currentPageContracts = new Map(
        contracts.map((contract) => [contract._id, contract]),
      );

      nextSelectedIds.forEach((id) => {
        const contract = currentPageContracts.get(id) ?? previous[id];

        if (contract) {
          updated[id] = contract;
        }
      });

      return updated;
    });
  };

  // ==============================
  // Clear Selection
  // ==============================

  const handleClearSelection = () => {
    setSelectedContracts({});
    setRecipients([]);
    setPayload([]);
    setDefaults(createDefaultSettings());
  };

  // ==============================
  // Prepare Recipients
  // ==============================

  const handleContinueToRecipients = () => {
    setRecipients((previous) => {
      const previousMap = new Map(
        previous.map((item) => [item.contractId, item]),
      );

      return Object.values(selectedContracts).map(
        (contract): ContractRecipientDraft => {
          const user = contract.user;
          const existing = previousMap.get(contract._id);

          const userName = [user?.firstName ?? "", user?.lastName ?? ""]
            .join(" ")
            .trim();

          const memberPhone = user.phoneNumber ?? "";

          if (existing) {
            return {
              ...existing,
              userId: user._id,
              userName,
              memberPhone,
            };
          }

          return {
            contractId: contract._id,
            userId: user._id,
            userName,
            memberPhone,
            includeMember: Boolean(memberPhone.trim()),
            startDate: contract.startDate ?? "",
            endDate: contract.endDate ?? "",
            memberMessageConfig: null,
            extraPhones: [],
          };
        },
      );
    });

    setRecipientsOpen(true);
  };

  // ==============================
  // Review
  // ==============================

  const handleReview = (nextPayload: SmsRecipientPayload[]) => {
    setPayload(nextPayload);
    setRecipientsOpen(false);
    setReviewOpen(true);
  };

  const handleBackToRecipients = () => {
    setReviewOpen(false);
    setRecipientsOpen(true);
  };

  // ==============================
  // Send SMS
  // ==============================

  const handleConfirm = () => {
    sendReminder(payload, {
      onSuccess: (response) => {
        console.log(response.message);

        setReviewOpen(false);
        setRecipientsOpen(false);

        handleClearSelection();
      },

      onError: (error) => {
        console.error("Send reminder error:", error);
      },
    });
  };

  return (
    <div dir="rtl" className="space-y-6 p-6">
      <PageHeader
        title="یادآوری پایان قرارداد"
        description="مدیریت و انتخاب قراردادها برای ارسال پیامک یادآوری"
        icon={FileSignature}
      />

      <DataTable
        columns={columns}
        data={contracts ?? []}
        currentPage={pagination?.page ?? 1}
        totalPages={pagination?.totalPages ?? 1}
        limit={pagination?.limit ?? 10}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        errorMessage="دریافت اطلاعات قراردادها با خطا مواجه شد."
        enableRowSelection
        selectedIds={selectedIds}
        onSelectionChange={handleSelectionChange}
        getRowId={(contract) => contract._id}
        toolbar={
          <PageToolbar
            search={
              <SearchFilter placeholder="جستجوی قرارداد یا سرمایه‌گذار..." />
            }
          >
            <ContractStatusFilter />
          </PageToolbar>
        }
      />

      {selectedIds.length > 0 && (
        <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-lg">
          <span className="  text-200   text-muted-foreground">
            {selectedIds.length} قرارداد انتخاب شده
          </span>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClearSelection}
            >
              پاک کردن انتخاب‌ها
            </Button>

            <Button type="button" onClick={handleContinueToRecipients}>
              تنظیم گیرندگان ({selectedIds.length})
            </Button>
          </div>
        </div>
      )}

      {templatesError && (
        <p className="  text-200   text-destructive">
          دریافت قالب‌های پیامک با خطا مواجه شد. در حال حاضر می‌توانید از متن
          اختصاصی استفاده کنید.
        </p>
      )}

      <RecipientsDialog
        open={recipientsOpen}
        onOpenChange={setRecipientsOpen}
        recipients={recipients}
        onChange={setRecipients}
        defaults={defaults}
        onDefaultsChange={setDefaults}
        templates={templates}
        templatesLoading={templatesLoading}
        onContinue={handleReview}
      />

      <SmsReviewDialog
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        payload={payload}
        onBack={handleBackToRecipients}
        onConfirm={handleConfirm}
        isSending={isSending}
      />
    </div>
  );
}
