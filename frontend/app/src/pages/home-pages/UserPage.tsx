import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Box, Typography } from "@mui/material";
import { getRegisteredEvents, type ClubEvent } from "../../api";
import AppTopBar from "../../components/AppTopBar";
import EventCard from "../../components/EventCard";
import EventResults, { EmptyState, EventGrid } from "../../components/EventResults";
import FilterBar from "../../components/FilterBar";
import PageContainer from "../../components/PageContainer";
import PageHeader from "../../components/PageHeader";
import SiteFooter from "../../components/SiteFooter";
import { useEventSearch } from "../../hooks/useEventSearch";
import { campus } from "../../lib/campus";
import { greetingForNow } from "../../lib/dates";
import { useAuth } from "../../auth/context";
import { firstName } from "../../lib/roles";
import { brand } from "../../theme";

const UserPage = () => {
  const location = useLocation();
  const initialCategory: string = location.state?.category ?? "";
  const search = useEventSearch(initialCategory);
  const { user } = useAuth();
  const userId = user?.userId;
  const [registered, setRegistered] = useState<ClubEvent[]>([]);

  // The registered-events API isn't built yet; until it is, this section shows its empty state.
  useEffect(() => {
    if (!userId) return;
    getRegisteredEvents(userId)
      .then(setRegistered)
      .catch(() => setRegistered([]));
  }, [userId]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <AppTopBar search={{ value: search.name, onChange: search.setName }} />
      <PageHeader
        title={`${greetingForNow()}, ${firstName(user?.name ?? "")}`}
        subtitle="Here's what's on across Northeastern's clubs. New events show up in your notifications."
        image={campus.krentzman}
        imagePosition="center 30%"
      />

      <PageContainer sx={{ pb: { xs: 8, md: 12 } }}>
        <Box component="main">
          <FilterBar
            value={search.filters}
            onChange={search.setFilters}
            onClear={search.clear}
            showClear={search.filtered}
            resultCount={search.state.events.length}
            loading={search.state.loading}
          />
          <Box sx={{ mt: { xs: 4, md: 5 } }}>
            <EventResults state={search.state} filtered={search.filtered} onClearFilters={search.clear} />
          </Box>

          <Box
            component="section"
            aria-labelledby="registered-heading"
            sx={{ mt: { xs: 8, md: 11 }, pt: { xs: 4, md: 5 }, borderTop: `1px solid ${brand.line}` }}
          >
            <Typography id="registered-heading" variant="h3" component="h2" sx={{ mb: 2.5 }}>
              Your registered events
            </Typography>
            {registered.length > 0 ? (
              <EventGrid>
                {registered.map((e) => (
                  <EventCard key={e._id} event={e} />
                ))}
              </EventGrid>
            ) : (
              <EmptyState
                title="You haven't registered for any events yet"
                body="Events you register for will show up here, so you can find them quickly on the day."
              />
            )}
          </Box>
        </Box>
      </PageContainer>
      <SiteFooter />
    </Box>
  );
};

export default UserPage;
