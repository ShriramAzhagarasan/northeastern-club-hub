import { useNavigate } from "react-router-dom";
import { Avatar, Box, Button, Typography } from "@mui/material";
import { useAuth, useSignOutToHome } from "../auth/context";
import AppTopBar, { initials } from "../components/AppTopBar";
import PageContainer from "../components/PageContainer";
import { roleImage } from "../components/RoleOptions";
import SiteFooter from "../components/SiteFooter";
import { longDate } from "../lib/dates";
import { roles } from "../lib/roles";
import { brand } from "../theme";

const statusLabel = { active: "Active", pending: "Waiting for approval", rejected: "Not approved" } as const;

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const signOutToHome = useSignOutToHome();
  if (!user || !role) return null; // RequireAuth handles signed-out visitors
  const profile = roles[role];

  const details: [string, string][] = [
    ["Name", user.name],
    ["Email", user.email],
    ["Account type", profile.label],
    ["Status", statusLabel[user.status] ?? user.status],
    ["Member since", longDate(user.createdAt)],
    ["Notifications", role === "User" ? "New events from every club" : "Platform and club updates"],
  ];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <AppTopBar />
      <Box sx={{ position: "relative", height: { xs: 160, md: 240 }, bgcolor: brand.black }}>
        <Box component="img" src={roleImage[role]} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.75 }} />
        <Box aria-hidden sx={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, bgcolor: brand.red }} />
      </Box>

      <PageContainer sx={{ pb: { xs: 8, md: 12 } }}>
        <Box component="main" sx={{ maxWidth: 760 }}>
          <Avatar
            sx={{
              width: 112,
              height: 112,
              mt: "-56px",
              bgcolor: brand.red,
              border: `4px solid ${brand.white}`,
              fontSize: "2.5rem",
              fontWeight: 800,
              fontStretch: "75%",
            }}
          >
            {initials(user.name)}
          </Avatar>
          <Typography variant="h2" component="h1" sx={{ mt: 2 }}>
            {user.name}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            {profile.label} account
          </Typography>

          <Box
            component="dl"
            sx={{
              mt: 4,
              mb: 0,
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "200px 1fr" },
              borderTop: `1px solid ${brand.line}`,
              "& dt, & dd": { m: 0, py: 1.75, borderBottom: { sm: `1px solid ${brand.line}` } },
              "& dt": { fontWeight: 650, pb: { xs: 0, sm: 1.75 } },
              "& dd": { color: "text.secondary", borderBottom: `1px solid ${brand.line}` },
            }}
          >
            {details.map(([k, v]) => (
              <Box key={k} sx={{ display: "contents" }}>
                <Typography component="dt">{k}</Typography>
                <Typography component="dd">{v}</Typography>
              </Box>
            ))}
          </Box>

          <Box sx={{ display: "flex", gap: 1.5, mt: 4, flexWrap: "wrap" }}>
            <Button variant="contained" onClick={() => navigate(profile.home)}>
              Back to events
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={signOutToHome}
            >
              Sign out
            </Button>
          </Box>
        </Box>
      </PageContainer>
      <SiteFooter />
    </Box>
  );
};

export default ProfilePage;
