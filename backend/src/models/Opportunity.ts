import mongoose, { Types } from "mongoose";

export interface IOpportunity {
  _id: string;
  title: string;
  description: string;
  companyId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const opportunitySchema = new mongoose.Schema<IOpportunity>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  },
  { timestamps: true }
);

export const Opportunity = mongoose.model<IOpportunity>("Opportunity", opportunitySchema);
