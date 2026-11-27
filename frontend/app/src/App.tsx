import { BrowserRouter as Router, Navigate, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { theme } from "./theme";
import AuthProvider from "./auth/AuthProvider";
import RequireAuth from "./auth/RequireAuth";
import UserPage from "./pages/home-pages/UserPage";
import ClubAdminPage from "./pages/home-pages/ClubAdminPage";
import PlatformAdminPage from "./pages/home-pages/PlatformAdminPage";
import MainEvents from "./pages/MainEvents";
import ProfilePage from "./pages/ProfilePage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import WelcomePage from "./pages/WelcomePage";
import NotFoundPage from "./pages/NotFoundPage";

// Start each new page at the top instead of keeping the previous scroll position.
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <AuthProvider>
          <Router>
            <ScrollToTop />
            <Routes>
              {/* Public */}
              <Route path="/" element={<MainEvents />} />
              <Route path="/sign-in" element={<SignInPage />} />
              <Route path="/sign-up" element={<SignUpPage />} />
              <Route path="/admin-selector" element={<Navigate to="/sign-in" replace />} />

              {/* Signed in */}
              <Route path="/welcome" element={<RequireAuth><WelcomePage /></RequireAuth>} />
              <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
              <Route path="/user" element={<RequireAuth role="User"><UserPage /></RequireAuth>} />
              <Route path="/club-admin" element={<RequireAuth role="ClubAdmin"><ClubAdminPage /></RequireAuth>} />
              <Route path="/platform-admin" element={<RequireAuth role="PlatformAdmin"><PlatformAdminPage /></RequireAuth>} />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Router>
        </AuthProvider>
      </LocalizationProvider>
    </ThemeProvider>
  );
};

export default App;
