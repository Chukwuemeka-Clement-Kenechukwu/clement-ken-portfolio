import express from "express";

import {
  create,
  getAll,
  getOne,
  update,
  remove,
} from "../controllers/article.controller.js";
import {
  getAll as getArticleMedia,
  attach as attachArticleMedia,
  update as updateArticleMedia,
  remove as removeArticleMedia,
} from "../controllers/articleMedia.controller.js";

import { authenticateAdmin } from "../middleware/auth.middleware.js";
import { validateUUID } from "../middleware/validateUUID.js";

const router = express.Router();

// Create an article.
router.post("/", authenticateAdmin, create);

// Retrieve all articles.
router.get("/", authenticateAdmin, getAll);

// Article media routes
router.get(
  "/:articleId/media",
  authenticateAdmin,
  validateUUID("articleId"),
  getArticleMedia,
);

router.post(
  "/:articleId/media",
  authenticateAdmin,
  validateUUID("articleId"),
  attachArticleMedia,
);

router.patch(
  "/:articleId/media/:mediaId",
  authenticateAdmin,
  validateUUID("articleId"),
  validateUUID("mediaId"),
  updateArticleMedia,
);

router.delete(
  "/:articleId/media/:mediaId",
  authenticateAdmin,
  validateUUID("articleId"),
  validateUUID("mediaId"),
  removeArticleMedia,
);

// Retrieve one article.
router.get("/:id", authenticateAdmin, validateUUID("id"), getOne);

// Update an article.
router.patch("/:id", authenticateAdmin, validateUUID("id"), update);

// Delete an article.
router.delete("/:id", authenticateAdmin, validateUUID("id"), remove);

export default router;
