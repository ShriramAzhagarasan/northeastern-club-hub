// src/services/notificationService.js

import mongoose from "mongoose";
import Notification from "../models/Notification.js";

export const createNotification = async (data) => {
  const notification = new Notification(data);
  return await notification.save();
};

// Returns notifications for a recipient type: broadcasts (no recipientId) plus,
// when a valid recipientId is given, the ones addressed to that recipient.
export const getNotifications = async (recipientType, recipientId = null) => {
  const query = { recipientType };
  if (recipientId && mongoose.isValidObjectId(recipientId)) {
    query.$or = [{ recipientId: null }, { recipientId }];
  } else {
    query.recipientId = null;
  }

  return await Notification.find(query).sort({ timestamp: -1 });
};

export const markAsRead = async (notificationId) => {
  if (!mongoose.isValidObjectId(notificationId)) return null;
  return await Notification.findByIdAndUpdate(notificationId, { isRead: true }, { new: true });
};
