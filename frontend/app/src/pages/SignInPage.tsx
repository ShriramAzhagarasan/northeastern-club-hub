import { useState, type FormEvent } from "react";
import { Link as RouterLink, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert, Box, Button, ButtonBase, Link, TextField, Typography } from "@mui/material";
import { describeError } from "../api";
import { useAuth, type ReturnTo } from "../auth/context";
import AuthLayout from "../components/AuthLayout";
import PasswordField from "../components/PasswordField";
import { roleImage } from "../components/RoleOptions";
import { categoryLabel } from "../lib/campus";
import { DEMO_PASSWORD, demoAccounts, isRole, roles } from "../lib/roles";
import { brand } from "../theme";

// Tells people why they were asked to sign in, based on what they clicked.
const reasonFor = (from?: ReturnTo) => {
  if (!from) return "Sign in to see events from every club and get notified about new ones.";
  if (from.pathname === "/club-admin" && from.search?.includes("create")) return "Sign in with your club admin account to post an event.";
  const category = (from.state as { category?: string } | undefined)?.category;
  if (category) return `Sign in to see ${categoryLabel(category)?.toLowerCase()} events.`;
  return "Sign in to continue to that page.";
};

const SignInPage = () => {
  const { user, role, expired, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from: ReturnTo | undefined = location.state?.from;
  const preselect: unknown = location.state?.role; // from "Sign in as..." on the landing page
  const preset = isRole(preselect) ? demoAccounts.find((a) => a.role === preselect) : undefined;

  const [email, setEmail] = useState(preset?.email ?? "");
  const [password, setPassword] = useState(preset ? DEMO_PASSWORD : "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Already signed in: nothing to do here.
  if (user && role && !submitting) return <Navigate to={roles[role].home} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      navigate("/welcome", { replace: true, state: { from } });
    } catch (err) {
      setError(describeError(err));
      setSubmitting(false);
    }
  };

  const fillDemo = (accountEmail: string) => {
    setEmail(accountEmail);
    setPassword(DEMO_PASSWORD);
    setError(null);
  };

  return (
    <AuthLayout>
      <Typography variant="h2" component="h1">
        Sign in to Club Hub
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1.5, mb: 4 }}>
        {reasonFor(from)}
      </Typography>

      {expired && !error && (
        <Alert severity="info" variant="outlined" sx={{ mb: 3 }}>
          Your session expired. Sign in again to pick up where you left off.
        </Alert>
      )}
      {error && (
        <Alert severity="error" variant="outlined" sx={{ mb: 3 }} role="alert">
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={submit} noValidate sx={{ display: "grid", gap: 2.5 }}>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus={!preset}
          fullWidth
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          fullWidth
        />
        <Button type="submit" variant="contained" size="large" disabled={submitting} sx={{ minHeight: 52 }} autoFocus={Boolean(preset)}>
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </Box>

      <Typography variant="body2" sx={{ mt: 2.5 }}>
        New to Club Hub?{" "}
        <Link component={RouterLink} to="/sign-up" state={{ from }} sx={{ fontWeight: 650, color: brand.red }}>
          Create a student account
        </Link>
      </Typography>

      <Box component="section" aria-labelledby="demo-heading" sx={{ mt: 5, pt: 3, borderTop: `1px solid ${brand.line}` }}>
        <Typography id="demo-heading" variant="h5" component="h2">
          Demo accounts
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
          Choose one to fill in the form, then select Sign in. The password for all three is "{DEMO_PASSWORD}".
        </Typography>
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1 }}>
          {demoAccounts.map((a) => {
            const selected = email.trim().toLowerCase() === a.email;
            return (
              <Box component="li" key={a.email}>
                <ButtonBase
                  onClick={() => fillDemo(a.email)}
                  aria-pressed={selected}
                  sx={{
                    width: "100%",
                    display: "grid",
                    gridTemplateColumns: "64px 1fr",
                    gap: 2,
                    alignItems: "center",
                    textAlign: "left",
                    p: 1,
                    border: `1.5px solid ${selected ? brand.black : brand.line}`,
                    bgcolor: selected ? brand.concrete : "transparent",
                    borderRadius: "2px",
                    transition: "border-color 120ms, background-color 120ms",
                    "&:hover": { borderColor: brand.black },
                  }}
                >
                  <Box component="img" src={roleImage[a.role]} alt="" sx={{ width: 64, height: 48, objectFit: "cover" }} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body1" component="span" sx={{ display: "block", fontWeight: 700 }}>
                      {roles[a.role].label}: {a.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                      {a.email}
                    </Typography>
                  </Box>
                </ButtonBase>
              </Box>
            );
          })}
        </Box>
      </Box>
    </AuthLayout>
  );
};

export default SignInPage;
