import mongoose from "mongoose";

export interface IRecommendationCache {
  _id: string;
  userId: string;
  data: unknown;
  createdAt: Date;
}

const schema = new mongoose.Schema<IRecommendationCache>(
  {
    userId: { type: String, required: true, index: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const RecommendationCache = mongoose.model<IRecommendationCache>("RecommendationCache", schema);
