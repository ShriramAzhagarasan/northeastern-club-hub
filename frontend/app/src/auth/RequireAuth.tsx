import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { roles, type Role } from "../lib/roles";
import { useAuth, type ReturnTo } from "./context";

// Sends signed-out visitors to sign-in (remembering where they were going),
// and people on another role's page to their own home page.
const RequireAuth = ({ role, children }: { role?: Role; children: ReactNode }) => {
  const { user, role: userRole } = useAuth();
  const location = useLocation();

  if (!user || !userRole) {
    const from: ReturnTo = { pathname: location.pathname, search: location.search, state: location.state };
    return <Navigate to="/sign-in" replace state={{ from }} />;
  }
  if (role && role !== userRole) return <Navigate to={roles[userRole].home} replace state={location.state} />;
  return children;
};

export default RequireAuth;
