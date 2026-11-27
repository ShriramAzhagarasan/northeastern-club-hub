// src/routes/notificationRoutes.js

import express from "express";
import * as notificationController from "../controllers/notificationController.js";

const router = express.Router();

router.post("/", notificationController.createNotification);
router.get("/", notificationController.getNotifications);
router.patch("/:notificationId", notificationController.markNotificationAsRead);

export default router;
