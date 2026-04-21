import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS, ROLE_PERMISSIONS } from "@/components/RoleGate";
import { Check, X, Copy, Shield, User as UserIcon, Lock, Crown } from "lucide-react";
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

  const { data: subscription } = useQuery({
    queryKey: ["my-subscription", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscribers")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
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

  return (
    <div className="container mx-auto p-4 md:p-6 max-w-5xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          My Access
        </h1>
        <p className="text-muted-foreground">
          Internal audit view of the current user's identity, roles, and feature
          permissions.
        </p>
      </div>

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
          <Row
            label="Subscription tier"
            value={subscription?.subscription_tier ?? "—"}
          />
          <Row
            label="Stripe subscribed"
            value={subscription?.subscribed ? "Yes" : "No"}
            ok={!!subscription?.subscribed}
          />
          {subscription?.subscription_end && (
            <Row
              label="Subscription end"
              value={new Date(subscription.subscription_end).toLocaleString()}
            />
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
