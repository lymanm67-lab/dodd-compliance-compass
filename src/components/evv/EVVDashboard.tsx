import { useState, useEffect } from "react";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Clock, Users, CheckCircle2, AlertTriangle, TrendingUp, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface DashboardStats {
  totalVisits: number;
  completedToday: number;
  pendingVerification: number;
  activeClients: number;
  activeCaregivers: number;
  complianceRate: number;
}

export function EVVDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalVisits: 0,
    completedToday: 0,
    pendingVerification: 0,
    activeClients: 0,
    activeCaregivers: 0,
    complianceRate: 100
  });
  const [recentVisits, setRecentVisits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split("T")[0];

      // Fetch visits
      const { data: visits } = await supabase
        .from("evv_visits")
        .select("*, evv_clients(first_name, last_name)")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false })
        .limit(10);

      // Fetch counts
      const { count: totalVisits } = await supabase
        .from("evv_visits")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user?.id);

      const { count: completedToday } = await supabase
        .from("evv_visits")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user?.id)
        .eq("status", "completed")
        .gte("actual_clock_out", today);

      const { count: pending } = await supabase
        .from("evv_visits")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user?.id)
        .eq("verification_status", "pending");

      const { count: clients } = await supabase
        .from("evv_clients")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user?.id)
        .eq("status", "active");

      const { count: caregivers } = await supabase
        .from("evv_caregivers")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user?.id)
        .eq("status", "active");

      setStats({
        totalVisits: totalVisits || 0,
        completedToday: completedToday || 0,
        pendingVerification: pending || 0,
        activeClients: clients || 0,
        activeCaregivers: caregivers || 0,
        complianceRate: totalVisits ? Math.round(((totalVisits - (pending || 0)) / totalVisits) * 100) : 100
      });

      setRecentVisits(visits || []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-primary">Completed</Badge>;
      case "in_progress":
        return <Badge variant="secondary">In Progress</Badge>;
      case "scheduled":
        return <Badge variant="outline">Scheduled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Visits</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVisits}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedToday}</div>
            <p className="text-xs text-muted-foreground">Verified visits</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
            <AlertTriangle className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingVerification}</div>
            <p className="text-xs text-muted-foreground">Needs review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.complianceRate}%</div>
            <p className="text-xs text-muted-foreground">GPS verified</p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeClients}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Caregivers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeCaregivers}</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Visits */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Visits</CardTitle>
        </CardHeader>
        <CardContent>
          {recentVisits.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No visits recorded yet. Use Clock In/Out to start tracking.
            </p>
          ) : (
            <div className="space-y-4">
              {recentVisits.map((visit) => (
                <div key={visit.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 rounded-lg border">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {visit.evv_clients?.first_name} {visit.evv_clients?.last_name}
                    </p>
                    <p className="text-sm text-muted-foreground truncate" title={visit.service_type}>{visit.service_type}</p>
                    <p className="text-xs text-muted-foreground">
                      {visit.actual_clock_in && new Date(visit.actual_clock_in).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {getStatusBadge(visit.status)}
                    {visit.verification_status === "verified" && (
                      <Badge variant="outline" className="text-primary border-primary whitespace-nowrap">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        GPS
                      </Badge>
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
