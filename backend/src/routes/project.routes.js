import express from "express";
import { validateUUID } from "../middleware/validateUUID.js";

import {
  create,
  getAll,
  getOne,
  update,
  remove,
} from "../controllers/project.controller.js";

import { authenticateAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// All project routes require admin authentication
router.use(authenticateAdmin);

router.post("/", create);
router.get("/", getAll);
router.get("/:id", validateUUID(), getOne);
router.patch("/:id", validateUUID(), update);
router.delete("/:id", validateUUID(), remove);

export default router;
