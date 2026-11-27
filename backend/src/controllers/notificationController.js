// src/controllers/notificationController.js

import * as notificationService from "../services/notificationSrvice.js";

export const createNotification = async (req, res) => {
  try {
    const notification = await notificationService.createNotification(req.body);
    res.status(201).json(notification);
  } catch (err) {
    res.status(500).json({ error: "Failed to create notification" });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const { recipientType, recipientId } = req.query;
    const notifications = await notificationService.getNotifications(recipientType, recipientId);
    res.status(200).json(notifications);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
};

export const markNotificationAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const notification = await notificationService.markAsRead(notificationId);
    if (!notification) {
      return res.status(404).json({ code: "ERR_404", message: "Notification not found" });
    }
    res.status(200).json(notification);
  } catch (err) {
    res.status(500).json({ error: "Failed to mark notification as read" });
  }
};
