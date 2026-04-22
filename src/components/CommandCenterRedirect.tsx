import { Navigate } from "react-router-dom";
import { useEffect } from "react";

/**
 * Legacy /command-center redirect that also records the visit so the
 * "Open Command Center" pathway step can be auto-marked as complete.
 */
export default function CommandCenterRedirect() {
  useEffect(() => {
    try {
      window.localStorage.setItem("commandCenterVisited", "true");
    } catch {
      // ignore (private browsing / quota)
    }
  }, []);
  return <Navigate to="/" replace />;
}
