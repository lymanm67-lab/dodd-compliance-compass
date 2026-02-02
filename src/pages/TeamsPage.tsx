import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Users,
  UserPlus,
  Mail,
  Shield,
  Crown,
  Settings,
  BarChart3,
  CheckCircle2,
  Clock,
  AlertCircle,
  Copy,
  Link2,
  Trash2,
  MoreVertical,
  Loader2,
  Plus
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTeams } from "@/hooks/useTeams";
import { useTeamSeats } from "@/hooks/useTeamSeats";
import { useAuth } from "@/hooks/useAuth";
import { useDemo, demoTeamMembers, demoTeam } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { SeatLimitBanner } from "@/components/teams/SeatLimitBanner";

const roleIcons = {
  owner: Crown,
  admin: Shield,
  member: Users,
  viewer: Users
};

const roleColors = {
  owner: "bg-accent text-accent-foreground",
  admin: "bg-primary text-primary-foreground",
  member: "bg-secondary text-secondary-foreground",
  viewer: "bg-muted text-muted-foreground"
};

export default function TeamsPage() {
  const { user } = useAuth();
  const { isDemoMode, demoDataCleared } = useDemo();
  const { settings } = useDemoSettings();
  const { 
    teams, 
    currentTeam,
    setCurrentTeam,
    members: realMembers, 
    loading, 
    createTeam, 
    inviteMember,
    updateMemberRole, 
    removeMember,
    refresh
  } = useTeams();
  
  // Use demo data when in demo mode and not cleared
  const shouldUseDemoData = isDemoMode && !demoDataCleared && realMembers.length === 0;
  const members = shouldUseDemoData ? demoTeamMembers.map(m => ({
    ...m,
    user_id: m.id,
    team_id: demoTeam.id,
    created_at: m.joined_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  })) : realMembers;
  
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member" | "viewer">("member");
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [createTeamDialogOpen, setCreateTeamDialogOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");

  // Seat management
  const { 
    seatStatus, 
    isEligibleTier, 
    loading: seatLoading, 
    purchaseAdditionalSeats 
  } = useTeamSeats(members.length);

  const isOwner = shouldUseDemoData ? true : currentTeam?.owner_id === user?.id;

  const teamStats = {
    totalMembers: members.length,
    activeMembers: members.filter(m => m.status === "active").length,
    pendingInvites: members.filter(m => m.status === "pending").length,
    avgComplianceScore: 0
  };

  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) {
      toast.error("Please enter a team name");
      return;
    }
    await createTeam(newTeamName.trim());
    setNewTeamName("");
    setCreateTeamDialogOpen(false);
  };

  const handleInvite = async () => {
    if (!inviteEmail || !currentTeam) {
      toast.error("Please enter an email address");
      return;
    }

    // Check seat limit before inviting
    if (isEligibleTier && seatStatus.isAtLimit) {
      toast.error("You've reached your seat limit. Please purchase additional seats to invite more members.");
      setInviteDialogOpen(false);
      return;
    }

    await inviteMember(inviteEmail, inviteRole);
    setInviteEmail("");
    setInviteDialogOpen(false);
  };

  const handleCopyInviteLink = () => {
    const inviteLink = `${window.location.origin}/join?team=${currentTeam?.id}`;
    navigator.clipboard.writeText(inviteLink);
    toast.success("Invite link copied to clipboard!");
  };

  const handleRemoveMember = async (id: string) => {
    if (confirm("Remove this team member?")) {
      await removeMember(id);
    }
  };

  const handleChangeRole = async (id: string, newRole: "admin" | "member" | "viewer") => {
    await updateMemberRole(id, newRole);
  };

  if (!user && !isDemoMode) {
    return (
      <Layout>
        <div className="container py-8 px-4 text-center">
          <Card className="max-w-md mx-auto">
            <CardContent className="py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Sign In Required</h2>
              <p className="text-muted-foreground mb-4">
                Please sign in to access team management features.
              </p>
              <Button asChild>
                <a href="/auth">Sign In</a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  if (loading && !isDemoMode) {
    return (
      <Layout>
        <div className="container py-8 px-4 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <PageSEOConfig page="teams" />
      <div className="container py-8 px-4">
        {/* Demo Data Indicator */}
        <DemoDataIndicator 
          show={isDemoMode} 
          label="Viewing sample team data"
          clearedLabel="Demo mode active — Load sample team to explore"
          className="mb-6"
        />

        {/* Seat Limit Banner */}
        <SeatLimitBanner
          seatStatus={seatStatus}
          isEligibleTier={isEligibleTier}
          loading={seatLoading}
          onPurchaseSeats={purchaseAdditionalSeats}
        />
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">Team Management</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Collaborate with your team
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCopyInviteLink} className="gap-2">
              <Link2 className="h-4 w-4" />
              Copy Invite Link
            </Button>
            <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <UserPlus className="h-4 w-4" />
                  Invite Member
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite Team Member</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="colleague@agency.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as typeof inviteRole)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin - Full access</SelectItem>
                        <SelectItem value="member">Member - Can edit</SelectItem>
                        <SelectItem value="viewer">Viewer - Read only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleInvite} className="gap-2">
                    <Mail className="h-4 w-4" />
                    Send Invitation
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{teamStats.totalMembers}</p>
                  <p className="text-sm text-muted-foreground">Total Members</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-traffic-green/10 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-traffic-green" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{teamStats.activeMembers}</p>
                  <p className="text-sm text-muted-foreground">Active</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-traffic-yellow/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-traffic-yellow" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{teamStats.pendingInvites}</p>
                  <p className="text-sm text-muted-foreground">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{teamStats.avgComplianceScore}%</p>
                  <p className="text-sm text-muted-foreground">Avg Score</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="members" className="space-y-6">
          <TabsList>
            <TabsTrigger value="members" className="gap-2">
              <Users className="h-4 w-4" />
              Members
            </TabsTrigger>
            <TabsTrigger value="progress" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Team Progress
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="space-y-4">
            {members.map((member) => {
              const RoleIcon = roleIcons[member.role];
              return (
                <Card key={member.id}>
                  <CardContent className="py-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {member.name.split(" ").map(n => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground truncate">{member.name}</h3>
                          <Badge className={roleColors[member.role]} variant="secondary">
                            <RoleIcon className="h-3 w-3 mr-1" />
                            {member.role}
                          </Badge>
                          {member.status === "pending" && (
                            <Badge variant="outline" className="text-traffic-yellow border-traffic-yellow">
                              Pending
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{member.email}</p>
                      </div>

                      {member.status === "active" && (
                        <div className="hidden md:flex items-center gap-6">
                          <div className="text-center">
                            <Badge variant="secondary">{member.role}</Badge>
                          </div>
                        </div>
                      )}

                      {member.role !== "owner" && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleChangeRole(member.id, "admin")}>
                              Make Admin
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleChangeRole(member.id, "member")}>
                              Make Member
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleChangeRole(member.id, "viewer")}>
                              Make Viewer
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleRemoveMember(member.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Remove
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>

          <TabsContent value="progress" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>Overview of your team members and their roles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {members.filter(m => m.status === "active").length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No active team members yet.</p>
                ) : (
                  members.filter(m => m.status === "active").map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {member.name.split(" ").map(n => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-foreground">{member.name}</p>
                          <p className="text-sm text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                      <Badge variant="secondary">{member.role}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Pending Invitations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {members.filter(m => m.status === "pending").length === 0 ? (
                    <p className="text-muted-foreground text-sm">No pending invitations.</p>
                  ) : (
                    members.filter(m => m.status === "pending").map((member) => (
                      <div key={member.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <Clock className="w-5 h-5 text-traffic-yellow" />
                        <div className="flex-1">
                          <span className="text-foreground">{member.email}</span>
                          <Badge variant="outline" className="ml-2">{member.role}</Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Team Settings</CardTitle>
                <CardDescription>Configure your team preferences and permissions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Team Name</Label>
                  <Input defaultValue="Focused Driven Agency" />
                </div>
                <div className="space-y-2">
                  <Label>Default Role for New Members</Label>
                  <Select defaultValue="member">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="member">Member</SelectItem>
                      <SelectItem value="viewer">Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button>Save Settings</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
