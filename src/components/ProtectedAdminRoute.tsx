import { ReactNode, useEffect, useRef } from "react";
import { Navigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, ShieldAlert, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

interface ProtectedAdminRouteProps {
  children: ReactNode;
}

export function ProtectedAdminRoute({ children }: ProtectedAdminRouteProps) {
  const { user, roles, isAdmin, loading } = useAuth();
  const location = useLocation();
  const loggedRef = useRef<string | null>(null);

  useEffect(() => {
    if (loading || !user || isAdmin) return;
    const key = `${user.id}:${location.pathname}`;
    if (loggedRef.current === key) return;
    loggedRef.current = key;
    void supabase.from("admin_access_attempts").insert({
      user_id: user.id,
      email: user.email ?? null,
      attempted_path: location.pathname,
      reason: "missing_admin_role",
      user_roles: roles ?? [],
      user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
    });
  }, [loading, user, isAdmin, roles, location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Not signed in → send to admin login
  if (!user) {
    return <Navigate to="/admin/auth" replace />;
  }

  // Signed in but NOT an admin (e.g. Enterprise user) → show explicit access denied,
  // do NOT bounce them to the admin login screen.
  if (!isAdmin) {
    const supportSubject = encodeURIComponent("Admin access request");
    const supportBody = encodeURIComponent(
      `Hi FocusOS team,\n\nI tried to open an admin-only page but my account is missing the "admin" role.\n\nAccount email: ${user.email ?? "(unknown)"}\nUser ID: ${user.id}\n\nReason I need admin access:\n\nThanks!`
    );
    const supportHref = `mailto:support@focusosapp.com?subject=${supportSubject}&body=${supportBody}`;

    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <ShieldAlert className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle className="text-center">Admin access required</CardTitle>
            <CardDescription className="text-center">
              This page is restricted to platform administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm">
              <p className="font-medium text-foreground">Reason: missing <code className="font-mono text-xs">admin</code> role</p>
              <p className="text-muted-foreground mt-1">
                Signed in as <span className="font-medium text-foreground">{user.email ?? user.id}</span>.
                This account does not have the <code className="font-mono text-xs">admin</code> role
                in <code className="font-mono text-xs">user_roles</code>, which is required to view this page.
              </p>
            </div>
            <Button asChild>
              <Link to="/dashboard">Back to dashboard</Link>
            </Button>
            <Button variant="outline" asChild>
              <a href={supportHref}>
                <Mail className="h-4 w-4 mr-2" /> Contact support
              </a>
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/my-access">View my access</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
