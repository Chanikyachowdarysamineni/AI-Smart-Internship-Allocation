import mongoose from "mongoose";

export interface IAuditLog {
  _id: string;
  userId?: string;
  action: string;
  context?: unknown;
  createdAt: Date;
}

const schema = new mongoose.Schema<IAuditLog>(
  {
    userId: { type: String },
    action: { type: String, required: true },
    context: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const AuditLog = mongoose.model<IAuditLog>("AuditLog", schema);
