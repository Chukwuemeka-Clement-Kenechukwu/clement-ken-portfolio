import { Router } from "express";

import { getAll, getBySlug } from "../controllers/publicProject.controller.js";

const router = Router();

// Public projects listing.
router.get("/", getAll);

// Public project detail by slug.
router.get("/:slug", getBySlug);

export default router;
