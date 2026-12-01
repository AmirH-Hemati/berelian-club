import { smsQueue } from "../../infrastructure/sms/sms.queue.js";
import UserModel from "../../models/user.model.js";
import ReminderTemplateSettingModel from "../../modules/ReminderTemplateSetting/reminder-template-setting.model.js";

class BirthdayReminder {
  async run(today: Date) {
    today.setHours(0, 0, 0, 0);

    const month = today.getMonth() + 1;
    const day = today.getDate();

    const dateKey = [
      today.getFullYear(),
      String(month).padStart(2, "0"),
      String(day).padStart(2, "0"),
    ].join("-");

    // 1. پیدا کردن کاربران متولد امروز
    const users = await UserModel.find({
      birthMonth: month,
      birthDay: day,
      isActive: true,
    })
      .select("_id")
      .lean();

    if (!users.length) {
      console.log("No birthday users found");
      return;
    }

    // 2. دریافت تنظیمات Reminder تولد و تمپلت انتخاب‌شده
    const reminderSetting = await ReminderTemplateSettingModel.findOne({
      reminderType: "birthday",
      isActive: true,
    }).populate("smsTemplate");

    if (!reminderSetting || !reminderSetting.smsTemplate) {
      console.log("Birthday SMS template is not configured");
      return;
    }

    // 3. محتوای تمپلت
    const templateContent = reminderSetting.smsTemplate.content;

    if (!templateContent) {
      throw new Error("Birthday SMS template content is empty");
    }

    // 4. ساخت SMS Jobs
    const jobs = users.map((user) => {
      const userId = user._id.toString();

      const deduplicationKey = `birthday-sms-${dateKey}-${userId}`;

      return {
        name: "send-sms" as const,
        data: {
          source: "reminder" as const,
          reminderType: "birthday" as const,
          recipientId: userId,
          templateSnapshot: {
            content: templateContent,
          },
          deduplicationKey,
          localId: deduplicationKey,
        },
        opts: {
          jobId: deduplicationKey,
        },
      };
    });

    // 5. اضافه کردن Jobها به صف پیامک
    await smsQueue.addBulk(jobs);

    console.log(`Birthday SMS jobs queued: ${jobs.length}`);
  }
}

export default new BirthdayReminder();
