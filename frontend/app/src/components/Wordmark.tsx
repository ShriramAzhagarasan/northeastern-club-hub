import { Box } from "@mui/material";
import { brand } from "../theme";

interface WordmarkProps {
  onClick?: () => void;
  tone?: "light" | "dark"; // light = white text for black backgrounds
}

// Logo: a red "CH" monogram tile in jersey-style condensed lettering, beside a two-line lockup.
// The tile is also the favicon (public/favicon-*.png).
const LogoTile = ({ size = 38 }: { size?: number }) => (
  <Box
    aria-hidden
    sx={{
      width: size,
      height: size,
      flexShrink: 0,
      bgcolor: brand.red,
      color: brand.white,
      display: "flex",
      alignItems: "flex-end",
      pl: `${size * 0.13}px`,
      pb: `${size * 0.08}px`,
      fontWeight: 900,
      fontStretch: "62%",
      fontSize: `${size * 0.74}px`,
      lineHeight: 0.8,
      letterSpacing: "-0.01em",
      userSelect: "none",
    }}
  >
    CH
  </Box>
);

const Wordmark = ({ onClick, tone = "light" }: WordmarkProps) => {
  const color = tone === "light" ? brand.white : brand.black;
  return (
    <Box
      component={onClick ? "button" : "div"}
      onClick={onClick}
      aria-label={onClick ? "Northeastern Club Hub home" : "Northeastern Club Hub"}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1.5,
        p: 0,
        border: 0,
        background: "none",
        color,
        cursor: onClick ? "pointer" : "default",
        font: "inherit",
        textAlign: "left",
        "&:focus-visible": { outline: `3px solid ${brand.red}`, outlineOffset: 4 },
      }}
    >
      <LogoTile />
      <Box component="span" aria-hidden sx={{ display: "flex", flexDirection: "column", lineHeight: 1, whiteSpace: "nowrap" }}>
        <Box component="span" sx={{ fontSize: "0.72rem", fontWeight: 500, letterSpacing: "0.01em", opacity: 0.75, mb: "3px" }}>
          Northeastern
        </Box>
        <Box component="span" sx={{ fontSize: "1.45rem", fontWeight: 850, fontStretch: "68%", letterSpacing: "-0.01em" }}>
          Club Hub
        </Box>
      </Box>
    </Box>
  );
};

export default Wordmark;
