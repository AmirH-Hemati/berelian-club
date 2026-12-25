import type {
  ContractRecipientDraft,
  SmsMessageConfig,
  SmsDefaultSettings,
  SmsTemplate,
  SmsRecipientPayload,
} from "../types/contract.types";

export const SMS_VARIABLES = [
  { key: "{userName}", label: "نام عضو" },
  { key: "{recipientName}", label: "نام گیرنده" },
  { key: "{startDate}", label: "تاریخ شروع قرارداد" },
  { key: "{endDate}", label: "تاریخ پایان قرارداد" },
] as const;

export const createMessageConfig = (): SmsMessageConfig => ({
  mode: "custom",
  templateId: null,
  customMessage: "",
});

export const createDefaultSettings = (): SmsDefaultSettings => ({
  member: createMessageConfig(),
  extra: createMessageConfig(),
});

export function getMessageBody(
  config: SmsMessageConfig,
  templates: SmsTemplate[],
): string {
  if (config.mode === "custom") {
    return config.customMessage;
  }

  return (
    templates.find((item) => item._id === config.templateId)?.content ?? ""
  );
}

export function normalizePhone(phone: string): string {
  return phone
    .trim()
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[\s-]/g, "");
}

export function isValidPhone(phone: string): boolean {
  return /^(?:09\d{9}|\+989\d{9}|00989\d{9})$/.test(normalizePhone(phone));
}

export function isValidMessage(
  config: SmsMessageConfig,
  templates: SmsTemplate[],
): boolean {
  return Boolean(getMessageBody(config, templates).trim());
}

export function buildSmsPayload(
  recipients: ContractRecipientDraft[],
  defaults: SmsDefaultSettings,
  templates: SmsTemplate[],
): SmsRecipientPayload[] {
  const result: SmsRecipientPayload[] = [];

  for (const recipient of recipients) {
    if (recipient.includeMember) {
      const config = recipient.memberMessageConfig ?? defaults.member;

      result.push({
        contractId: recipient.contractId,
        userId: recipient.userId,
        recipientName: recipient.userName,
        phoneNumber: normalizePhone(recipient.memberPhone),
        recipientType: "member",
        templateId: config.mode === "template" ? config.templateId : null,
        message: getMessageBody(config, templates),
      });
    }

    for (const phone of recipient.extraPhones) {
      const config = phone.messageConfig ?? defaults.extra;

      result.push({
        contractId: recipient.contractId,
        userId: recipient.userId,
        recipientName: phone.name.trim(),
        phoneNumber: normalizePhone(phone.phoneNumber),
        recipientType: "extra",
        templateId: config.mode === "template" ? config.templateId : null,
        message: getMessageBody(config, templates),
      });
    }
  }

  return result;
}

export function validateRecipients(
  recipients: ContractRecipientDraft[],
): boolean {
  const hasRecipient = recipients.some(
    (recipient) => recipient.includeMember || recipient.extraPhones.length > 0,
  );

  if (!hasRecipient) return false;

  return recipients.every((recipient) => {
    if (recipient.includeMember && !isValidPhone(recipient.memberPhone)) {
      return false;
    }

    return recipient.extraPhones.every(
      (phone) => Boolean(phone.name.trim()) && isValidPhone(phone.phoneNumber),
    );
  });
}

export function validateSmsPayload(payload: SmsRecipientPayload[]): boolean {
  return (
    payload.length > 0 &&
    payload.every(
      (item) =>
        isValidPhone(item.phoneNumber) &&
        Boolean(item.message.trim()) &&
        (item.templateId !== null || Boolean(item.message.trim())),
    )
  );
}
