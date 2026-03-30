import { useState, useEffect } from "react";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, FileText, ClipboardList, Activity, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface EHRStats {
  totalIndividuals: number;
  activeCarePlans: number;
  notesThisMonth: number;
  upcomingAssessments: number;
  overdueNotes: number;
}

export function EHRDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<EHRStats>({
    totalIndividuals: 0,
    activeCarePlans: 0,
    notesThisMonth: 0,
    upcomingAssessments: 0,
    overdueNotes: 0
  });
  const [recentNotes, setRecentNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      // Fetch individuals count
      const { count: individuals } = await supabase
        .from("ehr_individuals")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user?.id)
        .eq("status", "active");

      // Fetch care plans count
      const { count: carePlans } = await supabase
        .from("ehr_care_plans")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user?.id)
        .eq("status", "active");

      // Fetch notes this month
      const { count: notesCount } = await supabase
        .from("ehr_progress_notes")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user?.id)
        .gte("created_at", startOfMonth.toISOString());

      // Fetch recent notes
      const { data: notes } = await supabase
        .from("ehr_progress_notes")
        .select("*, ehr_individuals(first_name, last_name)")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false })
        .limit(5);

      setStats({
        totalIndividuals: individuals || 0,
        activeCarePlans: carePlans || 0,
        notesThisMonth: notesCount || 0,
        upcomingAssessments: 0,
        overdueNotes: 0
      });

      setRecentNotes(notes || []);
    } catch (error) {
      console.error("Error fetching EHR data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading EHR data...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Individuals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalIndividuals}</div>
            <p className="text-xs text-muted-foreground">Active profiles</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Care Plans</CardTitle>
            <ClipboardList className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeCarePlans}</div>
            <p className="text-xs text-muted-foreground">Active plans</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notes This Month</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.notesThisMonth}</div>
            <p className="text-xs text-muted-foreground">Progress notes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documentation</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">HIPAA</div>
            <p className="text-xs text-muted-foreground">Compliant storage</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Progress Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Progress Notes</CardTitle>
        </CardHeader>
        <CardContent>
          {recentNotes.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No progress notes recorded yet. Start by adding individuals and documenting their progress.
            </p>
          ) : (
            <div className="space-y-4">
              {recentNotes.map((note) => (
                <div key={note.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">
                      {note.ehr_individuals?.first_name} {note.ehr_individuals?.last_name}
                    </p>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {note.assessment || note.subjective || "No summary"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(note.note_date).toLocaleDateString()} by {note.author_name}
                    </p>
                  </div>
                  <Badge variant={note.status === "signed" ? "default" : "secondary"}>
                    {note.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Compliance Notice */}
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            HIPAA Compliance Notice
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            All electronic health records are stored securely with encryption at rest and in transit. 
            Access is restricted to authorized users only. This system is designed to support HIPAA compliance 
            but requires proper organizational policies and procedures for full compliance.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
