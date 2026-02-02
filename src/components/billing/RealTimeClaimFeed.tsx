import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, CheckCircle2, Clock, AlertTriangle, XCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";

interface ClaimUpdate {
  id: string;
  claim_number: string | null;
  service_code: string;
  status: string;
  updated_at: string;
  mco_name: string | null;
  billed_amount: number;
}

export function RealTimeClaimFeed() {
  const { user } = useAuth();
  const [updates, setUpdates] = useState<ClaimUpdate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Fetch recent updates
    const fetchRecent = async () => {
      const { data } = await supabase
        .from("billing_claims")
        .select("id, claim_number, service_code, status, updated_at, mco_name, billed_amount")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(8);

      if (data) setUpdates(data);
      setLoading(false);
    };

    fetchRecent();

    // Subscribe to realtime updates
    const channel = supabase
      .channel("claim-updates")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "billing_claims",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.new) {
            setUpdates((prev) => {
              const newClaim = payload.new as ClaimUpdate;
              const filtered = prev.filter((u) => u.id !== newClaim.id);
              return [newClaim, ...filtered].slice(0, 8);
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "paid":
        return <CheckCircle2 className="h-3 w-3 text-primary" />;
      case "pending":
      case "submitted":
        return <Clock className="h-3 w-3 text-accent" />;
      case "denied":
        return <XCircle className="h-3 w-3 text-destructive" />;
      case "suspended":
        return <AlertTriangle className="h-3 w-3 text-accent" />;
      default:
        return <Activity className="h-3 w-3" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="text-[10px] px-1.5 bg-primary">Paid</Badge>;
      case "pending":
      case "submitted":
        return <Badge variant="secondary" className="text-[10px] px-1.5">Pending</Badge>;
      case "denied":
        return <Badge variant="destructive" className="text-[10px] px-1.5">Denied</Badge>;
      default:
        return <Badge variant="outline" className="text-[10px] px-1.5">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Activity className="h-4 w-4" />
            Live Claim Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="h-4 w-4 animate-pulse text-primary" />
          Live Claim Status
          <Badge variant="outline" className="text-[10px] ml-auto">Real-time</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {updates.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No recent claim activity
          </p>
        ) : (
          <div className="space-y-2 max-h-[220px] overflow-y-auto">
            {updates.map((claim) => (
              <div
                key={claim.id}
                className="flex items-center gap-2 p-2 rounded border text-xs"
              >
                {getStatusIcon(claim.status)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-mono font-medium truncate">
                      {claim.claim_number || claim.service_code}
                    </span>
                    {getStatusBadge(claim.status)}
                  </div>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {claim.mco_name || "Medicaid"} • ${claim.billed_amount?.toLocaleString()}
                  </p>
                </div>
                <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                  {formatDistanceToNow(new Date(claim.updated_at), { addSuffix: true })}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
