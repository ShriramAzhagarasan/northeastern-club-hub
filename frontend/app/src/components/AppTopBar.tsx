import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Box,
  ButtonBase,
  Divider,
  InputBase,
  ListItemIcon,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import { useAuth, useSignOutToHome } from "../auth/context";
import { roles } from "../lib/roles";
import { brand } from "../theme";
import NotificationBell from "./NotificationBell";
import Wordmark from "./Wordmark";

interface AppTopBarProps {
  search?: { value: string; onChange: (value: string) => void };
}

export const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const SearchField = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
  <Box
    role="search"
    sx={{
      display: "flex",
      alignItems: "center",
      gap: 1,
      px: 1.5,
      height: 40,
      width: "100%",
      bgcolor: "rgba(255,255,255,0.12)",
      border: "1px solid rgba(255,255,255,0.18)",
      "&:focus-within": { bgcolor: brand.white, color: brand.black, borderColor: brand.white },
      color: "rgba(255,255,255,0.8)",
    }}
  >
    <SearchIcon fontSize="small" aria-hidden />
    <InputBase
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search events by name"
      inputProps={{ "aria-label": "Search events by name", type: "search" }}
      sx={{ flex: 1, color: "inherit", fontSize: "0.9375rem" }}
    />
  </Box>
);

// Only rendered on signed-in pages (inside RequireAuth).
const AppTopBar = ({ search }: AppTopBarProps) => {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const signOutToHome = useSignOutToHome();
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  if (!user || !role) return null;
  const profile = roles[role];

  const go = (path: string) => {
    setMenuAnchor(null);
    navigate(path);
  };

  const handleSignOut = () => {
    setMenuAnchor(null);
    signOutToHome();
  };

  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: brand.black, color: brand.white }}>
      <Toolbar
        sx={{
          maxWidth: 1280,
          width: "100%",
          mx: "auto",
          gap: { xs: 1, md: 3 },
          px: { xs: 2, md: 4 },
          minHeight: { xs: 64 },
          flexWrap: { xs: "wrap", md: "nowrap" },
        }}
      >
        <Box sx={{ flexGrow: { xs: 1, md: 0 } }}>
          <Wordmark onClick={() => navigate(profile.home)} />
        </Box>

        {search && (
          <Box
            sx={{
              order: { xs: 3, md: 0 },
              flexBasis: { xs: "100%", md: "auto" },
              flexGrow: 1,
              maxWidth: { md: 440 },
              mx: { md: "auto" },
              pb: { xs: 1.5, md: 0 },
            }}
          >
            <SearchField value={search.value} onChange={search.onChange} />
          </Box>
        )}

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, ml: search ? 0 : "auto" }}>
          <NotificationBell recipientType={role} recipientId={user.userId} />
          <ButtonBase
            onClick={(e) => setMenuAnchor(e.currentTarget)}
            aria-label={`Account menu for ${user.name}`}
            aria-haspopup="menu"
            sx={{ display: "flex", alignItems: "center", gap: 1.25, pl: 1, pr: 0.5, py: 0.5, borderRadius: 1 }}
          >
            <Avatar sx={{ width: 34, height: 34, bgcolor: brand.red, fontSize: "0.875rem", fontWeight: 700 }}>
              {initials(user.name)}
            </Avatar>
            <Box sx={{ display: { xs: "none", lg: "block" }, textAlign: "left" }}>
              <Typography variant="body2" sx={{ fontWeight: 650, lineHeight: 1.2 }}>
                {user.name}
              </Typography>
              <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.7)", lineHeight: 1.2 }}>
                {profile.label}
              </Typography>
            </Box>
          </ButtonBase>
        </Box>
      </Toolbar>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { mt: 1, minWidth: 240 } } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="body2" fontWeight={700}>
            {user.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem onClick={() => go("/profile")}>
          <ListItemIcon>
            <PersonOutlineIcon fontSize="small" />
          </ListItemIcon>
          Your profile
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleSignOut}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Sign out
        </MenuItem>
      </Menu>
    </AppBar>
  );
};

export default AppTopBar;
