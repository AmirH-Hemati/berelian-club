import type { ClientSession } from "mongoose";
import { ConversationModel } from "../../models/conversation.model.js";

import { AppError } from "../../utils/AppError.js";
import type mongoose from "mongoose";

export class ConversationService {
  async findById(conversationId: string) {
    return ConversationModel.findById(conversationId);
  }

  async getConversationByRequest(
    requestId: string,
    userId: string,
    isAdmin: boolean,
  ) {
    const conversation = await ConversationModel.findOne({
      request: requestId,
    });

    if (!conversation) {
      throw new AppError("چتی برای این درخواست یافت نشد", 404);
    }

    this.assertAccess(conversation, userId, isAdmin);

    return conversation;
  }

  async getConversationForParticipant(
    conversationId: string,
    userId: string,
    isAdmin = false,
  ) {
    const conversation = await ConversationModel.findById(conversationId);

    if (!conversation) {
      throw new AppError("مکالمه یافت نشد", 404);
    }

    this.assertAccess(conversation, userId, isAdmin);

    return conversation;
  }

  async getActiveConversationForParticipant(
    conversationId: string,
    userId: string,
    isAdmin: boolean,
  ) {
    const conversation = await this.getConversationForParticipant(
      conversationId,
      userId,
      isAdmin,
    );

    if (!conversation.isActive) {
      throw new AppError("این مکالمه بسته شده است", 400);
    }

    return conversation;
  }

  async createForRequest(
    requestId: string,
    userId: string,
    receptionId: string,
    session: mongoose.ClientSession,
  ) {
    const conversation = await ConversationModel.create(
      [
        {
          participants: [userId, receptionId],
          request: requestId,
          isActive: true,
        },
      ],
      { session },
    );

    return conversation[0];
  }

  async closeConversation(
    conversationId: string,
    userId: string,
    isAdmin: boolean,
  ) {
    const conversation = await this.getConversationForParticipant(
      conversationId,
      userId,
      isAdmin,
    );

    if (!conversation.isActive) {
      throw new AppError("این مکالمه قبلاً بسته شده است", 400);
    }

    conversation.isActive = false;
    conversation.closedAt = new Date();

    await conversation.save();

    return conversation;
  }

  async closeByRequest(requestId: string) {
    const conversation = await ConversationModel.findOne({
      request: requestId,
    });

    if (!conversation) {
      return null;
    }

    conversation.isActive = false;
    conversation.closedAt = new Date();

    await conversation.save();

    return conversation;
  }

  async updateLastMessage(conversationId: string, messageId: string) {
    return ConversationModel.findByIdAndUpdate(
      conversationId,
      {
        lastMessage: messageId,
      },
      {
        returnDocument: "after",
      },
    );
  }

  async findByRequest(requestId: string, session?: ClientSession) {
    return ConversationModel.findOne({
      request: requestId,
    }).session(session ?? null);
  }

  async deleteConversation(conversationId: string, session?: ClientSession) {
    return ConversationModel.findByIdAndDelete(conversationId).session(
      session ?? null,
    );
  }

  private assertAccess(conversation: any, userId: string, isAdmin: boolean) {
    if (isAdmin) return;

    const isParticipant = conversation.participants.some(
      (participant: any) =>
        (participant._id ?? participant).toString() === userId,
    );

    if (!isParticipant) {
      throw new AppError("شما دسترسی به این مکالمه ندارید", 403);
    }
  }
}
