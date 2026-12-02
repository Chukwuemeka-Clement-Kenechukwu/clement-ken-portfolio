import express from "express";

import { getAll, getOne, update } from "../controllers/settings.controller.js";

import { authenticateAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// All settings routes require admin authentication
router.use(authenticateAdmin);

router.get("/", getAll);
router.get("/:key", getOne);
router.put("/:key", update);

export default router;
