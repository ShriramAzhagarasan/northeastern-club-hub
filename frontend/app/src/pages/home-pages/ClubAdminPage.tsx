import { useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Alert, Box, Button, Snackbar } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import AppTopBar from "../../components/AppTopBar";
import CreateEventDialog from "../../components/CreateEventDialog";
import EventResults from "../../components/EventResults";
import FilterBar from "../../components/FilterBar";
import PageContainer from "../../components/PageContainer";
import PageHeader from "../../components/PageHeader";
import SiteFooter from "../../components/SiteFooter";
import { useEventSearch } from "../../hooks/useEventSearch";
import { useAuth } from "../../auth/context";
import { campus } from "../../lib/campus";

const ClubAdminPage = () => {
  const location = useLocation();
  const search = useEventSearch(location.state?.category ?? "");
  const { user } = useAuth();
  const approved = user?.status === "active";
  const [params, setParams] = useSearchParams();
  const [creating, setCreating] = useState(() => approved && params.get("create") === "1");
  const [published, setPublished] = useState<string | null>(null);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <AppTopBar search={{ value: search.name, onChange: search.setName }} />
      <PageHeader
        title="Your club's events"
        subtitle="Publish an event and every student on Club Hub gets a notification."
        image={campus.bridge}
        actions={
          <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={() => setCreating(true)} disabled={!approved}>
            Create event
          </Button>
        }
      />

      <PageContainer sx={{ pb: { xs: 8, md: 12 } }}>
        <Box component="main">
          {!approved && (
            <Alert severity="info" variant="outlined" sx={{ mb: 4 }}>
              Your club admin account is waiting for approval from a platform admin. You can browse events
              now and publish your own once you're approved.
            </Alert>
          )}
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
        </Box>
      </PageContainer>
      <SiteFooter />

      <CreateEventDialog
        open={creating}
        onClose={() => {
          setCreating(false);
          if (params.has("create")) setParams({}, { replace: true });
        }}
        onPublished={(event) => {
          setPublished(event.name);
          search.state.reload();
        }}
      />
      <Snackbar
        open={Boolean(published)}
        autoHideDuration={5000}
        onClose={() => setPublished(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" variant="filled" onClose={() => setPublished(null)} sx={{ bgcolor: "#000" }}>
          "{published}" is published. Students have been notified.
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ClubAdminPage;
