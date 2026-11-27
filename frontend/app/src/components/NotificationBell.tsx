import { useCallback, useEffect, useState } from "react";
import { Badge, Box, Button, ButtonBase, CircularProgress, IconButton, Popover, Typography } from "@mui/material";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import {
  describeError,
  getNotifications,
  markNotificationRead,
  type AppNotification,
  type RecipientType,
} from "../api";
import { timeAgo } from "../lib/dates";
import { brand } from "../theme";

interface NotificationBellProps {
  recipientType: RecipientType;
  recipientId: string;
}

const NotificationBell = ({ recipientType, recipientId }: NotificationBellProps) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await getNotifications(recipientType, recipientId));
      setError(null);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setLoading(false);
    }
  }, [recipientType, recipientId]);

  // Load once for the unread badge; refresh whenever the panel opens.
  useEffect(() => {
    load();
  }, [load]);

  const unread = items.filter((n) => !n.isRead);

  const markRead = async (ids: string[]) => {
    setItems((prev) => prev.map((n) => (ids.includes(n._id) ? { ...n, isRead: true } : n)));
    try {
      await Promise.all(ids.map(markNotificationRead));
    } catch (err) {
      setError(describeError(err));
      load();
    }
  };

  return (
    <>
      <IconButton
        color="inherit"
        aria-label={unread.length ? `Notifications, ${unread.length} unread` : "Notifications"}
        onClick={(e) => {
          setAnchor(e.currentTarget);
          load();
        }}
      >
        <Badge badgeContent={unread.length} color="primary" max={9}>
          <NotificationsNoneOutlinedIcon />
        </Badge>
      </IconButton>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { width: 380, maxWidth: "calc(100vw - 32px)", mt: 1, borderRadius: 1 } } }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 2.5,
            py: 2,
            borderBottom: `1px solid ${brand.line}`,
          }}
        >
          <Typography variant="h5" component="h2">
            Notifications
          </Typography>
          {unread.length > 0 && (
            <Button size="small" onClick={() => markRead(unread.map((n) => n._id))}>
              Mark all as read
            </Button>
          )}
        </Box>

        <Box sx={{ maxHeight: 420, overflowY: "auto" }}>
          {error ? (
            <Box sx={{ p: 2.5, display: "grid", gap: 1.5, justifyItems: "start" }}>
              <Typography variant="body2">{error}</Typography>
              <Button size="small" variant="outlined" color="secondary" onClick={load}>
                Try again
              </Button>
            </Box>
          ) : loading && items.length === 0 ? (
            <Box sx={{ p: 4, display: "grid", placeItems: "center" }}>
              <CircularProgress size={24} aria-label="Loading notifications" />
            </Box>
          ) : items.length === 0 ? (
            <Box sx={{ p: 2.5 }}>
              <Typography variant="body1" fontWeight={700}>
                You're all caught up
              </Typography>
              <Typography variant="body2" color="text.secondary">
                New events from clubs will show up here.
              </Typography>
            </Box>
          ) : (
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
              {items.map((n) => (
                <Box component="li" key={n._id} sx={{ borderBottom: `1px solid ${brand.concrete}` }}>
                  <ButtonBase
                    onClick={() => !n.isRead && markRead([n._id])}
                    sx={{
                      width: "100%",
                      textAlign: "left",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 1.5,
                      px: 2.5,
                      py: 1.75,
                      "&:hover": { bgcolor: brand.concrete },
                    }}
                    aria-label={n.isRead ? n.message : `${n.message} (unread, select to mark as read)`}
                  >
                    <Box
                      aria-hidden
                      sx={{
                        width: 8,
                        height: 8,
                        mt: 0.9,
                        flexShrink: 0,
                        borderRadius: "50%",
                        bgcolor: n.isRead ? "transparent" : brand.red,
                      }}
                    />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: n.isRead ? 400 : 650 }}>
                        {n.message}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {timeAgo(n.timestamp)}
                      </Typography>
                    </Box>
                  </ButtonBase>
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Popover>
    </>
  );
};

export default NotificationBell;
