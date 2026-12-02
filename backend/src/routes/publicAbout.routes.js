import { Router } from "express";
import { getAbout } from "../controllers/publicAbout.controller.js";

const router = Router();

router.get("/", getAbout);

export default router;
