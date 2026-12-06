
// import mongoose from "mongoose";

// import { NotificationRecipientLogModel } from "../../models/notification-recipient-log.model.js";
// import NotificationOutboxModel from "../../models/notification-outbox.model.js";

// import UserModel from "../../models/user.model.js";

// class ContractStartReminder {
//   async run(input: Date) {
//     // 1. محاسبه تاریخ امروز به وقت تهران
//     const dateKey = new Intl.DateTimeFormat("en-CA", {
//       timeZone: "Asia/Tehran",
//       year: "numeric",
//       month: "2-digit",
//       day: "2-digit",
//     }).format(input);

//     const start = new Date(`${dateKey}T00:00:00.000+03:30`);
//     const end = new Date(`${dateKey}T23:59:59.999+03:30`);

//     // 2. پیدا کردن کاربران دارای شروع قرارداد امروز
//     const users = await UserModel.find({
//       contractStartDate: {
//         $gte: start,
//         $lte: end,
//       },
//       isActive: true,
//     })
//       .select("_id firstName lastName")
//       .lean();

//     if (!users.length) {
//       console.log(`[ContractStart] No users found for ${dateKey}`);

//       return {
//         queued: 0,
//         reason: "no-users",
//       };
//     }

//     // 3. ساخت Notification و Outbox
//     const recipients = users.map((user) => {
//       const recipientId = new mongoose.Types.ObjectId(
//         user._id.toString(),
//       );

//       const localId =
//         `${recipientId.toString()}-contract_start-${dateKey}`;

//       const notificationData = {
//         userId: recipientId.toString(),
//         title: "📄 شروع قرارداد",
//         message: `${user.firstName} ${user.lastName} عزیز، قرارداد شما از امروز آغاز شده است.`,
//         type: "contract_start" as const,
//         deduplicationKey: localId,
//       };

//       return {
//         recipientId,
//         localId,
//         notificationData,

//         log: {
//           userId: recipientId,
//           type: "contract_start" as const,
//           title: notificationData.title,
//           message: notificationData.message,
//           localId,
//           status: "queued" as const,
//         },

//         outbox: {
//           eventType: "notification.send" as const,
//           source: "reminder" as const,
//           recipientId,
//           localId,
//           payload: notificationData,
//           status: "pending" as const,
//           attempts: 0,
//           nextAttemptAt: new Date(),
//         },
//       };
//     });

//     // 4. ثبت اتمیک Log و Outbox
//     const session = await mongoose.startSession();

//     try {
//       await session.withTransaction(
//         async () => {
//           await NotificationRecipientLogModel.insertMany(
//             recipients.map((item) => item.log),
//             {
//               session,
//               ordered: true,
//             },
//           );

//           await NotificationOutboxModel.insertMany(
//             recipients.map((item) => item.outbox),
//             {
//               session,
//               ordered: true,
//             },
//           );
//         },
//         {
//           readPreference: "primary",
//           readConcern: {
//             level: "snapshot",
//           },
//           writeConcern: {
//             w: "majority",
//           },
//         },
//       );
//     } finally {
//       await session.endSession();
//     }

//     console.log(
//       `[ContractStart] Created ${recipients.length} Outbox events for ${dateKey}`,
//     );

//     return {
//       queued: recipients.length,
//       dateKey,
//     };
//   }
// }

// export default new ContractStartReminder();
