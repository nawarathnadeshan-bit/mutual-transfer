import mongoose, { Schema, InferSchemaType, Model, Types } from "mongoose";

const UserSchema = new Schema(
  {
    googleId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    image: { type: String, required: false },
    currentHospitalId: { type: Types.ObjectId, ref: "Hospital", index: true },
    expectedHospitalId: { type: Types.ObjectId, ref: "Hospital", index: true },
    profession: { type: String, default: "nurse", index: true },
    onboardingCompleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export type User = InferSchemaType<typeof UserSchema>;

export const UserModel =
  (mongoose.models.User as Model<User>) ??
  mongoose.model<User>("User", UserSchema);
