import { createContext, startTransition, useContext } from "react";
import { useNavigate } from "react-router-dom";
import type { AuthUser } from "../api";
import type { Role } from "../lib/roles";

export interface AuthState {
  user: AuthUser | null;
  role: Role | null;
  // True after the session ended on its own (token expired), so sign-in can say why.
  expired: boolean;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (name: string, email: string, password: string) => Promise<AuthUser>;
  signOut: () => void;
}

export const AuthContext = createContext<AuthState | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};

// Sign out and go to the landing page. Both updates go in one transition so the protected page
// you're on never renders signed-out (which would bounce you to sign-in instead).
export const useSignOutToHome = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  return () =>
    startTransition(() => {
      navigate("/", { replace: true });
      signOut();
    });
};

// Where to send someone after they sign in, captured when a protected page bounces them.
export interface ReturnTo {
  pathname: string;
  search?: string;
  state?: unknown;
}
