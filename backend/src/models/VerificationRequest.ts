import mongoose from "mongoose";

export interface IVerificationRequest {
  _id: string;
  userId: string;
  kind: string;
  payload: unknown;
  status: string;
  createdAt: Date;
}

const schema = new mongoose.Schema<IVerificationRequest>(
  {
    userId: { type: String, required: true },
    kind: { type: String, required: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    status: { type: String, default: "pending" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const VerificationRequest = mongoose.model<IVerificationRequest>("VerificationRequest", schema);
