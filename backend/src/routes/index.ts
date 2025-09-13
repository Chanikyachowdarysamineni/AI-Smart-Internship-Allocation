import { Router, type Request, type Response } from "express";
import auth from "./auth";
import uploads from "./uploads";
import opportunities from "./opportunities";
import companies from "./companies";

const router = Router();

router.get("/ping", (_req: Request, res: Response) => res.json({ ok: true }));
router.use("/auth", auth);
router.use("/uploads", uploads);
router.use("/opportunities", opportunities);
router.use("/companies", companies);

export default router;
