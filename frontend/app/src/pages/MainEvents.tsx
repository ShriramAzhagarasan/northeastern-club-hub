import { useNavigate } from "react-router-dom";
import { Box, Button, ButtonBase, Skeleton, Typography } from "@mui/material";
import DateStub from "../components/DateStub";
import PageContainer from "../components/PageContainer";
import { useAuth } from "../auth/context";
import { RoleTiles } from "../components/RoleOptions";
import SiteFooter from "../components/SiteFooter";
import Wordmark from "../components/Wordmark";
import { useEvents, type EventsState } from "../hooks/useEvents";
import { campus, categories } from "../lib/campus";
import { isPast, whenLabel } from "../lib/dates";
import { roles } from "../lib/roles";
import { brand } from "../theme";

const rise = (delayMs: number) => ({
  animation: "rise-in 700ms cubic-bezier(0.2, 0.7, 0.2, 1) both",
  animationDelay: `${delayMs}ms`,
});

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

// Live list of the next few events, shown on top of the hero photo.
const ComingUpBoard = ({ state }: { state: EventsState }) => {
  const navigate = useNavigate();
  const { events, loading, error } = state;
  const upcoming = events.filter((e) => !isPast(e.date)).slice(0, 4);

  return (
    <Box
      component="section"
      aria-labelledby="coming-up-heading"
      sx={{
        bgcolor: "rgba(0,0,0,0.72)",
        backdropFilter: "blur(8px)",
        borderTop: `4px solid ${brand.red}`,
        p: { xs: 2.5, md: 3 },
        ...rise(260),
      }}
    >
      <Typography id="coming-up-heading" variant="h4" component="h2" sx={{ color: brand.white, mb: 2 }}>
        Coming up
      </Typography>

      {loading ? (
        <Box sx={{ display: "grid", gap: 2 }}>
          {[0, 1, 2].map((i) => (
            <Box key={i} sx={{ display: "flex", gap: 2 }}>
              <Skeleton variant="rectangular" width={48} height={52} sx={{ bgcolor: "rgba(255,255,255,0.12)" }} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="70%" sx={{ bgcolor: "rgba(255,255,255,0.12)" }} />
                <Skeleton width="50%" sx={{ bgcolor: "rgba(255,255,255,0.12)" }} />
              </Box>
            </Box>
          ))}
        </Box>
      ) : error ? (
        <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)" }}>
          Upcoming events will show here once the Club Hub server is running.
        </Typography>
      ) : upcoming.length === 0 ? (
        <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)" }}>
          Nothing scheduled yet. Club admins can publish the first event.
        </Typography>
      ) : (
        <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 2 }}>
          {upcoming.map((e, i) => (
            <Box component="li" key={e._id} sx={{ display: "flex", gap: 2, alignItems: "flex-start", ...rise(380 + i * 90) }}>
              <DateStub date={e.date} size="sm" />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h6" component="h3" sx={{ color: brand.white }}>
                  {e.name}
                </Typography>
                <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.72)" }}>
                  {whenLabel(e.date)}, {e.location}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      <Button
        onClick={() => navigate("/user")}
        sx={{ mt: 2.5, ml: -1.5, color: brand.white, textDecoration: "underline", textUnderlineOffset: 4 }}
      >
        See every event
      </Button>
    </Box>
  );
};

const CategoryTiles = ({ events }: { events: EventsState["events"] }) => {
  const navigate = useNavigate();
  const countFor = (value: string) =>
    events.filter((e) => e.category?.toLowerCase() === value && !isPast(e.date)).length;

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: { xs: 2, md: 3 } }}>
      {categories.map((c) => {
        const n = countFor(c.value);
        return (
          <ButtonBase
            key={c.value}
            onClick={() => navigate("/user", { state: { category: c.value } })}
            aria-label={`Browse ${c.label.toLowerCase()} events`}
            sx={{
              position: "relative",
              display: "block",
              aspectRatio: { xs: "16 / 10", md: "4 / 5" },
              overflow: "hidden",
              textAlign: "left",
              color: brand.white,
              "& img": { transition: "transform 600ms ease" },
              "&:hover img, &.Mui-focusVisible img": { transform: "scale(1.04)" },
            }}
          >
            <Box
              component="img"
              src={c.image}
              alt=""
              loading="lazy"
              sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
            />
            <Box
              aria-hidden
              sx={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.85) 100%)",
              }}
            />
            <Box sx={{ position: "absolute", left: 0, right: 0, bottom: 0, p: { xs: 2.5, md: 3 } }}>
              <Typography variant="h2" component="h3" sx={{ color: brand.white }}>
                {c.label}
              </Typography>
              <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.85)", mt: 0.75 }}>
                {c.blurb}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1.5, fontWeight: 650 }}>
                {n === 0 ? "Browse events" : `${n} upcoming ${n === 1 ? "event" : "events"}`}
              </Typography>
            </Box>
          </ButtonBase>
        );
      })}
    </Box>
  );
};

const MainEvents = () => {
  // Pages behind these buttons require sign-in; RequireAuth sends signed-out visitors to /sign-in
  // and brings them back here afterwards.
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const eventsState = useEvents({}, 0); // one request feeds the board and the category counts

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {/* Hero */}
      <Box
        component="header"
        sx={{
          position: "relative",
          bgcolor: brand.black,
          color: brand.white,
          minHeight: { md: "min(94vh, 900px)" },
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <Box
          component="img"
          src={campus.hero}
          alt=""
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 40%",
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            background: {
              xs: "rgba(0,0,0,0.72)",
              md: "linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.78) 40%, rgba(0,0,0,0.3) 100%)",
            },
          }}
        />

        <PageContainer
          sx={{ position: "relative", display: "flex", alignItems: "center", gap: 1, py: 2.5, zIndex: 1 }}
        >
          <Box sx={{ flexGrow: 1 }}>
            <Wordmark />
          </Box>
          <Button
            onClick={() => scrollTo("categories")}
            sx={{ color: brand.white, display: { xs: "none", sm: "inline-flex" } }}
          >
            Browse events
          </Button>
          <Button onClick={() => scrollTo("roles")} sx={{ color: brand.white, display: { xs: "none", sm: "inline-flex" } }}>
            For clubs
          </Button>
          {user && role ? (
            <Button variant="contained" onClick={() => navigate(roles[role].home)} sx={{ ml: 1 }}>
              Your events
            </Button>
          ) : (
            <Button variant="contained" onClick={() => navigate("/sign-in")} sx={{ ml: 1 }}>
              Sign in
            </Button>
          )}
        </PageContainer>

        <PageContainer
          sx={{
            position: "relative",
            flexGrow: 1,
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "7fr 4fr" },
            alignItems: "end",
            gap: { xs: 5, md: 8 },
            pt: { xs: 6, md: 10 },
            pb: { xs: 5, md: 9 },
          }}
        >
          <Box>
            <Typography variant="h1" sx={{ color: brand.white }}>
              <Box component="span" sx={{ display: "block", ...rise(0) }}>
                Every club.
              </Box>
              <Box component="span" sx={{ display: "block", ...rise(120) }}>
                One calendar.
              </Box>
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{ mt: 3, maxWidth: "46ch", color: "rgba(255,255,255,0.88)", fontSize: { md: "1.25rem" }, ...rise(200) }}
            >
              Events and announcements from Northeastern's student clubs, gathered in one place. Get a
              notification the moment something new is posted.
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, mt: 4, ...rise(260) }}>
              <Button variant="contained" size="large" onClick={() => navigate("/user")} sx={{ minHeight: 52, px: 3.5 }}>
                Find events
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate("/club-admin?create=1")}
                sx={{
                  minHeight: 52,
                  px: 3.5,
                  color: brand.white,
                  borderColor: "rgba(255,255,255,0.7)",
                  "&:hover": { borderColor: brand.white, bgcolor: "rgba(255,255,255,0.08)" },
                }}
              >
                Post your club's events
              </Button>
            </Box>
          </Box>
          <ComingUpBoard state={eventsState} />
        </PageContainer>
        <Box aria-hidden sx={{ position: "relative", height: 8, bgcolor: brand.red }} />
      </Box>

      {/* Categories */}
      <Box component="section" id="categories" aria-labelledby="categories-heading" sx={{ py: { xs: 7, md: 11 } }}>
        <PageContainer>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: { xs: 2, md: 6 },
              alignItems: "end",
              mb: { xs: 4, md: 5 },
            }}
          >
            <Typography id="categories-heading" variant="h2">
              Find your kind of event
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" sx={{ maxWidth: "46ch" }}>
              From research talks in Snell to hockey nights at Matthews Arena. Pick a category to see what's
              coming up.
            </Typography>
          </Box>
          <CategoryTiles events={eventsState.events} />
        </PageContainer>
      </Box>

      {/* Roles */}
      <Box
        component="section"
        id="roles"
        aria-labelledby="roles-heading"
        sx={{ bgcolor: brand.concrete, py: { xs: 7, md: 11 } }}
      >
        <PageContainer>
          <Typography id="roles-heading" variant="h2" sx={{ mb: 1.5 }}>
            One hub, three ways in
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" sx={{ maxWidth: "52ch", mb: { xs: 4, md: 5 } }}>
            Students find events, club admins publish them, and platform admins keep the whole calendar in
            order.
          </Typography>
          <RoleTiles />
        </PageContainer>
      </Box>

      {/* Problem statement band */}
      <Box component="section" aria-labelledby="why-heading" sx={{ position: "relative", bgcolor: brand.black, color: brand.white }}>
        <Box
          component="img"
          src={campus.boston}
          alt=""
          loading="lazy"
          sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.75) 50%, rgba(0,0,0,0.35) 100%)",
          }}
        />
        <PageContainer sx={{ position: "relative", py: { xs: 8, md: 14 } }}>
          <Box sx={{ maxWidth: 620 }}>
            <Typography id="why-heading" variant="h2" sx={{ color: brand.white }}>
              Stop chasing flyers
            </Typography>
            <Typography variant="subtitle1" sx={{ mt: 2.5, color: "rgba(255,255,255,0.88)" }}>
              Club news is spread across Instagram pages, group chats and mailing lists, so good events get
              missed. Club Hub puts every club's events in one feed and tells you when something new is
              posted.
            </Typography>
            <Button variant="contained" size="large" onClick={() => navigate("/user")} sx={{ mt: 4, minHeight: 52, px: 3.5 }}>
              Find events
            </Button>
          </Box>
        </PageContainer>
      </Box>

      <SiteFooter />
    </Box>
  );
};

export default MainEvents;
