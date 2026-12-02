import express from "express";
import { validateUUID } from "../middleware/validateUUID.js";

import {
  upload,
  getAll,
  updateMetadata,
  remove,
} from "../controllers/media.controller.js";
import { authenticateAdmin } from "../middleware/auth.middleware.js";
import { uploadMedia } from "../middleware/upload.middleware.js";

const router = express.Router();

// Retrieve all uploaded media.
router.get("/", authenticateAdmin, getAll);

// Upload media (admin only)
router.post("/", authenticateAdmin, uploadMedia, upload);
// Update media metadata (admin only).
router.patch("/:id", authenticateAdmin, validateUUID(), updateMetadata);
// Delete media (admin only).
router.delete("/:id", authenticateAdmin, validateUUID(), remove);

export default router;
