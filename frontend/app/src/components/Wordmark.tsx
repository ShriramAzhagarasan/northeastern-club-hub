import { Box, Typography } from "@mui/material";
import { brand } from "../theme";

interface WordmarkProps {
  onClick?: () => void;
  tone?: "light" | "dark"; // light = white text for black backgrounds
}

// Hub mark: a red tile with connected nodes, plus a two-weight wordmark.
const Wordmark = ({ onClick, tone = "light" }: WordmarkProps) => {
  const color = tone === "light" ? brand.white : brand.black;
  return (
    <Box
      component={onClick ? "button" : "div"}
      onClick={onClick}
      aria-label={onClick ? "Northeastern Club Hub home" : undefined}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1.25,
        p: 0,
        border: 0,
        background: "none",
        color,
        cursor: onClick ? "pointer" : "default",
        font: "inherit",
        "&:focus-visible": { outline: `3px solid ${brand.red}`, outlineOffset: 4 },
      }}
    >
      <Box component="svg" viewBox="0 0 64 64" aria-hidden sx={{ width: 34, height: 34, flexShrink: 0 }}>
        <rect width="64" height="64" fill={brand.red} />
        <path d="M14 16 L32 32 L50 16 M32 32 L32 52" stroke="#fff" strokeWidth="3.5" fill="none" />
        <circle cx="32" cy="32" r="7" fill="#fff" />
        <circle cx="14" cy="16" r="5" fill="#fff" />
        <circle cx="50" cy="16" r="5" fill="#fff" />
        <circle cx="32" cy="52" r="5" fill="#fff" />
      </Box>
      <Typography
        component="span"
        sx={{ fontSize: "1.125rem", lineHeight: 1, fontStretch: "80%", whiteSpace: "nowrap", color }}
      >
        <Box component="span" sx={{ fontWeight: 400 }}>
          Northeastern{" "}
        </Box>
        <Box component="span" sx={{ fontWeight: 800 }}>
          Club Hub
        </Box>
      </Typography>
    </Box>
  );
};

export default Wordmark;
