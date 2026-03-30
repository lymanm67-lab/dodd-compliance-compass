import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Users, DollarSign, GraduationCap, Shield, Plus, Trash2,
  Loader2, TrendingUp, Calendar, CheckCircle2, Clock, UserPlus, BarChart3
} from "lucide-react";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import { format } from "date-fns";

interface CoachingClient {
  id: string;
  client_name: string | null;
  client_email: string | null;
  status: string;
  current_session: number;
  enrolled_at: string;
  invite_code: string;
  completedTasks: number;
  totalTasks: number;
  program_title: string;
}

interface AdminUser {
  id: string;
  user_id: string;
  role: string;
  created_at: string;
  email?: string;
}

interface SalesMetric {
  label: string;
  value: string;
  change?: string;
  icon: typeof DollarSign;
}

export default function AdminCommandCenter() {
  const { user } = useAuth();
  const [clients, setClients] = useState<CoachingClient[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [grantingAccess, setGrantingAccess] = useState(false);
  const [accessDialogOpen, setAccessDialogOpen] = useState(false);
  const [salesData, setSalesData] = useState({
    totalLeads: 0,
    activeClients: 0,
    totalEnrollments: 0,
    completionRate: 0,
  });

  useEffect(() => {
    if (user) loadAll();
  }, [user]);

  async function loadAll() {
    try {
      await Promise.all([loadClients(), loadAdmins(), loadLeads(), loadSalesData()]);
    } finally {
      setLoading(false);
    }
  }

  async function loadClients() {
    const { data: enrollments } = await supabase
      .from("coaching_enrollments")
      .select("*, coaching_programs(title, total_sessions)")
      .order("enrolled_at", { ascending: false });

    if (!enrollments) return;

    const enriched: CoachingClient[] = await Promise.all(
      enrollments.map(async (e: any) => {
        const { data: prog } = await supabase
          .from("coaching_homework_progress")
          .select("completed")
          .eq("enrollment_id", e.id);

        const { data: sessions } = await supabase
          .from("coaching_sessions")
          .select("id")
          .eq("program_id", e.program_id);

        const sessionIds = (sessions || []).map((s: any) => s.id);
        let totalTasks = 0;
        if (sessionIds.length > 0) {
          const { count } = await supabase
            .from("coaching_homework")
            .select("id", { count: "exact", head: true })
            .in("session_id", sessionIds);
          totalTasks = count || 0;
        }

        return {
          id: e.id,
          client_name: e.client_name,
          client_email: e.client_email,
          status: e.status,
          current_session: e.current_session,
          enrolled_at: e.enrolled_at,
          invite_code: e.invite_code,
          completedTasks: (prog || []).filter((p: any) => p.completed).length,
          totalTasks,
          program_title: e.coaching_programs?.title || "Unknown",
        };
      })
    );

    setClients(enriched);
  }

  async function loadAdmins() {
    const { data } = await supabase
      .from("user_roles")
      .select("*")
      .eq("role", "admin");
    setAdmins((data || []) as AdminUser[]);
  }

  async function loadLeads() {
    const { data } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    setLeads(data || []);
  }

  async function loadSalesData() {
    const [leadsRes, enrollRes, consultRes] = await Promise.all([
      supabase.from("leads").select("id", { count: "exact", head: true }),
      supabase.from("coaching_enrollments").select("id, status", { count: "exact" }),
      supabase.from("consulting_clients").select("id", { count: "exact", head: true }).eq("is_active", true),
    ]);

    const enrollData = enrollRes.data || [];
    const activeEnrollments = enrollData.filter((e: any) => e.status === "active").length;

    const { data: progData } = await supabase
      .from("coaching_homework_progress")
      .select("completed");
    const totalHw = (progData || []).length;
    const completedHw = (progData || []).filter((p: any) => p.completed).length;

    setSalesData({
      totalLeads: leadsRes.count || 0,
      activeClients: (consultRes.count || 0) + activeEnrollments,
      totalEnrollments: enrollData.length,
      completionRate: totalHw > 0 ? Math.round((completedHw / totalHw) * 100) : 0,
    });
  }

  async function grantAdminAccess() {
    if (!newAdminEmail || !newAdminEmail.includes("@")) {
      toast.error("Enter a valid email address");
      return;
    }
    setGrantingAccess(true);
    try {
      // Look up the user by email in auth — we need to find their user_id
      // Since we can't query auth.users from client, we'll use the profiles or
      // check if a user with that email exists via a workaround
      const { data: existingRoles } = await supabase
        .from("user_roles")
        .select("user_id")
        .limit(100);

      // Try to find the user by checking coaching_enrollments or leads
      // For now, we'll ask the admin to provide user_id directly if email lookup fails
      toast.error("The user must first create an account. Then provide their user ID for admin access.");
      // In a production system, you'd have a profiles table lookup
    } catch (err: any) {
      toast.error(err.message || "Failed to grant access");
    } finally {
      setGrantingAccess(false);
    }
  }

  async function grantAdminById(userId: string) {
    try {
      const { error } = await supabase.from("user_roles").insert({
        user_id: userId,
        role: "admin",
      });
      if (error) throw error;
      toast.success("Admin access granted!");
      setAccessDialogOpen(false);
      setNewAdminEmail("");
      loadAdmins();
    } catch (err: any) {
      if (err.message?.includes("duplicate")) {
        toast.error("User already has admin access");
      } else {
        toast.error(err.message || "Failed to grant access");
      }
    }
  }

  async function revokeAdmin(roleId: string, userId: string) {
    if (userId === user?.id) {
      toast.error("You cannot revoke your own admin access");
      return;
    }
    try {
      const { error } = await supabase.from("user_roles").delete().eq("id", roleId);
      if (error) throw error;
      toast.success("Admin access revoked");
      loadAdmins();
    } catch (err: any) {
      toast.error(err.message || "Failed to revoke access");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const metrics: SalesMetric[] = [
    { label: "Total Leads", value: salesData.totalLeads.toString(), icon: Users },
    { label: "Active Clients", value: salesData.activeClients.toString(), icon: UserPlus },
    { label: "Coaching Enrollments", value: salesData.totalEnrollments.toString(), icon: GraduationCap },
    { label: "Homework Completion", value: `${salesData.completionRate}%`, icon: CheckCircle2 },
  ];

  return (
    <>
      <Helmet>
        <title>Command Center | FocusOS Admin</title>
      </Helmet>
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Command Center</h1>
              <p className="text-muted-foreground text-sm">Clients, sales, coaching sessions & admin access</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => { setLoading(true); loadAll(); }} className="gap-2">
            <Clock className="h-4 w-4" /> Refresh
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <Card key={m.label}>
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{m.label}</span>
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <p className="text-2xl font-bold">{m.value}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="clients" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="clients" className="gap-1.5">
              <GraduationCap className="h-4 w-4" /> Clients
            </TabsTrigger>
            <TabsTrigger value="leads" className="gap-1.5">
              <Users className="h-4 w-4" /> Leads
            </TabsTrigger>
            <TabsTrigger value="sales" className="gap-1.5">
              <TrendingUp className="h-4 w-4" /> Sales
            </TabsTrigger>
            <TabsTrigger value="access" className="gap-1.5">
              <Shield className="h-4 w-4" /> Access
            </TabsTrigger>
          </TabsList>

          {/* Coaching Clients Tab */}
          <TabsContent value="clients" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Coaching Clients</CardTitle>
              </CardHeader>
              <CardContent>
                {clients.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No coaching clients enrolled yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Client</TableHead>
                          <TableHead>Program</TableHead>
                          <TableHead>Session</TableHead>
                          <TableHead>Progress</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Enrolled</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {clients.map((client) => {
                          const pct = client.totalTasks > 0 ? Math.round((client.completedTasks / client.totalTasks) * 100) : 0;
                          return (
                            <TableRow key={client.id}>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{client.client_name || "—"}</p>
                                  <p className="text-xs text-muted-foreground">{client.client_email}</p>
                                </div>
                              </TableCell>
                              <TableCell className="text-sm">{client.program_title}</TableCell>
                              <TableCell>
                                <Badge variant="outline" className="text-xs">
                                  Session {client.current_session}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2 min-w-[120px]">
                                  <Progress value={pct} className="h-2 flex-1" />
                                  <span className="text-xs text-muted-foreground w-12 text-right">
                                    {client.completedTasks}/{client.totalTasks}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant={client.status === "active" ? "default" : "secondary"}>
                                  {client.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {client.enrolled_at ? format(new Date(client.enrolled_at), "MMM d, yyyy") : "—"}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Leads Tab */}
          <TabsContent value="leads" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Leads</CardTitle>
              </CardHeader>
              <CardContent>
                {leads.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No leads yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Source</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {leads.slice(0, 25).map((lead: any) => (
                          <TableRow key={lead.id}>
                            <TableCell className="font-medium">
                              {[lead.first_name, lead.last_name].filter(Boolean).join(" ") || "—"}
                            </TableCell>
                            <TableCell className="text-sm">{lead.email || "—"}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">{lead.source || "direct"}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={lead.status === "converted" ? "default" : "secondary"} className="text-xs">
                                {lead.status || "new"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {lead.created_at ? format(new Date(lead.created_at), "MMM d") : "—"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sales Tab */}
          <TabsContent value="sales" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-emerald-500" /> Revenue Pipeline
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <span className="text-sm text-muted-foreground">Active Coaching Enrollments</span>
                    <span className="font-semibold">{clients.filter(c => c.status === "active").length}</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <span className="text-sm text-muted-foreground">Consulting Clients</span>
                    <span className="font-semibold">{salesData.activeClients - clients.filter(c => c.status === "active").length}</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <span className="text-sm text-muted-foreground">Leads in Pipeline</span>
                    <span className="font-semibold">{salesData.totalLeads}</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-sm text-muted-foreground">Homework Completion Rate</span>
                    <span className="font-semibold text-primary">{salesData.completionRate}%</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" /> Session Tracking
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {clients.map((client) => {
                    const pct = client.totalTasks > 0 ? Math.round((client.completedTasks / client.totalTasks) * 100) : 0;
                    return (
                      <div key={client.id} className="p-3 rounded-lg border border-border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">{client.client_name || "Unknown"}</span>
                          <Badge variant="outline" className="text-xs">Session {client.current_session}</Badge>
                        </div>
                        <Progress value={pct} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-1">{pct}% homework complete</p>
                      </div>
                    );
                  })}
                  {clients.length === 0 && (
                    <p className="text-muted-foreground text-center py-4 text-sm">No active sessions</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Admin Access Tab */}
          <TabsContent value="access" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" /> Admin Master Access
                  </CardTitle>
                  <Dialog open={accessDialogOpen} onOpenChange={setAccessDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="gap-2">
                        <Plus className="h-4 w-4" /> Grant Access
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Grant Admin Master Access</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                          Enter the User ID of the person you want to grant admin access to. They must already have a FocusOS account.
                        </p>
                        <div>
                          <Label>User ID</Label>
                          <Input
                            value={newAdminEmail}
                            onChange={(e) => setNewAdminEmail(e.target.value)}
                            placeholder="e.g. a1b2c3d4-e5f6-..."
                          />
                        </div>
                        <Button
                          onClick={() => grantAdminById(newAdminEmail)}
                          disabled={grantingAccess || !newAdminEmail}
                          className="w-full"
                        >
                          {grantingAccess ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                          Grant Admin Access
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User ID</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Granted</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {admins.map((admin) => (
                      <TableRow key={admin.id}>
                        <TableCell className="font-mono text-xs">
                          {admin.user_id === user?.id ? (
                            <span className="flex items-center gap-2">
                              {admin.user_id.slice(0, 8)}...
                              <Badge variant="default" className="text-xs">You</Badge>
                            </span>
                          ) : (
                            <span>{admin.user_id.slice(0, 8)}...</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="default" className="bg-primary">
                            {admin.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {admin.created_at ? format(new Date(admin.created_at), "MMM d, yyyy") : "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          {admin.user_id !== user?.id && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => revokeAdmin(admin.id, admin.user_id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <p className="text-xs text-muted-foreground mt-4">
                  Only you can grant or revoke admin access. Admins can view all data across the platform.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
