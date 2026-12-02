import { Router } from "express";

import {
  getAll,
  getBySlug,
  likeEntry,
} from "../controllers/publicJournal.controller.js";

import { identifyVisitor } from "../middleware/visitor.middleware.js";

const router = Router();

router.get("/", getAll);

router.get("/:slug", identifyVisitor, getBySlug);
router.post("/:slug/like", identifyVisitor, likeEntry);

export default router;
