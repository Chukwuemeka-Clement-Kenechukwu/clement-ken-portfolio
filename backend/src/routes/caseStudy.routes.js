import express from "express";

import {
  getOne,
  create,
  createSection,
  updateSection,
  removeSection,
  reorderSection,
  attachSectionMedia,
  getSectionMediaItems,
  detachSectionMedia,
  reorderSectionMediaItem,
} from "../controllers/caseStudy.controller.js";

import { authenticateAdmin } from "../middleware/auth.middleware.js";
import { validateUUID } from "../middleware/validateUUID.js";

const router = express.Router();

// Retrieve or create a case study for a project.
router.get(
  "/projects/:projectId/case-study",
  authenticateAdmin,
  validateUUID("projectId"),
  getOne,
);

router.post(
  "/projects/:projectId/case-study",
  authenticateAdmin,
  validateUUID("projectId"),
  create,
);

// Add a section to a case study.
router.post(
  "/case-studies/:caseStudyId/sections",
  authenticateAdmin,
  validateUUID("caseStudyId"),
  createSection,
);

// Update or delete a case study section.
router.patch(
  "/case-study-sections/:sectionId",
  authenticateAdmin,
  validateUUID("sectionId"),
  updateSection,
);

// Reorder a case study section.
router.patch(
  "/case-study-sections/:sectionId/reorder",
  authenticateAdmin,
  validateUUID("sectionId"),
  reorderSection,
);

router.delete(
  "/case-study-sections/:sectionId",
  authenticateAdmin,
  validateUUID("sectionId"),
  removeSection,
);

// Retrieve media attached to a case study section.
router.get(
  "/case-study-sections/:sectionId/media",
  authenticateAdmin,
  validateUUID("sectionId"),
  getSectionMediaItems,
);

// Attach existing media to a case study section.
router.post(
  "/case-study-sections/:sectionId/media",
  authenticateAdmin,
  validateUUID("sectionId"),
  attachSectionMedia,
);

router.patch(
  "/case-study-sections/:sectionId/media/:mediaId/reorder",
  authenticateAdmin,
  validateUUID("sectionId"),
  validateUUID("mediaId"),
  reorderSectionMediaItem,
);

// Detach media from a case study section.
router.delete(
  "/case-study-sections/:sectionId/media/:mediaId",
  authenticateAdmin,
  validateUUID("sectionId"),
  validateUUID("mediaId"),
  detachSectionMedia,
);

export default router;
