import express from "express";

import {
  getAllPublicArticles,
  getPublicArticle,
  likeArticle,
} from "../controllers/publicArticle.controller.js";

import { identifyVisitor } from "../middleware/visitor.middleware.js";

const router = express.Router();

router.get("/", getAllPublicArticles);

router.get("/:slug", identifyVisitor, getPublicArticle);
router.post("/:slug/like", identifyVisitor, likeArticle);

export default router;
