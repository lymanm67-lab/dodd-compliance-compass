import { ReactNode } from "react";
import { useAuth, AppRole } from "@/hooks/useAuth";

interface RoleGateProps {
  /** Roles that are allowed to see this content */
  allowed: AppRole[];
  /** Content shown when user has one of the allowed roles */
  children: ReactNode;
  /** Optional fallback when user lacks the role (default: nothing) */
  fallback?: ReactNode;
}

/**
 * Role-based visibility gate.
 * Wraps content that should only be visible to users with specific roles.
 * 
 * Usage:
 *   <RoleGate allowed={["admin", "owner", "qa_lead"]}>
 *     <SensitiveComponent />
 *   </RoleGate>
 * 
 * With fallback:
 *   <RoleGate allowed={["admin"]} fallback={<p>Admin only</p>}>
 *     <AdminPanel />
 *   </RoleGate>
 */
export function RoleGate({ allowed, children, fallback = null }: RoleGateProps) {
  const { hasAnyRole, loading } = useAuth();

  if (loading) return null;

  if (hasAnyRole(...allowed)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}

/**
 * Role hierarchy for HCBS agencies:
 * - admin: Full platform access (FDC staff)
 * - owner: Agency owner — sees all agency data, manages staff, billing, compliance
 * - qa_lead: QA/Compliance lead — sees compliance, training, incidents, EHR
 * - dsp: Direct Support Professional — sees own training, assigned individuals, clock-in
 * - user: Default authenticated user (free/trial)
 */
export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Administrator",
  owner: "Agency Owner",
  qa_lead: "QA / Compliance Lead",
  dsp: "Direct Support Professional",
  user: "User",
};

/** Which dashboard sections each role can access */
export const ROLE_PERMISSIONS = {
  // Modules visible by role
  dashboard: ["admin", "owner", "qa_lead", "dsp", "user"] as AppRole[],
  compliance: ["admin", "owner", "qa_lead"] as AppRole[],
  billing: ["admin", "owner"] as AppRole[],
  hr: ["admin", "owner", "qa_lead"] as AppRole[],
  ehr: ["admin", "owner", "qa_lead"] as AppRole[],
  training: ["admin", "owner", "qa_lead", "dsp"] as AppRole[],
  digitalLabor: ["admin", "owner", "qa_lead"] as AppRole[],
  adminPanel: ["admin"] as AppRole[],
  staffManagement: ["admin", "owner", "qa_lead"] as AppRole[],
  reports: ["admin", "owner", "qa_lead"] as AppRole[],
  settings: ["admin", "owner"] as AppRole[],
};
