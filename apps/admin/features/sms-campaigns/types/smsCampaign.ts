export type CampaignStatus =
  "queued" | "processing" | "sent" | "failed" | "delivered";

export type RecipientRole = "investor" | "admin" | "consultant" | "reception";

export interface SmsTemplateSnapshot {
  title?: string;
  name?: string;
  message?: string;
  content?: string;
  text?: string;
  [key: string]: unknown;
}

export interface SmsCampaign {
  _id: string;
  template: string;
  templateSnapshot: SmsTemplateSnapshot;
  recipientRole: RecipientRole;
  createdBy?:
    | {
        _id?: string;
        name?: string;
        fullName?: string;
        firstName?: string;
        lastName?: string;
        email?: string;
      }
    | string;
  totalRecipients: number;
  queuedCount: number;
  sentCount: number;
  failedCount: number;
  status: CampaignStatus;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
}

export interface SmsLog {
  _id: string;
  source: string;
  campaignId: string;
  userId?: string;
  phoneNumber: string;
  message: string;
  status: string;
  localId?: string;
  errorMessage?: string | null;
  providerMessageId?: string;
  providerStatus?: number;
  providerStatusMessage?: string;
  createdAt: string;
  updatedAt: string;
  sentAt?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}
