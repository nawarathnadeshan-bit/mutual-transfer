import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const ChatSchema = new Schema(
  {
    type: { type: String, enum: ["direct", "group"], required: true, index: true },
    memberIds: [{ type: String, required: true, index: true }],
    memberSetKey: { type: String, required: true, unique: true, index: true },
    matchType: { type: String, enum: ["direct", "triangle", "square"], required: true },
  },
  { timestamps: true }
);

ChatSchema.index({ memberIds: 1 });

export type Chat = InferSchemaType<typeof ChatSchema>;

export const ChatModel =
  (mongoose.models.Chat as Model<Chat>) ??
  mongoose.model<Chat>("Chat", ChatSchema);
