export const smsTemplateVariables = [
  // User
  {
    key: "firstName",
    label: "نام کاربر",
    group: "user",
    sample: "علی",
  },
  {
    key: "lastName",
    label: "نام خانوادگی",
    group: "user",
    sample: "محمدی",
  },
  {
    key: "fullName",
    label: "نام کامل",
    group: "user",
    sample: "علی محمدی",
  },
  {
    key: "phoneNumber",
    label: "شماره موبایل",
    group: "user",
    sample: "09123456789",
  },
  {
    key: "birthDate",
    label: "تاریخ تولد",
    group: "user",
    sample: "۱۳۷۵/۰۵/۲۰",
  },

  // Contract
  {
    key: "contractStartDate",
    label: "تاریخ شروع قرارداد",
    group: "contract",
    sample: "۱۴۰۵/۰۱/۰۱",
  },
  {
    key: "contractEndDate",
    label: "تاریخ پایان قرارداد",
    group: "contract",
    sample: "۱۴۰۵/۱۲/۲۹",
  },
  {
    key: "investmentAmount",
    label: "مبلغ سرمایه‌گذاری",
    group: "contract",
    sample: "۵۰۰,۰۰۰,۰۰۰",
  },
] as const;

export type SmsTemplateVariable = (typeof smsTemplateVariables)[number];

export type SmsTemplateVariableKey = SmsTemplateVariable["key"];
