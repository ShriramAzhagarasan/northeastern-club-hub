import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
      recipientType: {
          type: String,
          enum: ["User", "ClubAdmin", "PlatformAdmin"],
          required: true,
      },
      recipientId: { type: mongoose.Schema.Types.ObjectId, refPath: "recipientType", default: null }, // Optional for global notifications
      message: { type: String, required: true },
      timestamp: { type: Date, default: Date.now },
      isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
