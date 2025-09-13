import dotenv from "dotenv";
dotenv.config();

const required = (key: string, fallback?: string) => {
  const v = process.env[key] ?? fallback;
  if (!v) throw new Error(`Missing env var: ${key}`);
  return v;
};

export const env = {
  PORT: Number(process.env.PORT ?? 4000),
  NODE_ENV: process.env.NODE_ENV ?? "development",
  JWT_SECRET: required("JWT_SECRET", "change_me"),
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? "http://localhost:3000",
  MONGODB_URI: required("MONGODB_URI", "mongodb://127.0.0.1:27017/ai-smart-allocation"),
};
