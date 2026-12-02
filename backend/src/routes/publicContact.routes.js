import express from "express";
import { getContact } from "../controllers/publicContact.controller.js";

const router = express.Router();

router.get("/", getContact);

export default router;
