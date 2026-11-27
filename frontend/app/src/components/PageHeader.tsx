import { Box, Typography } from "@mui/material";
import { brand } from "../theme";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  image: string;
  actions?: React.ReactNode;
  imagePosition?: string;
}

// Photo band at the top of each signed-in page.
const PageHeader = ({ title, subtitle, image, actions, imagePosition = "center" }: PageHeaderProps) => (
  <Box
    component="header"
    sx={{
      position: "relative",
      color: brand.white,
      bgcolor: brand.black,
      overflow: "hidden",
    }}
  >
    <Box
      component="img"
      src={image}
      alt=""
      sx={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: imagePosition,
      }}
    />
    <Box
      aria-hidden
      sx={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.72) 45%, rgba(0,0,0,0.35) 100%)",
      }}
    />
    <Box
      sx={{
        position: "relative",
        maxWidth: 1280,
        mx: "auto",
        px: { xs: 2, md: 4 },
        pt: { xs: 5, md: 8 },
        pb: { xs: 4, md: 6 },
        display: "flex",
        flexWrap: "wrap",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 3,
      }}
    >
      <Box sx={{ maxWidth: 720 }}>
        <Typography variant="h2" component="h1" sx={{ color: brand.white }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="subtitle1" sx={{ mt: 1.5, color: "rgba(255,255,255,0.85)", maxWidth: "56ch" }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>{actions}</Box>}
    </Box>
    <Box aria-hidden sx={{ position: "relative", height: 6, bgcolor: brand.red }} />
  </Box>
);

export default PageHeader;
