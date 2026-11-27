import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getCurrentUser, onUnauthorized, setAuthToken, signInRequest, signUpRequest, type AuthResponse } from "../api";
import { roleForAccount } from "../lib/roles";
import { AuthContext, type AuthState } from "./context";

const STORAGE_KEY = "clubhub.session";

type Session = AuthResponse;

// Expiry time (ms) from the JWT's payload; the signature is checked by the server, not here.
const tokenExpiry = (token: string): number | null => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
};

const isLive = (s: Session) => {
  const exp = tokenExpiry(s.token);
  return exp === null || exp > Date.now();
};

const readStored = (): Session | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    return s?.token && s?.user && isLive(s) ? s : null;
  } catch {
    return null;
  }
};

const store = (s: Session | null) => {
  try {
    if (s) localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked (private mode): the session just won't survive a reload.
  }
};

const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(() => {
    const s = readStored();
    setAuthToken(s?.token ?? null); // before any child makes a request
    return s;
  });
  const [expired, setExpired] = useState(false);
  const hasSession = useRef(Boolean(session));

  const begin = useCallback((s: Session) => {
    setAuthToken(s.token);
    store(s);
    hasSession.current = true;
    setExpired(false);
    setSession(s);
    return s.user;
  }, []);

  const end = useCallback((becauseExpired: boolean) => {
    setAuthToken(null);
    store(null);
    const had = hasSession.current;
    hasSession.current = false;
    setExpired(becauseExpired && had);
    setSession(null);
  }, []);

  // A 401 on any request means the token is no longer accepted.
  useEffect(() => onUnauthorized(() => hasSession.current && end(true)), [end]);

  // Sign out when the token runs out, even if the page is just sitting open.
  useEffect(() => {
    const exp = session && tokenExpiry(session.token);
    if (!exp) return;
    const t = setTimeout(() => end(true), Math.max(0, exp - Date.now()));
    return () => clearTimeout(t);
  }, [session, end]);

  // Refresh the stored profile once per visit (e.g. a club admin who has since been approved).
  const token = session?.token;
  useEffect(() => {
    if (!token) return;
    getCurrentUser()
      .then((user) =>
        setSession((s) => {
          if (!s || s.token !== token) return s;
          const next = { ...s, user };
          store(next);
          return next;
        })
      )
      .catch(() => {}); // a 401 is handled by the interceptor; anything else can wait for the next visit
  }, [token]);

  const value = useMemo<AuthState>(
    () => ({
      user: session?.user ?? null,
      role: session ? roleForAccount[session.user.role] : null,
      expired,
      signIn: async (email, password) => begin(await signInRequest(email, password)),
      signUp: async (name, email, password) => begin(await signUpRequest(name, email, password)),
      signOut: () => end(false),
    }),
    [session, expired, begin, end]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
