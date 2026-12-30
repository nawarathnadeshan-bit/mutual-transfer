import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const HospitalSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    province: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

HospitalSchema.index({ name: 1 }, { unique: true });
HospitalSchema.index({ district: 1 });
HospitalSchema.index({ province: 1 });

export type Hospital = InferSchemaType<typeof HospitalSchema>;

export const HospitalModel =
  (mongoose.models.Hospital as Model<Hospital>) ??
  mongoose.model<Hospital>("Hospital", HospitalSchema);
