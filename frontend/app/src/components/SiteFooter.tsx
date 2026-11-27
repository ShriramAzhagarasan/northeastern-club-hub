import { Box, Link, Typography } from "@mui/material";
import { photoCredits } from "../lib/campus";
import { brand } from "../theme";
import PageContainer from "./PageContainer";
import Wordmark from "./Wordmark";

const SiteFooter = () => (
  <Box component="footer" sx={{ bgcolor: brand.black, color: "rgba(255,255,255,0.75)", mt: "auto" }}>
    <PageContainer sx={{ py: { xs: 5, md: 7 }, display: "grid", gap: 4 }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 4,
          alignItems: "start",
        }}
      >
        <Box sx={{ display: "grid", gap: 2 }}>
          <Wordmark />
          <Typography variant="body2" sx={{ maxWidth: "48ch" }}>
            Every Northeastern club event in one place. Built as a student project for INFO 6150. This is not
            an official Northeastern University website.
          </Typography>
        </Box>
        <Box>
          <Typography variant="body2" sx={{ color: brand.white, fontWeight: 650, mb: 1 }}>
            Campus photos
          </Typography>
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 0.5 }}>
            {photoCredits.map((c) => (
              <Typography component="li" variant="caption" key={c.file} sx={{ display: "block" }}>
                <Link href={c.sourceUrl} target="_blank" rel="noreferrer" color="inherit" underline="hover">
                  {c.description}
                </Link>{" "}
                by {c.author},{" "}
                <Link href={c.licenseUrl} target="_blank" rel="noreferrer" color="inherit" underline="hover">
                  {c.license}
                </Link>
              </Typography>
            ))}
          </Box>
        </Box>
      </Box>
      <Typography variant="caption" sx={{ borderTop: "1px solid rgba(255,255,255,0.15)", pt: 2.5 }}>
        Photos from Wikimedia Commons, used under their Creative Commons licenses.
      </Typography>
    </PageContainer>
  </Box>
);

export default SiteFooter;
