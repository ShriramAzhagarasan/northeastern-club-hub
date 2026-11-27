import { Box, type SxProps, type Theme } from "@mui/material";

const PageContainer = ({ children, sx }: { children: React.ReactNode; sx?: SxProps<Theme> }) => (
  <Box sx={[{ maxWidth: 1280, mx: "auto", px: { xs: 2, md: 4 }, width: "100%" }, ...(Array.isArray(sx) ? sx : [sx])]}>
    {children}
  </Box>
);

export default PageContainer;
