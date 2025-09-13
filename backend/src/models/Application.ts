import mongoose, { Types } from "mongoose";

export type AppStatus = "PENDING" | "REVIEW" | "ACCEPTED" | "REJECTED";

export interface IApplication {
  _id: string;
  userId: Types.ObjectId;
  opportunityId: Types.ObjectId;
  status: AppStatus;
  createdAt: Date;
  updatedAt: Date;
}

const applicationSchema = new mongoose.Schema<IApplication>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    opportunityId: { type: mongoose.Schema.Types.ObjectId, ref: "Opportunity", required: true },
    status: { type: String, enum: ["PENDING", "REVIEW", "ACCEPTED", "REJECTED"], default: "PENDING" },
  },
  { timestamps: true }
);

export const Application = mongoose.model<IApplication>("Application", applicationSchema);
