import { useEffect } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { FestivalProvider } from "@/state/FestivalContext";
import LandingPage from "@/pages/Landing";
import CommandPage from "@/pages/Command";
import FestivalPage from "@/pages/Festival";

/** Scroll to top and re-key the page so the entrance transition plays on every route change. */
function RouteShell() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<LandingPage key="landing" />} />
      <Route path="/command" element={<CommandPage key="command" />} />
      <Route path="/festival" element={<FestivalPage key="festival" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

/**
 * Hash routing keeps /, /command and /festival working when the single-file build is served
 * from any static host or opened directly from disk.
 */
export default function App() {
  return (
    <FestivalProvider>
      <HashRouter>
        <RouteShell />
      </HashRouter>
    </FestivalProvider>
  );
}
