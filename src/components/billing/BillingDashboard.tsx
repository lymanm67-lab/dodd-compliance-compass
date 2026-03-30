import { useState, useEffect } from "react";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, CheckCircle2, AlertTriangle, TrendingUp, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ServiceCodeReference } from "./ServiceCodeReference";
import { MCOProcessingTips } from "./MCOProcessingTips";
import { RealTimeClaimFeed } from "./RealTimeClaimFeed";
import { AIDenialCoachWidget } from "./AIDenialCoachWidget";

interface BillingStats {
  totalClaims: number;
  pendingClaims: number;
  paidClaims: number;
  deniedClaims: number;
  totalBilled: number;
  totalPaid: number;
  collectionRate: number;
}

export function BillingDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<BillingStats>({
    totalClaims: 0,
    pendingClaims: 0,
    paidClaims: 0,
    deniedClaims: 0,
    totalBilled: 0,
    totalPaid: 0,
    collectionRate: 0
  });
  const [recentClaims, setRecentClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const { data: claims } = await supabase
        .from("billing_claims")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false })
        .limit(10);

      if (claims) {
        setRecentClaims(claims);
        
        const totalBilled = claims.reduce((sum, c) => sum + (c.billed_amount || 0), 0);
        const totalPaid = claims.reduce((sum, c) => sum + (c.paid_amount || 0), 0);
        
        setStats({
          totalClaims: claims.length,
          pendingClaims: claims.filter(c => c.status === "pending" || c.status === "submitted").length,
          paidClaims: claims.filter(c => c.status === "paid").length,
          deniedClaims: claims.filter(c => c.status === "denied").length,
          totalBilled,
          totalPaid,
          collectionRate: totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0
        });
      }
    } catch (error) {
      console.error("Error fetching billing data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-primary"><CheckCircle2 className="h-3 w-3 mr-1" />Paid</Badge>;
      case "pending":
      case "submitted":
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case "denied":
        return <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" />Denied</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading billing data...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Billed</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalBilled.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{stats.totalClaims} claims</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Collected</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalPaid.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{stats.paidClaims} paid claims</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingClaims}</div>
            <p className="text-xs text-muted-foreground">Awaiting payment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.collectionRate}%</div>
            <p className="text-xs text-muted-foreground">Of billed amount</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Tools Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AIDenialCoachWidget />
        <ServiceCodeReference />
        <MCOProcessingTips />
        <RealTimeClaimFeed />
      </div>

      {/* Denials Alert */}
      {stats.deniedClaims > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              {stats.deniedClaims} Denied Claims Need Attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Review denied claims and submit corrections or appeals to recover revenue.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Recent Claims */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Claims</CardTitle>
        </CardHeader>
        <CardContent>
          {recentClaims.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No claims recorded yet. Start by adding a new claim.
            </p>
          ) : (
            <div className="space-y-4">
              {recentClaims.map((claim) => (
                <div key={claim.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">{claim.service_description || claim.service_code}</p>
                    <p className="text-sm text-muted-foreground">
                      {claim.claim_number || "No claim number"} • {claim.mco_name || "Medicaid"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Billed: ${claim.billed_amount?.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    {getStatusBadge(claim.status)}
                    {claim.paid_amount > 0 && (
                      <p className="text-sm text-primary mt-1">
                        Paid: ${claim.paid_amount?.toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
