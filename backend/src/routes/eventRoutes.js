import express from "express";
import * as eventController from "../controllers/eventController.js";
import { requireActive, requireAuth, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Publish an event: approved club admins and platform admins only
router.route('/')
    .post(requireAuth, requireRole("clubAdmin", "platformAdmin"), requireActive, eventController.post);

export default router;
