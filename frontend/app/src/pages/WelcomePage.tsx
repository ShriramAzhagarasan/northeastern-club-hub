import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import { roleImage } from "../components/RoleOptions";
import Wordmark from "../components/Wordmark";
import { useAuth, type ReturnTo } from "../auth/context";
import { roles, type Role } from "../lib/roles";
import { brand } from "../theme";

const TYPE_MS = 70; // per character
const LINE_PAUSE = 6; // extra ticks between the two lines
const HOLD_MS = 1100; // pause on the finished text before moving on

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const WelcomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, role: signedInRole } = useAuth();
  const role: Role = signedInRole ?? "User"; // RequireAuth guarantees a signed-in user
  const profile = roles[role];
  const main = profile.greeting(user?.name ?? "");
  const sub = "Welcome to Northeastern Club Hub";

  // A single counter drives both lines, so the effect is safe under React StrictMode's double-mount.
  const total = main.length + LINE_PAUSE + sub.length;
  const [tick, setTick] = useState(() => (prefersReducedMotion() ? total : 0));

  // After the greeting, continue to whatever the person was trying to open before signing in.
  const from: ReturnTo | undefined = location.state?.from;
  const resume = from && from.pathname !== "/welcome" ? from : undefined;
  const proceed = useCallback(
    () =>
      resume
        ? navigate(`${resume.pathname}${resume.search ?? ""}`, { replace: true, state: resume.state })
        : navigate(profile.home, { replace: true }),
    [navigate, resume, profile.home]
  );

  useEffect(() => {
    if (tick >= total) {
      const t = setTimeout(proceed, HOLD_MS);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setTick((n) => n + 1), TYPE_MS);
    return () => clearTimeout(t);
  }, [tick, total, proceed]);

  const typedMain = main.slice(0, Math.min(tick, main.length));
  const subTicks = Math.max(0, tick - main.length - LINE_PAUSE);
  const typedSub = sub.slice(0, subTicks);
  const onSub = tick > main.length;

  const caret = (
    <Box
      component="span"
      aria-hidden
      sx={{
        display: "inline-block",
        width: "0.08em",
        height: "0.9em",
        ml: "0.06em",
        bgcolor: brand.red,
        verticalAlign: "-0.08em",
        animation: "caret-blink 1s steps(1) infinite",
      }}
    />
  );

  return (
    <Box
      component="main"
      sx={{
        position: "relative",
        minHeight: "100vh",
        bgcolor: brand.black,
        color: brand.white,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        component="img"
        src={roleImage[role]}
        alt=""
        sx={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.28,
          animation: "slow-zoom 9s ease-out both",
        }}
      />
      <Box
        aria-hidden
        sx={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0.2), rgba(0,0,0,0.85))" }}
      />

      <Box sx={{ position: "relative", px: { xs: 2, md: 4 }, py: 2.5 }}>
        <Wordmark />
      </Box>

      <Box
        sx={{
          position: "relative",
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          px: 2,
          pb: 10,
        }}
      >
        {/* Screen readers get the full sentence once; the typed text is decorative. */}
        <Typography component="h1" sx={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          {main} {sub}
        </Typography>
        <Typography
          aria-hidden
          variant="h1"
          component="p"
          sx={{ color: brand.white, fontSize: "clamp(2.75rem, 7.5vw, 6.5rem)", minHeight: "1em" }}
        >
          {typedMain}
          {!onSub && caret}
        </Typography>
        <Typography
          aria-hidden
          component="p"
          sx={{
            mt: 2.5,
            minHeight: "1.4em",
            fontSize: "clamp(1.125rem, 2.4vw, 1.75rem)",
            fontWeight: 400,
            color: "rgba(255,255,255,0.85)",
          }}
        >
          {typedSub}
          {onSub && caret}
        </Typography>
      </Box>

      <Button
        onClick={proceed}
        sx={{
          position: "absolute",
          right: { xs: 16, md: 32 },
          bottom: { xs: 16, md: 28 },
          color: "rgba(255,255,255,0.8)",
          "&:hover": { color: brand.white, bgcolor: "rgba(255,255,255,0.08)" },
        }}
      >
        Skip intro
      </Button>
    </Box>
  );
};

export default WelcomePage;
