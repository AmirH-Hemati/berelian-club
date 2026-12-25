
import { useMutation } from "@tanstack/react-query";

import type { SmsRecipientPayload } from "../types/contract.types";
import { contractReminderService } from "../services/contract-reminder.service";

export function useSendContractReminder() {
  return useMutation({
    mutationFn: (payload: SmsRecipientPayload[]) =>
      contractReminderService.sendContractReminder(payload),
  });
}
