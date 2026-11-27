import { Box, Typography } from "@mui/material";
import type { ClubEvent } from "../api";
import { imageForEvent } from "../lib/campus";
import { brand } from "../theme";
import DateStub from "./DateStub";
import { CategoryTag, EventMeta } from "./EventCard";

// The next upcoming event, given a full-width spot above the grid.
const FeaturedEvent = ({ event, image }: { event: ClubEvent; image?: string }) => (
  <Box
    component="article"
    sx={{
      display: "grid",
      gridTemplateColumns: { xs: "1fr", md: "7fr 5fr" },
      bgcolor: brand.black,
      color: brand.white,
    }}
  >
    <Box sx={{ position: "relative", minHeight: { xs: 220, md: 360 } }}>
      <Box
        component="img"
        src={image ?? imageForEvent(event)}
        alt=""
        sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
      <Box sx={{ position: "absolute", top: 16, left: 16 }}>
        <CategoryTag category={event.category} />
      </Box>
    </Box>
    <Box sx={{ p: { xs: 3, md: 4 }, display: "flex", flexDirection: "column", gap: 2.5, justifyContent: "center" }}>
      <Box sx={{ display: "flex", gap: 2.5, alignItems: "flex-start" }}>
        <DateStub date={event.date} size="lg" />
        <Typography variant="h3" component="h3" sx={{ color: brand.white, fontSize: { xs: "1.75rem", md: "2.25rem" } }}>
          {event.name}
        </Typography>
      </Box>
      <EventMeta event={event} tone="light" />
      <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.88)", maxWidth: "60ch" }}>
        {event.description}
      </Typography>
    </Box>
  </Box>
);

export default FeaturedEvent;
