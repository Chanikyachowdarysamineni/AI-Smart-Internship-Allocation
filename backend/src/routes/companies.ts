import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { Company } from "../models/Company";

const router = Router();

const createSchema = z.object({ name: z.string().min(1), description: z.string().optional() });

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
  const list = await Company.find().lean();
    res.json(list);
  } catch (e) {
    next(e);
  }
});

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createSchema.parse(req.body);
  const created = await Company.create(data);
    res.status(201).json(created);
  } catch (e) {
    next(e);
  }
});

export default router;
