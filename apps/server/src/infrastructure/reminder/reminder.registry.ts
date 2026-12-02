import BirthdayReminder from "../../services/reminder/BirthdayReminder.js";
import ContractExpiryReminder from "../../services/reminder/ContractExpiryReminder.js";
// import ContractStartReminder from "../../services/reminder/ContractStartReminder.js";

export const reminderRegistry = {
  birthday: {
    handler: BirthdayReminder,
    retry: { attempts: 3, backoff: { type: "exponential", delay: 5000 } },
  },
  "contract-expiry": {
    handler: ContractExpiryReminder,
    retry: { attempts: 3, backoff: { type: "exponential", delay: 5000 } },
  },
  // "contract-start": {
  //   handler: ContractStartReminder,
  //   retry: { attempts: 3, backoff: { type: "exponential", delay: 5000 } },
  // },
};
