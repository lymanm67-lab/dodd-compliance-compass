import { useCallback } from "react";
import { Link, LinkProps } from "react-router-dom";

/**
 * Map of route paths to their lazy import functions for prefetching.
 * Only includes commonly navigated routes to avoid over-fetching.
 */
const routeImports: Record<string, () => Promise<unknown>> = {
  "/site-prep": () => import("@/pages/SitePrepPage"),
  "/game-plan": () => import("@/pages/GamePlanPage"),
  "/training-matrix": () => import("@/pages/TrainingMatrixPage"),
  "/logs": () => import("@/pages/LogsPage"),
  "/documents": () => import("@/pages/DocumentVaultPage"),
  "/evv": () => import("@/pages/EVVPage"),
  "/billing": () => import("@/pages/BillingPage"),
  "/ehr": () => import("@/pages/EHRPage"),
  "/analytics": () => import("@/pages/ProgressAnalyticsPage"),
  "/profile": () => import("@/pages/ProfilePage"),
  "/changelog": () => import("@/pages/ChangelogPage"),
  "/calendar": () => import("@/pages/ComplianceCalendarPage"),
  "/scheduling": () => import("@/pages/SchedulingPage"),
  "/dodd-changes": () => import("@/pages/DODDChangesPage"),
  "/mock-audit": () => import("@/pages/MockAuditPage"),
  "/report": () => import("@/pages/ComplianceReportPage"),
  "/staff-onboarding": () => import("@/pages/StaffOnboardingPage"),
  "/hr-hub": () => import("@/pages/HRHubPage"),
};

const prefetched = new Set<string>();

/**
 * A Link that prefetches the route's JS chunk on hover/focus.
 */
export function PrefetchLink({ to, onMouseEnter, onFocus, ...props }: LinkProps) {
  const prefetch = useCallback(() => {
    const path = typeof to === "string" ? to : to.pathname ?? "";
    if (prefetched.has(path)) return;
    const loader = routeImports[path];
    if (loader) {
      prefetched.add(path);
      loader().catch(() => {
        // Silently fail — chunk will load normally on navigation
        prefetched.delete(path);
      });
    }
  }, [to]);

  return (
    <Link
      to={to}
      onMouseEnter={(e) => {
        prefetch();
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        prefetch();
        onFocus?.(e);
      }}
      {...props}
    />
  );
}
