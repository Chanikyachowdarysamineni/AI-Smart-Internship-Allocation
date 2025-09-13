import type { NextFunction, Request, Response } from "express";

export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";
  if (process.env.NODE_ENV !== "test") {
    // eslint-disable-next-line no-console
    console.error("ErrorHandler:", err);
  }
  res.status(status).json({ error: message });
};
