import { Router, type Request, type Response, type NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { User } from "../models/User";
import { env } from "../config/env";

const router = Router();

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).optional(),
});

router.post("/signup", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, name } = credentialsSchema.parse(req.body);
  const existing = await User.findOne({ email }).lean();
    if (existing) return res.status(409).json({ error: "Email already in use" });
    const hash = await bcrypt.hash(password, 10);
  const created = await User.create({ email, passwordHash: hash, name: name ?? email });
  const token = jwt.sign({ sub: created._id, email: created.email }, env.JWT_SECRET, { expiresIn: "7d" });
  res.status(201).json({ token, user: { id: created._id, email: created.email, name: created.name } });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = credentialsSchema.parse(req.body);
  const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });
  const token = jwt.sign({ sub: user!._id, email: user!.email }, env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user!._id, email: user!.email, name: user!.name } });
  } catch (err) {
    next(err);
  }
});

export default router;
