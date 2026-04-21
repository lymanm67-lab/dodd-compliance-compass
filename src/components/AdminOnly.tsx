import { ReactNode } from "react";
import { RoleGate } from "@/components/RoleGate";

interface AdminOnlyProps {
  children: ReactNode;
  /** Optional fallback shown to non-admins (default: nothing) */
  fallback?: ReactNode;
}

/**
 * UI-level admin gate. Renders children only for users with the `admin` role.
 * Use for inline buttons, menu items, and sections that must stay invisible
 * to Enterprise / Owner / DSP users.
 *
 * Usage:
 *   <AdminOnly>
 *     <Button onClick={dangerousAction}>Delete user</Button>
 *   </AdminOnly>
 */
export function AdminOnly({ children, fallback = null }: AdminOnlyProps) {
  return (
    <RoleGate allowed={["admin"]} fallback={fallback}>
      {children}
    </RoleGate>
  );
}
