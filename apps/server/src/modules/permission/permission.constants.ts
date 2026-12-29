export const PERMISSIONS = [
  // Users
  { key: "users.read", name: "مشاهده کاربران", group: "users" },
  { key: "users.create", name: "ایجاد کاربر", group: "users" },
  { key: "users.update", name: "ویرایش کاربران", group: "users" },
  { key: "users.delete", name: "حذف کاربران", group: "users" },

  // Requests
  { key: "requests.read", name: "مشاهده درخواست‌ها", group: "requests" },
  { key: "requests.create", name: "ایجاد درخواست", group: "requests" },
  {
    key: "requests.update",
    name: "ویرایش و مدیریت درخواست‌ها",
    group: "requests",
  },
  { key: "requests.delete", name: "حذف درخواست‌ها", group: "requests" },

  // Files
  { key: "files.read", name: "مشاهده فایل‌ها", group: "files" },
  { key: "files.create", name: "آپلود فایل", group: "files" },
  { key: "files.delete", name: "حذف فایل‌ها", group: "files" },

  // User Files
  {
    key: "userFiles.create",
    name: "ارسال فایل به کاربران",
    group: "userFiles",
  },

  // User Banks
  { key: "userBank.inquiry", name: "استعلام اطلاعات بانکی", group: "userBank" },

  // Appointments
  {
    key: "appointments.read",
    name: "مشاهده نوبت مشاوره ها",
    group: "appointments",
  },
  {
    key: "appointments.create",
    name: "ایجاد نوبت مشاوره",
    group: "appointments",
  },
  {
    key: "appointments.update",
    name: "ویرایش و مدیریت نوبت مشاوره ها",
    group: "appointments",
  },
  {
    key: "appointments.delete",
    name: "حذف نوبت مشاوره ها",
    group: "appointments",
  },

  // SMS Templates
  {
    key: "sms-templates.read",
    name: "مشاهده قالب‌های پیامکی",
    group: "sms-templates",
  },
  {
    key: "sms-templates.create",
    name: "ایجاد قالب پیامکی",
    group: "sms-templates",
  },
  {
    key: "sms-templates.update",
    name: "ویرایش قالب پیامکی",
    group: "sms-templates",
  },
  {
    key: "sms-templates.delete",
    name: "حذف قالب پیامکی",
    group: "sms-templates",
  },

  // SMS Campaigns
  {
    key: "sms-campaigns.read",
    name: "مشاهده کمپین‌های پیامکی",
    group: "sms-campaigns",
  },
  {
    key: "sms-campaigns.create",
    name: "ایجاد و ارسال کمپین پیامکی",
    group: "sms-campaigns",
  },
  {
    key: "sms-campaigns.update",
    name: "ویرایش کمپین پیامکی",
    group: "sms-campaigns",
  },
  {
    key: "sms-campaigns.delete",
    name: "حذف کمپین پیامکی",
    group: "sms-campaigns",
  },

  // Session Reports
  {
    key: "sessionReports.read",
    name: "مشاهده گزارش جلسات",
    group: "sessionReports",
  },
  {
    key: "sessionReports.create",
    name: "ثبت گزارش جلسه",
    group: "sessionReports",
  },
  {
    key: "sessionReports.update",
    name: "ویرایش گزارش جلسه",
    group: "sessionReports",
  },
  {
    key: "sessionReports.delete",
    name: "حذف گزارش جلسه",
    group: "sessionReports",
  },

  // Follow Ups
  { key: "followUps.read", name: "مشاهده پیگیری‌ها", group: "followUps" },
  { key: "followUps.create", name: "ایجاد پیگیری", group: "followUps" },
  {
    key: "followUps.update",
    name: "ویرایش و تکمیل پیگیری",
    group: "followUps",
  },
  { key: "followUps.delete", name: "حذف پیگیری", group: "followUps" },

  // Contracts
  { key: "contracts.read", name: "مشاهده قراردادها", group: "contracts" },
  { key: "contracts.create", name: "ایجاد قرارداد", group: "contracts" },
  { key: "contracts.update", name: "ویرایش قرارداد", group: "contracts" },
  { key: "contracts.delete", name: "حذف قرارداد", group: "contracts" },
] as const;

export const ROLE_PERMISSION_PRESETS = {
  admin: [],

  investor: [],

  reception: [
    // Users - Full Access
    "users.read",
    "users.create",
    "users.update",
    "users.delete",

    // Requests - Full Access
    "requests.read",
    "requests.create",
    "requests.update",
    "requests.delete",

    // Files
    "files.read",
    "files.create",
    "files.delete",
    // User Files
    "userFiles.create",

    // User Banks
    "userBank.inquiry",

    // SMS
    "sms-templates.read",
    "sms-campaigns.read",

    // Session Reports
    "sessionReports.read",

    // Contracts - Full Access
    "contracts.read",
    "contracts.create",
    "contracts.update",
    "contracts.delete",
  ],

  consultant: [
    // Users
    "users.read",

    // Requests
    "requests.read",

    // Appointments - Full Access
    "appointments.read",
    "appointments.create",
    "appointments.update",
    "appointments.delete",

    // SMS
    "sms-templates.read",
    "sms-campaigns.read",

    // Session Reports
    "sessionReports.read",
    "sessionReports.create",
    "sessionReports.update",

    // Follow Ups
    "followUps.read",
    "followUps.create",
    "followUps.update",
    "followUps.delete",
  ],
} as const;
