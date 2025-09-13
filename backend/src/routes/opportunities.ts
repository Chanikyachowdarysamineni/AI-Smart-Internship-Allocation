import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { Opportunity } from "../models/Opportunity";

const router = Router();

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  companyId: z.string().min(1),
});

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
  const list = await Opportunity.find().lean();
    res.json(list);
  } catch (e) {
    next(e);
  }
});

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createSchema.parse(req.body);
  const created = await Opportunity.create(data);
    res.status(201).json(created);
  } catch (e) {
    next(e);
  }
});

router.get(":id", async (req: Request, res: Response, next: NextFunction) => {
  try {
  const item = await Opportunity.findById(req.params.id).lean();
    if (!item) return res.status(404).json({ error: "Not found" });
    res.json(item);
  } catch (e) {
    next(e);
  }
});

export default router;
