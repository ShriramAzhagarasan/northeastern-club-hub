import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import AppTopBar from "../../components/AppTopBar";
import DateStub from "../../components/DateStub";
import { EmptyState } from "../../components/EventResults";
import FilterBar from "../../components/FilterBar";
import PageContainer from "../../components/PageContainer";
import PageHeader from "../../components/PageHeader";
import SiteFooter from "../../components/SiteFooter";
import { useEventSearch } from "../../hooks/useEventSearch";
import { campus, categories, categoryLabel } from "../../lib/campus";
import { isPast, whenLabel } from "../../lib/dates";
import { brand } from "../../theme";

const ROWS_PER_PAGE = 25;

const PlatformAdminPage = () => {
  const location = useLocation();
  const search = useEventSearch(location.state?.category ?? "");
  const { events, loading, error, reload } = search.state;

  // Back to the first page whenever the results change
  const [paging, setPaging] = useState({ events, page: 0 });
  const page = paging.events === events ? paging.page : 0;
  // Upcoming events first (soonest at the top), then ended ones (most recent first)
  const ordered = [...events.filter((e) => !isPast(e.date)), ...events.filter((e) => isPast(e.date)).reverse()];
  const pageRows = ordered.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE);

  const breakdown = categories
    .map((c) => ({ label: c.label.toLowerCase(), n: events.filter((e) => e.category?.toLowerCase() === c.value).length }))
    .filter((c) => c.n > 0)
    .map((c) => `${c.n} ${c.label}`)
    .join(", ");
  const upcoming = events.filter((e) => !isPast(e.date)).length;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <AppTopBar search={{ value: search.name, onChange: search.setName }} />
      <PageHeader
        title="Platform overview"
        subtitle="Every event on Club Hub, across all clubs, in one table."
        image={campus.library}
      />

      <PageContainer sx={{ pb: { xs: 8, md: 12 } }}>
        <Box component="main">
          <FilterBar
            value={search.filters}
            onChange={search.setFilters}
            onClear={search.clear}
            showClear={search.filtered}
            resultCount={events.length}
            loading={loading}
          />

          {!error && events.length > 0 && (
            <Typography variant="body1" color="text.secondary" sx={{ mt: 3 }}>
              {upcoming} of {events.length} {events.length === 1 ? "event is" : "events are"} upcoming
              {breakdown && ` (${breakdown})`}.
            </Typography>
          )}

          <Box sx={{ mt: 3 }}>
            {error ? (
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
            ) : !loading && events.length === 0 ? (
              search.filtered ? (
                <EmptyState
                  title="No events match these filters"
                  body="Try a different category, widen the date range, or clear the search."
                  action={
                    <Button variant="outlined" color="secondary" onClick={search.clear}>
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState title="No events yet" body="Events appear here as soon as a club admin publishes them." />
              )
            ) : (
              <Box sx={{ overflowX: "auto", border: `1px solid ${brand.line}` }}>
                <Table aria-label="All events" sx={{ minWidth: 760 }}>
                  <TableHead>
                    <TableRow sx={{ "& th": { fontWeight: 700, bgcolor: brand.concrete, color: brand.black } }}>
                      <TableCell>Date</TableCell>
                      <TableCell>Event</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading && events.length === 0
                      ? [0, 1, 2].map((i) => (
                          <TableRow key={i}>
                            {[0, 1, 2, 3, 4].map((j) => (
                              <TableCell key={j}>
                                <Skeleton />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      : pageRows.map((e) => {
                          const past = isPast(e.date);
                          return (
                            <TableRow key={e._id} hover sx={{ opacity: past ? 0.6 : 1 }}>
                              <TableCell sx={{ width: 190 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                  <DateStub date={e.date} size="sm" />
                                  <Typography variant="body2" color="text.secondary">
                                    {whenLabel(e.date).split(", ")[1]}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" fontWeight={700}>
                                  {e.name}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{ maxWidth: 360, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                                >
                                  {e.description}
                                </Typography>
                              </TableCell>
                              <TableCell>{categoryLabel(e.category) ?? "Uncategorised"}</TableCell>
                              <TableCell>{e.location}</TableCell>
                              <TableCell>
                                <Box
                                  component="span"
                                  sx={{
                                    fontSize: "0.8125rem",
                                    fontWeight: 650,
                                    px: 1,
                                    py: 0.25,
                                    bgcolor: past ? brand.concrete : brand.black,
                                    color: past ? brand.slate : brand.white,
                                  }}
                                >
                                  {past ? "Ended" : "Upcoming"}
                                </Box>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                  </TableBody>
                </Table>
                {events.length > ROWS_PER_PAGE && (
                  <TablePagination
                    component="div"
                    count={events.length}
                    page={page}
                    onPageChange={(_, p) => setPaging({ events, page: p })}
                    rowsPerPage={ROWS_PER_PAGE}
                    rowsPerPageOptions={[ROWS_PER_PAGE]}
                    sx={{ borderTop: `1px solid ${brand.line}` }}
                  />
                )}
              </Box>
            )}
          </Box>
        </Box>
      </PageContainer>
      <SiteFooter />
    </Box>
  );
};

export default PlatformAdminPage;
