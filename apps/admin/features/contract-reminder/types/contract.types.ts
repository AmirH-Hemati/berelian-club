export type ExpiryStatus = "all" | "expired" | "expiring" | "custom";

export interface ContractUser {
  _id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  isActive: boolean;
}

export interface Contract {
  _id: string;
  user: ContractUser;
  startDate: string;
  endDate: string;
}

export interface ContractFilters {
  expiryStatus?: ExpiryStatus;
  days?: number;
  from?: string;
  to?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

export interface ContractsResponse {
  success: boolean;
  data: Contract[];
  pagination: {
    total: number;
    limit: number;
    page: number;
    totalPages: number;
  };
}

export type SmsMessageMode = "template" | "custom";

export interface SmsMessageConfig {
  mode: SmsMessageMode;
  templateId: string | null;
  customMessage: string;
}

export interface ExtraPhone {
  id: string;
  name: string;
  phoneNumber: string;
  messageConfig: SmsMessageConfig | null;
}

export interface ContractRecipientDraft {
  contractId: string;
  userId: string;
  userName: string;
  memberPhone: string;
  includeMember: boolean;
  startDate: string;
  endDate: string;
  memberMessageConfig: SmsMessageConfig | null;
  extraPhones: ExtraPhone[];
}

export interface SmsDefaultSettings {
  member: SmsMessageConfig;
  extra: SmsMessageConfig;
}

export interface SmsTemplate {
  _id: string;
  name: string;
  description: string;
  content: string;
  variables: string[];
  isActive: boolean;
}

export interface SmsRecipientPayload {
  contractId: string;
  userId: string;
  recipientName: string;
  phoneNumber: string;
  message: string;
  templateId: string | null;
  recipientType: "member" | "extra";
}
