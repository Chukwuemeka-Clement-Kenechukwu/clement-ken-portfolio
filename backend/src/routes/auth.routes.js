import { Router } from "express";
import rateLimit from "express-rate-limit";

import { login, logout } from "../controllers/auth.controller.js";
import { authenticateAdmin } from "../middleware/auth.middleware.js";

const router = Router();

// Limit administrator login attempts.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again in 15 minutes.",
  },
});

// Administrator login
router.post("/login", loginLimiter, login);

// Administrator logout
router.post("/logout", authenticateAdmin, logout);

// Get currently authenticated administrator
router.get("/me", authenticateAdmin, (req, res) => {
  return res.status(200).json({
    success: true,
    admin: req.admin,
    session: req.session,
  });
});

export default router;
