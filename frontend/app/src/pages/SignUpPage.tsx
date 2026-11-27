import { useState, type FormEvent } from "react";
import { Link as RouterLink, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert, Box, Button, Link, TextField, Typography } from "@mui/material";
import { describeError } from "../api";
import { useAuth, type ReturnTo } from "../auth/context";
import AuthLayout from "../components/AuthLayout";
import PasswordField from "../components/PasswordField";
import { roles } from "../lib/roles";
import { brand } from "../theme";

type Field = "name" | "email" | "password";

const validate = (name: string, email: string, password: string) => {
  const errors: Partial<Record<Field, string>> = {};
  if (!name.trim()) errors.name = "Enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = "Enter a valid email address.";
  if (password.length < 8) errors.password = "Use at least 8 characters.";
  return errors;
};

const SignUpPage = () => {
  const { user, role, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from: ReturnTo | undefined = location.state?.from;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user && role && !submitting) return <Navigate to={roles[role].home} replace />;

  const errors = touched ? validate(name, email, password) : {};

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(validate(name, email, password)).length) return;
    setSubmitting(true);
    setError(null);
    try {
      await signUp(name.trim(), email.trim(), password);
      navigate("/welcome", { replace: true, state: { from } });
    } catch (err) {
      setError(describeError(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <Typography variant="h2" component="h1">
        Create your student account
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1.5, mb: 4 }}>
        See every club's events in one place and get notified when new ones are posted.
      </Typography>

      {error && (
        <Alert severity="error" variant="outlined" sx={{ mb: 3 }} role="alert">
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={submit} noValidate sx={{ display: "grid", gap: 2.5 }}>
        <TextField
          label="Full name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={Boolean(errors.name)}
          helperText={errors.name}
          autoFocus
          fullWidth
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={Boolean(errors.email)}
          helperText={errors.email}
          fullWidth
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={Boolean(errors.password)}
          helperText={errors.password ?? "At least 8 characters"}
          fullWidth
        />
        <Button type="submit" variant="contained" size="large" disabled={submitting} sx={{ minHeight: 52 }}>
          {submitting ? "Creating account…" : "Create account"}
        </Button>
      </Box>

      <Typography variant="body2" sx={{ mt: 2.5 }}>
        Already have an account?{" "}
        <Link component={RouterLink} to="/sign-in" state={{ from }} sx={{ fontWeight: 650, color: brand.red }}>
          Sign in
        </Link>
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
        Running a club? Club admin accounts are set up by the Club Hub team.
      </Typography>
    </AuthLayout>
  );
};

export default SignUpPage;
