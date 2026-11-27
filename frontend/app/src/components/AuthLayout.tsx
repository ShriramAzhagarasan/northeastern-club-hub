import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { campus } from "../lib/campus";
import { brand } from "../theme";
import Wordmark from "./Wordmark";

// Split screen for sign-in and sign-up: campus photo on the left, the form on the right.
const AuthLayout = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  return (
    <Box component="main" sx={{ minHeight: "100vh", display: "grid", gridTemplateColumns: { xs: "1fr", md: "5fr 6fr" } }}>
      <Box
        sx={{
          position: "relative",
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          p: 5,
          bgcolor: brand.black,
          color: brand.white,
          overflow: "hidden",
        }}
      >
        <Box component="img" src={campus.hero} alt="" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        <Box aria-hidden sx={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.85))" }} />
        <Box sx={{ position: "relative" }}>
          <Wordmark onClick={() => navigate("/")} />
        </Box>
        <Typography variant="h1" component="p" sx={{ position: "relative", color: brand.white, fontSize: "clamp(3rem, 6vw, 5.5rem)" }}>
          Every club.
          <br />
          One calendar.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          px: { xs: 2, sm: 6, lg: 10 },
          py: { xs: 4, md: 6 },
          maxWidth: 680,
          width: "100%",
        }}
      >
        <Box sx={{ display: { xs: "block", md: "none" }, mb: 3, bgcolor: brand.black, mx: -2, mt: -4, px: 2, py: 2 }}>
          <Wordmark onClick={() => navigate("/")} />
        </Box>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/")} color="secondary" sx={{ alignSelf: "flex-start", ml: -1.5, mb: 3 }}>
          Back to home
        </Button>
        {children}
      </Box>
    </Box>
  );
};

export default AuthLayout;
