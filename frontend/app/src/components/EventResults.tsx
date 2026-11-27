import { useState } from "react";
import { Alert, Box, Button, Skeleton, Typography } from "@mui/material";
import type { EventsState } from "../hooks/useEvents";
import { assignEventImages } from "../lib/campus";
import { isPast } from "../lib/dates";
import { brand } from "../theme";
import EventCard from "./EventCard";
import FeaturedEvent from "./FeaturedEvent";

interface EventResultsProps {
  state: EventsState;
  filtered: boolean;
  onClearFilters: () => void;
  featureNext?: boolean;
  initialCount?: number;
}

export const EventGrid = ({ children }: { children: React.ReactNode }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 290px), 1fr))",
      gap: { xs: 3, md: 4 },
      rowGap: { xs: 4, md: 5 },
    }}
  >
    {children}
  </Box>
);

export const CardSkeletons = ({ count = 3 }: { count?: number }) => (
  <EventGrid>
    {Array.from({ length: count }, (_, i) => (
      <Box key={i} sx={{ border: `1px solid ${brand.line}` }}>
        <Skeleton variant="rectangular" sx={{ aspectRatio: "16 / 9", height: "auto" }} />
        <Box sx={{ p: 2, pt: 4 }}>
          <Skeleton width="70%" height={32} />
          <Skeleton width="50%" />
          <Skeleton width="60%" />
        </Box>
      </Box>
    ))}
  </EventGrid>
);

export const EmptyState = ({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) => (
  <Box sx={{ bgcolor: brand.concrete, p: { xs: 3, md: 5 }, display: "grid", gap: 1, justifyItems: "start" }}>
    <Typography variant="h4" component="p">
      {title}
    </Typography>
    <Typography variant="body1" color="text.secondary" sx={{ maxWidth: "60ch" }}>
      {body}
    </Typography>
    {action && <Box sx={{ mt: 1 }}>{action}</Box>}
  </Box>
);

const PAGE_SIZE = 12;

const EventResults = ({ state, filtered, onClearFilters, featureNext = true, initialCount = 6 }: EventResultsProps) => {
  const { events, loading, error, reload } = state;
  // How many upcoming cards are shown; resets whenever the results change.
  const [shown, setShown] = useState({ events, count: initialCount });
  const count = shown.events === events ? shown.count : initialCount;
  const [showPast, setShowPast] = useState(false);

  if (error) {
    return (
      <Alert
        severity="error"
        variant="outlined"
        action={
          <Button color="inherit" size="small" onClick={reload}>
            Try again
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }

  if (loading && events.length === 0) return <CardSkeletons />;

  if (events.length === 0) {
    return filtered ? (
      <EmptyState
        title="No events match these filters"
        body="Try a different category, widen the date range, or clear the search."
        action={
          <Button variant="outlined" color="secondary" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    ) : (
      <EmptyState
        title="No events yet"
        body="When clubs publish events, they'll appear here and you'll get a notification."
      />
    );
  }

  const upcoming = events.filter((e) => !isPast(e.date));
  const past = events.filter((e) => isPast(e.date)).reverse(); // most recent first
  const featured = featureNext && !filtered ? upcoming[0] : undefined;
  const rest = featured ? upcoming.slice(1) : upcoming;
  const visible = rest.slice(0, count);
  const remaining = rest.length - visible.length;
  const images = assignEventImages(events);
  const pastOpen = showPast || upcoming.length === 0;

  return (
    <Box sx={{ display: "grid", gap: { xs: 4, md: 6 }, opacity: loading ? 0.6 : 1, transition: "opacity 150ms" }}>
      {featured && (
        <Box component="section" aria-labelledby="next-up-heading" sx={{ display: "grid", gap: 2 }}>
          <Typography id="next-up-heading" variant="h3" component="h2">
            Next up
          </Typography>
          <FeaturedEvent event={featured} image={images.get(featured._id)} />
        </Box>
      )}

      {rest.length > 0 && (
        <Box component="section" aria-labelledby="all-events-heading" sx={{ display: "grid", gap: 2.5 }}>
          <Typography id="all-events-heading" variant="h3" component="h2">
            {featured ? "More upcoming events" : filtered ? "Matching events" : "Upcoming events"}
          </Typography>
          <EventGrid>
            {visible.map((event) => (
              <EventCard key={event._id} event={event} image={images.get(event._id)} />
            ))}
          </EventGrid>
          {remaining > 0 && (
            <Box sx={{ display: "grid", justifyItems: "center", gap: 1, mt: 2 }}>
              <Button variant="outlined" color="secondary" onClick={() => setShown({ events, count: count + PAGE_SIZE })}>
                Show {Math.min(PAGE_SIZE, remaining)} more
              </Button>
              <Typography variant="body2" color="text.secondary">
                Showing {visible.length} of {rest.length} upcoming events
              </Typography>
            </Box>
          )}
        </Box>
      )}

      {past.length > 0 && (
        <Box component="section" aria-labelledby="past-events-heading" sx={{ display: "grid", gap: 2.5 }}>
          <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
            <Typography id="past-events-heading" variant="h3" component="h2">
              Past events
            </Typography>
            {upcoming.length > 0 && (
              <Button color="secondary" onClick={() => setShowPast((v) => !v)} aria-expanded={pastOpen}>
                {pastOpen ? "Hide past events" : `Show ${past.length} past ${past.length === 1 ? "event" : "events"}`}
              </Button>
            )}
          </Box>
          {pastOpen && (
            <Box sx={{ "& article": { opacity: 0.72 } }}>
              <EventGrid>
                {past.map((event) => (
                  <EventCard key={event._id} event={event} image={images.get(event._id)} />
                ))}
              </EventGrid>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default EventResults;
