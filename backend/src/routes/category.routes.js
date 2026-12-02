import express from "express";

import {
  getAll,
  create,
  update,
  remove,
} from "../controllers/category.controller.js";

import { authenticateAdmin } from "../middleware/auth.middleware.js";
import { validateUUID } from "../middleware/validateUUID.js";

const router = express.Router();

// Retrieve all article categories.
router.get("/", authenticateAdmin, getAll);

// Create an article category.
router.post("/", authenticateAdmin, create);

// Update an article category.
router.patch("/:id", authenticateAdmin, validateUUID("id"), update);

// Delete an article category.
router.delete("/:id", authenticateAdmin, validateUUID("id"), remove);

export default router;
