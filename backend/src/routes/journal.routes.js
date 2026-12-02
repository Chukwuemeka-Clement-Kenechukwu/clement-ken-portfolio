import express from "express";

import {
  getAll,
  getById,
  create,
  update,
  remove,
} from "../controllers/journal.controller.js";

import {
  getAll as getJournalMedia,
  attach as attachJournalMedia,
  update as updateJournalMedia,
  remove as removeJournalMedia,
} from "../controllers/journalMedia.controller.js";

import { authenticateAdmin } from "../middleware/auth.middleware.js";

import { validateUUID } from "../middleware/validateUUID.js";

const router = express.Router();

router.get("/", authenticateAdmin, getAll);

router.post("/", authenticateAdmin, create);

router.get("/:id", authenticateAdmin, validateUUID("id"), getById);

// Journal media routes
router.get(
  "/:journalId/media",
  authenticateAdmin,
  validateUUID("journalId"),
  getJournalMedia,
);

router.post(
  "/:journalId/media",
  authenticateAdmin,
  validateUUID("journalId"),
  attachJournalMedia,
);

router.patch(
  "/:journalId/media/:mediaId",
  authenticateAdmin,
  validateUUID("journalId"),
  validateUUID("mediaId"),
  updateJournalMedia,
);

router.delete(
  "/:journalId/media/:mediaId",
  authenticateAdmin,
  validateUUID("journalId"),
  validateUUID("mediaId"),
  removeJournalMedia,
);

router.patch("/:id", authenticateAdmin, validateUUID("id"), update);

router.delete("/:id", authenticateAdmin, validateUUID("id"), remove);

export default router;
