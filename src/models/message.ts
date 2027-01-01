import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const MessageSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "Chat", required: true, index: true },
    senderId: { type: String, required: true, index: true },
    content: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

MessageSchema.index({ chatId: 1, createdAt: 1 });

export type Message = InferSchemaType<typeof MessageSchema>;

export const MessageModel =
  (mongoose.models.Message as Model<Message>) ??
  mongoose.model<Message>("Message", MessageSchema);
