import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
  Popover,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";

interface Notification {
  id: string;
  message: string;
  isRead: boolean;
  timestamp: string; // To include notification timestamp for ordering
}

const NotificationMenu: React.FC<{
  recipientType: string;
  recipientId: string | null; // Optional for global notifications
  anchorEl: HTMLElement | null;
  onClose: () => void;
}> = ({ recipientType, recipientId, anchorEl, onClose }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const open = Boolean(anchorEl);
  const id = open ? "notification-popover" : undefined;

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await axios.get("http://localhost:3002/api/notifications", {
          params: { recipientType, recipientId },
        });
        setNotifications(response.data);
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      }
    };

    if (open) fetchNotifications();
  }, [recipientType, recipientId, open]);


  // Mark a notification as read
  const markAsRead = async (id: string) => {
    try {
      await axios.patch(`http://localhost:3002/api/notifications/${id}`);
      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === id ? { ...notification, isRead: true } : notification
        )
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  return (
    <Popover
      id={id}
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "center",
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "center",
      }}
    >
      <Box
        sx={{
          width: 300,
          maxHeight: 400,
          overflowY: "auto",
          backgroundColor: "#fff",
          color: "#000",
          boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
          borderRadius: "8px",
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", p: 2 }}>
          <Typography variant="h6">Notifications</Typography>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />
        <List>
          {notifications.length > 0 ? (
            notifications.map((notification) => (
              <ListItem
                key={notification.id}
                sx={{
                  backgroundColor: notification.isRead ? "#f0f0f0" : "#e0f7fa",
                  cursor: "pointer",
                }}
                onClick={() => markAsRead(notification.id)}
              >
                <ListItemText
                  primary={notification.message}
                  secondary={new Date(notification.timestamp).toLocaleString()}
                />
              </ListItem>
            ))
          ) : (
            <Typography variant="body2" sx={{ textAlign: "center", padding: "1rem" }}>
              No notifications yet.
            </Typography>
          )}
        </List>
      </Box>
    </Popover>
  );
};

export default NotificationMenu;
