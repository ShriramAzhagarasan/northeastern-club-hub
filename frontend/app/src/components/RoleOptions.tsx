import { useNavigate } from "react-router-dom";
import { Box, ButtonBase, Typography } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import { campus } from "../lib/campus";
import { roleList, type Role } from "../lib/roles";
import { brand } from "../theme";

export const roleImage: Record<Role, string> = {
  User: campus.krentzman,
  ClubAdmin: campus.bridge,
  PlatformAdmin: campus.isec,
};

// Photo tiles on the landing page. Each opens sign-in with that role's demo account filled in.
export const RoleTiles = () => {
  const navigate = useNavigate();
  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: { xs: 3, md: 4 } }}>
      {roleList.map((r) => (
        <Box key={r.role} sx={{ display: "flex", flexDirection: "column" }}>
          <Box component="img" src={roleImage[r.role]} alt="" loading="lazy" sx={{ aspectRatio: "4 / 3", objectFit: "cover", width: "100%" }} />
          <Box sx={{ pt: 2.5, display: "flex", flexDirection: "column", gap: 1.5, flexGrow: 1 }}>
            <Typography variant="h3" component="h3">
              {r.label}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {r.summary}
            </Typography>
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 0.75 }}>
              {r.abilities.map((a) => (
                <Box component="li" key={a} sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                  <CheckIcon sx={{ fontSize: 18, color: brand.red, mt: 0.3 }} aria-hidden />
                  <Typography variant="body2">{a}</Typography>
                </Box>
              ))}
            </Box>
            <ButtonBase
              onClick={() => navigate("/sign-in", { state: { role: r.role } })}
              sx={{
                mt: "auto",
                alignSelf: "flex-start",
                bgcolor: r.role === "User" ? brand.red : brand.black,
                color: brand.white,
                px: 2.5,
                minHeight: 44,
                fontWeight: 650,
                fontSize: "0.9375rem",
                borderRadius: "2px",
                "&:hover": { bgcolor: r.role === "User" ? brand.redDark : "#262626" },
              }}
            >
              Sign in as {r.label === "Student" ? "a student" : `a ${r.label.toLowerCase()}`}
            </ButtonBase>
          </Box>
        </Box>
      ))}
    </Box>
  );
};
