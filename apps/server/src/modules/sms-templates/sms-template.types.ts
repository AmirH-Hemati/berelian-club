import mongoose from "mongoose";

export interface SmsTemplateDocument extends mongoose.Document {
  name: string;
  description?: string;
  content: string;
  variables: string[];
  isActive: boolean;
  isDeleted: boolean;
  createdBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateSmsTemplateInput = {
  name: string;
  description?: string;
  content: string;
};

export type UpdateSmsTemplateInput = Partial<CreateSmsTemplateInput> & {
  isActive?: boolean;
};
