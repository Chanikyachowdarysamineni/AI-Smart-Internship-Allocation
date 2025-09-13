import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import { errorHandler } from "./middleware/error";
import router from "./routes/index";

export const app = express();

app.use(helmet());
app.use(cors({
  origin: [env.CORS_ORIGIN, 'http://10.10.28.250:3000'],
  credentials: true
}));
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.get("/api/v1/admin/health", (_req, res) => {
  res.json({ status: "ok", env: env.NODE_ENV });
});

app.use("/api/v1", router);

app.use(errorHandler);
