import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import type { ClubEvent } from "../api";
import { categoryLabel, imageForEvent } from "../lib/campus";
import { whenLabel } from "../lib/dates";
import { brand } from "../theme";
import DateStub from "./DateStub";

export const EventMeta = ({ event, tone = "dark" }: { event: ClubEvent; tone?: "dark" | "light" }) => {
  const color = tone === "dark" ? "text.secondary" : "rgba(255,255,255,0.78)";
  return (
    <Box sx={{ display: "grid", gap: 0.5, color }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <ScheduleOutlinedIcon sx={{ fontSize: 18 }} aria-hidden />
        <Typography variant="body2" component="span">
          <time dateTime={event.date}>{whenLabel(event.date)}</time>
        </Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <PlaceOutlinedIcon sx={{ fontSize: 18 }} aria-hidden />
        <Typography variant="body2" component="span">
          {event.location}
        </Typography>
      </Box>
    </Box>
  );
};

export const CategoryTag = ({ category }: { category?: string }) => {
  const label = categoryLabel(category);
  if (!label) return null;
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        bgcolor: brand.white,
        color: brand.black,
        fontSize: "0.75rem",
        fontWeight: 700,
        px: 1,
        py: 0.25,
      }}
    >
      {label}
    </Box>
  );
};

const LONG_DESCRIPTION = 140;

const EventCard = ({ event, image }: { event: ClubEvent; image?: string }) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = event.description.length > LONG_DESCRIPTION;

  return (
    <Box
      component="article"
      sx={{ display: "flex", flexDirection: "column", border: `1px solid ${brand.line}`, bgcolor: brand.white }}
    >
      <Box sx={{ position: "relative", aspectRatio: "16 / 9", bgcolor: brand.concrete }}>
        <Box
          component="img"
          src={image ?? imageForEvent(event)}
          alt=""
          loading="lazy"
          sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />
        <Box sx={{ position: "absolute", top: 12, left: 12 }}>
          <CategoryTag category={event.category} />
        </Box>
        <Box sx={{ position: "absolute", left: 16, bottom: -22 }}>
          <DateStub date={event.date} size="md" />
        </Box>
      </Box>

      <Box sx={{ p: 2, pt: 4, display: "flex", flexDirection: "column", gap: 1.25, flexGrow: 1 }}>
        <Typography variant="h4" component="h3">
          {event.name}
        </Typography>
        <EventMeta event={event} />
        <Typography
          variant="body2"
          sx={{
            color: "text.primary",
            ...(expanded
              ? {}
              : { display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }),
          }}
        >
          {event.description}
        </Typography>
        {isLong && (
          <Button
            size="small"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            sx={{ alignSelf: "flex-start", ml: -1.5, mt: "auto" }}
          >
            {expanded ? "Show less" : "Read more"}
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default EventCard;
