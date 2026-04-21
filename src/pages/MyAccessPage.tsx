import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS, ROLE_PERMISSIONS } from "@/components/RoleGate";
import { Check, X, Copy, Shield, User as UserIcon, Lock, Crown, Mail, ArrowRight, History } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

export default function MyAccessPage() {
  const { user, roles, isAdmin, loading } = useAuth();

  const { data: enterprise } = useQuery({
    queryKey: ["my-consulting-access", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("consulting_clients")
        .select("*")
        .eq("user_id", user!.id)
        .eq("is_active", true)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: attempts } = useQuery({
    queryKey: ["my-admin-access-attempts", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("admin_access_attempts")
        .select("id, attempted_path, reason, created_at")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data ?? [];
    },
  });


  const copy = (label: string, value: string) => {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  };

  if (loading) {
    return <div className="container mx-auto p-6">Loading access info…</div>;
  }

  if (!user) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="pt-6">You are not signed in.</CardContent>
        </Card>
      </div>
    );
  }

  const enterpriseActive = !!enterprise?.is_active;
  const accessLevel = isAdmin
    ? "Administrator"
    : enterpriseActive
    ? "Enterprise"
    : roles.length > 0
    ? ROLE_LABELS[roles[0]]
    : "Standard user";

  return (
    <div className="container mx-auto p-4 md:p-6 max-w-5xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          My Access
        </h1>
        <p className="text-muted-foreground">
          A plain-language summary of what your account can do, plus how to
          request more access if you need it.
        </p>
      </div>

      {/* Summary banner */}
      <Card className={isAdmin ? "border-primary/40 bg-primary/5" : "border-border"}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isAdmin ? <Crown className="h-5 w-5 text-primary" /> : <UserIcon className="h-5 w-5" />}
            You are signed in as: {accessLevel}
          </CardTitle>
          <CardDescription>
            {isAdmin
              ? "You have full administrator access — including the Admin section, role configuration, analytics, leads, and audit logs."
              : enterpriseActive
              ? "You have full Enterprise access to every customer-facing module: Command Center, Compliance, Finance, HR, Operations, Coaching, and all premium tools. Administrative tools (used by FocusOS staff) are not available."
              : "You have standard customer access. Some premium modules may be locked behind a higher subscription tier. Administrative tools are not available."}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Request admin access — only shown to non-admins */}
      {!isAdmin && (
        <Card className="border-warning/40 bg-warning/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-warning" />
              Need admin access?
            </CardTitle>
            <CardDescription>
              Admin access is reserved for FocusOS staff and is granted by
              invitation only. Customers do not normally need it — every
              business feature is already included with your subscription.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="font-medium">If you believe you should have admin access, follow these steps:</p>
            <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
              <li>Confirm with your agency owner that admin access is actually required for your task — most management tools live inside the standard dashboard.</li>
              <li>Email <span className="font-mono text-foreground">support@focusosapp.com</span> from the address tied to this account ({user.email}) and describe what you need to do.</li>
              <li>A FocusOS administrator will review the request and either grant access or point you to the right module.</li>
            </ol>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button asChild>
                <a href={`mailto:support@focusosapp.com?subject=Admin%20access%20request%20-%20${encodeURIComponent(user.email ?? "")}&body=${encodeURIComponent(
                  `Hi FocusOS team,\n\nI'd like to request admin access for my account.\n\nAccount email: ${user.email}\nUser ID: ${user.id}\nReason:\n\nThanks!`
                )}`}>
                  <Mail className="h-4 w-4 mr-2" /> Email support
                </a>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/command-center">
                  Back to dashboard <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Identity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserIcon className="h-5 w-5" /> Identity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Row label="Email" value={user.email ?? "—"} onCopy={copy} />
          <Row label="User ID" value={user.id} mono onCopy={copy} />
          <Row
            label="Created"
            value={new Date(user.created_at).toLocaleString()}
          />
          <Row
            label="Last sign-in"
            value={
              user.last_sign_in_at
                ? new Date(user.last_sign_in_at).toLocaleString()
                : "—"
            }
          />
          <Row
            label="Provider"
            value={user.app_metadata?.provider ?? "email"}
          />
        </CardContent>
      </Card>

      {/* Roles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" /> Roles
          </CardTitle>
          <CardDescription>
            Roles stored in <code className="text-xs">user_roles</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {roles.length === 0 ? (
            <Badge variant="outline">No roles assigned (default user)</Badge>
          ) : (
            <div className="flex flex-wrap gap-2">
              {roles.map((r) => (
                <Badge
                  key={r}
                  variant={r === "admin" ? "default" : "secondary"}
                  className="text-sm"
                >
                  {r === "admin" && <Shield className="h-3 w-3 mr-1" />}
                  {ROLE_LABELS[r]} ({r})
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tier / Subscription */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5" /> Subscription & Tier
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Row
            label="Enterprise (consulting_clients)"
            value={enterprise?.is_active ? "Active" : "Not granted"}
            ok={!!enterprise?.is_active}
          />
          {enterprise?.notes && (
            <Row label="Enterprise notes" value={enterprise.notes} />
          )}
          {enterprise?.expires_at && (
            <Row
              label="Enterprise expires"
              value={new Date(enterprise.expires_at).toLocaleString()}
            />
          )}
        </CardContent>
      </Card>

      {/* Recent admin access attempts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" /> Recent admin access attempts
          </CardTitle>
          <CardDescription>
            Logged automatically when this account tries to open an admin-only
            page. Visible only to you and FocusOS administrators.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!attempts || attempts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No admin access attempts recorded for your account.
            </p>
          ) : (
            <div className="space-y-2">
              {attempts.map((a) => (
                <div
                  key={a.id}
                  className="flex items-start justify-between gap-3 rounded-md border bg-card px-3 py-2 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-xs truncate">{a.attempted_path}</div>
                    <div className="text-xs text-muted-foreground">
                      Reason: {a.reason}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {new Date(a.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Module permissions */}
      <Card>
        <CardHeader>
          <CardTitle>Module Permissions</CardTitle>
          <CardDescription>
            Computed from <code className="text-xs">ROLE_PERMISSIONS</code> in
            RoleGate.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {Object.entries(ROLE_PERMISSIONS).map(([module, allowedRoles]) => {
              const allowed =
                isAdmin || roles.some((r) => allowedRoles.includes(r));
              return (
                <div
                  key={module}
                  className="flex items-center justify-between rounded-md border bg-card px-3 py-2"
                >
                  <span className="text-sm font-medium capitalize">
                    {module.replace(/([A-Z])/g, " $1").trim()}
                  </span>
                  {allowed ? (
                    <Badge
                      variant="outline"
                      className="text-emerald-600 border-emerald-600"
                    >
                      <Check className="h-3 w-3 mr-1" /> Allowed
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground">
                      <X className="h-3 w-3 mr-1" /> Denied
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
  ok,
  onCopy,
}: {
  label: string;
  value: string;
  mono?: boolean;
  ok?: boolean;
  onCopy?: (label: string, value: string) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b pb-2 last:border-0 last:pb-0">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <div className="flex items-center gap-2 min-w-0">
        <span
          className={`${mono ? "font-mono text-xs" : ""} ${
            ok === true ? "text-emerald-600 font-medium" : ""
          } ${ok === false ? "text-muted-foreground" : ""} truncate`}
        >
          {value}
        </span>
        {onCopy && (
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 shrink-0"
            onClick={() => onCopy(label, value)}
          >
            <Copy className="h-3 w-3" />
          </Button>
        )}
      </div>
    </div>
  );
}
