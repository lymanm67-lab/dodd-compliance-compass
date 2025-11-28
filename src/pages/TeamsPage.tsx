import { useState } from "react";
import { Layout } from "@/components/Layout";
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
  MoreVertical
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "member" | "viewer";
  status: "active" | "pending" | "inactive";
  joinedAt: string;
  complianceScore: number;
  tasksCompleted: number;
}

const mockMembers: TeamMember[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah@agency.com",
    role: "owner",
    status: "active",
    joinedAt: "2024-01-15",
    complianceScore: 92,
    tasksCompleted: 45
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "michael@agency.com",
    role: "admin",
    status: "active",
    joinedAt: "2024-02-20",
    complianceScore: 88,
    tasksCompleted: 38
  },
  {
    id: "3",
    name: "Emily Davis",
    email: "emily@agency.com",
    role: "member",
    status: "active",
    joinedAt: "2024-03-10",
    complianceScore: 75,
    tasksCompleted: 22
  },
  {
    id: "4",
    name: "James Wilson",
    email: "james@agency.com",
    role: "member",
    status: "pending",
    joinedAt: "2024-11-25",
    complianceScore: 0,
    tasksCompleted: 0
  }
];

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
  const [members, setMembers] = useState<TeamMember[]>(mockMembers);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member" | "viewer">("member");
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  const teamStats = {
    totalMembers: members.length,
    activeMembers: members.filter(m => m.status === "active").length,
    pendingInvites: members.filter(m => m.status === "pending").length,
    avgComplianceScore: Math.round(
      members.filter(m => m.status === "active").reduce((sum, m) => sum + m.complianceScore, 0) / 
      members.filter(m => m.status === "active").length
    ) || 0
  };

  const handleInvite = () => {
    if (!inviteEmail) {
      toast.error("Please enter an email address");
      return;
    }

    const newMember: TeamMember = {
      id: Date.now().toString(),
      name: inviteEmail.split("@")[0],
      email: inviteEmail,
      role: inviteRole,
      status: "pending",
      joinedAt: new Date().toISOString().split("T")[0],
      complianceScore: 0,
      tasksCompleted: 0
    };

    setMembers([...members, newMember]);
    setInviteEmail("");
    setInviteDialogOpen(false);
    toast.success(`Invitation sent to ${inviteEmail}`);
  };

  const handleCopyInviteLink = () => {
    const inviteLink = `${window.location.origin}/join?team=focused-driven`;
    navigator.clipboard.writeText(inviteLink);
    toast.success("Invite link copied to clipboard!");
  };

  const handleRemoveMember = (id: string) => {
    setMembers(members.filter(m => m.id !== id));
    toast.success("Team member removed");
  };

  const handleChangeRole = (id: string, newRole: TeamMember["role"]) => {
    setMembers(members.map(m => 
      m.id === id ? { ...m, role: newRole } : m
    ));
    toast.success("Role updated successfully");
  };

  return (
    <Layout>
      <div className="container py-8 px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Team Management</h1>
            <p className="text-muted-foreground mt-1">
              Collaborate with your team and track compliance progress together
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
                            <p className="text-lg font-semibold text-foreground">{member.complianceScore}%</p>
                            <p className="text-xs text-muted-foreground">Compliance</p>
                          </div>
                          <div className="text-center">
                            <p className="text-lg font-semibold text-foreground">{member.tasksCompleted}</p>
                            <p className="text-xs text-muted-foreground">Tasks</p>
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
                <CardTitle>Team Compliance Progress</CardTitle>
                <CardDescription>Track how your team is performing across compliance areas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {members.filter(m => m.status === "active").map((member) => (
                  <div key={member.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {member.name.split(" ").map(n => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground">{member.name}</span>
                      </div>
                      <span className="text-sm font-semibold text-foreground">{member.complianceScore}%</span>
                    </div>
                    <Progress value={member.complianceScore} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Top Performers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {members
                      .filter(m => m.status === "active")
                      .sort((a, b) => b.complianceScore - a.complianceScore)
                      .slice(0, 3)
                      .map((member, index) => (
                        <div key={member.id} className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-sm font-bold text-accent">
                            {index + 1}
                          </span>
                          <span className="flex-1 text-foreground">{member.name}</span>
                          <span className="text-sm font-semibold text-accent">{member.complianceScore}%</span>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Needs Attention</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {members
                      .filter(m => m.status === "active" && m.complianceScore < 80)
                      .map((member) => (
                        <div key={member.id} className="flex items-center gap-3">
                          <AlertCircle className="w-5 h-5 text-traffic-yellow" />
                          <span className="flex-1 text-foreground">{member.name}</span>
                          <span className="text-sm font-semibold text-traffic-yellow">{member.complianceScore}%</span>
                        </div>
                      ))}
                    {members.filter(m => m.status === "active" && m.complianceScore < 80).length === 0 && (
                      <p className="text-muted-foreground text-sm">All team members are performing well!</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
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
