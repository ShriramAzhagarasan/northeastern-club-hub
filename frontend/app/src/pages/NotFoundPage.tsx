import { useNavigate } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import Wordmark from "../components/Wordmark";
import { campus } from "../lib/campus";
import { brand } from "../theme";

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <Box
      component="main"
      sx={{ position: "relative", minHeight: "100vh", bgcolor: brand.black, color: brand.white, display: "flex", flexDirection: "column" }}
    >
      <Box component="img" src={campus.boston} alt="" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.3 }} />
      <Box sx={{ position: "relative", px: { xs: 2, md: 4 }, py: 2.5 }}>
        <Wordmark onClick={() => navigate("/")} />
      </Box>
      <Box sx={{ position: "relative", flexGrow: 1, display: "flex", flexDirection: "column", justifyContent: "center", px: { xs: 2, md: 8 }, maxWidth: 900 }}>
        <Typography variant="h1" sx={{ color: brand.white }}>
          Page not found
        </Typography>
        <Typography variant="subtitle1" sx={{ mt: 2, color: "rgba(255,255,255,0.85)", maxWidth: "48ch" }}>
          This page doesn't exist or has moved. Head back to the homepage to find events.
        </Typography>
        <Button variant="contained" size="large" onClick={() => navigate("/")} sx={{ mt: 4, alignSelf: "flex-start" }}>
          Go to the homepage
        </Button>
      </Box>
    </Box>
  );
};

export default NotFoundPage;
