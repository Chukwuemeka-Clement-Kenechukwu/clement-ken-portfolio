import express from "express";

import {
  getAll,
  attach,
  update,
  remove,
} from "../controllers/projectMedia.controller.js";

import { authenticateAdmin } from "../middleware/auth.middleware.js";
import { validateUUID } from "../middleware/validateUUID.js";

const router = express.Router();

// Retrieve all media attached to a project.
router.get(
  "/:projectId/media",
  authenticateAdmin,
  validateUUID("projectId"),
  getAll,
);

// Attach existing media to a project.
router.post(
  "/:projectId/media",
  authenticateAdmin,
  validateUUID("projectId"),
  attach,
);

// Update an attached media item's role or position.
router.patch(
  "/:projectId/media/:mediaId",
  authenticateAdmin,
  validateUUID("projectId"),
  validateUUID("mediaId"),
  update,
);

// Detach media from a project.
router.delete(
  "/:projectId/media/:mediaId",
  authenticateAdmin,
  validateUUID("projectId"),
  validateUUID("mediaId"),
  remove,
);

export default router;
