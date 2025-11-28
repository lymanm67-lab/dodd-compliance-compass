import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

export interface Team {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  email: string;
  name: string;
  role: "owner" | "admin" | "member" | "viewer";
  status: "pending" | "active" | "inactive";
  joined_at: string | null;
  created_at: string;
}

export interface TeamInvitation {
  id: string;
  team_id: string;
  email: string;
  role: string;
  invited_by: string;
  expires_at: string;
  created_at: string;
}

export function useTeams() {
  const { user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [currentTeam, setCurrentTeam] = useState<Team | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch user's teams
  const fetchTeams = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("teams")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTeams(data || []);
      
      // Set first team as current if none selected
      if (data && data.length > 0 && !currentTeam) {
        setCurrentTeam(data[0]);
      }
    } catch (error: any) {
      console.error("Error fetching teams:", error);
    }
  }, [user, currentTeam]);

  // Fetch team members
  const fetchMembers = useCallback(async () => {
    if (!currentTeam) return;

    try {
      const { data, error } = await supabase
        .from("team_members")
        .select("*")
        .eq("team_id", currentTeam.id)
        .order("created_at", { ascending: true });

      if (error) throw error;
      setMembers((data || []) as TeamMember[]);
    } catch (error: any) {
      console.error("Error fetching members:", error);
    }
  }, [currentTeam]);

  // Fetch team invitations
  const fetchInvitations = useCallback(async () => {
    if (!currentTeam) return;

    try {
      const { data, error } = await supabase
        .from("team_invitations")
        .select("*")
        .eq("team_id", currentTeam.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setInvitations(data || []);
    } catch (error: any) {
      console.error("Error fetching invitations:", error);
    }
  }, [currentTeam]);

  // Create a new team
  const createTeam = async (name: string, description?: string) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to create a team.",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data, error } = await supabase
        .from("teams")
        .insert({
          name,
          description: description || null,
          owner_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      // Add owner as team member
      await supabase.from("team_members").insert({
        team_id: data.id,
        user_id: user.id,
        email: user.email || "",
        name: user.email?.split("@")[0] || "Owner",
        role: "owner",
        status: "active",
        joined_at: new Date().toISOString(),
      });

      setTeams((prev) => [data, ...prev]);
      setCurrentTeam(data);
      
      toast({
        title: "Team Created",
        description: `"${name}" has been created successfully.`,
      });

      return data;
    } catch (error: any) {
      console.error("Error creating team:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create team.",
        variant: "destructive",
      });
      return null;
    }
  };

  // Invite a member
  const inviteMember = async (email: string, role: "admin" | "member" | "viewer") => {
    if (!user || !currentTeam) {
      toast({
        title: "Error",
        description: "No team selected.",
        variant: "destructive",
      });
      return false;
    }

    try {
      // Check if already invited
      const existing = [...members, ...invitations].find(
        (m) => m.email.toLowerCase() === email.toLowerCase()
      );

      if (existing) {
        toast({
          title: "Already Invited",
          description: "This email has already been invited to the team.",
          variant: "destructive",
        });
        return false;
      }

      // Add as team member with pending status
      const { data, error } = await supabase
        .from("team_members")
        .insert({
          team_id: currentTeam.id,
          user_id: crypto.randomUUID(), // Placeholder until they accept
          email,
          name: email.split("@")[0],
          role,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      setMembers((prev) => [...prev, data as TeamMember]);

      toast({
        title: "Invitation Sent",
        description: `Invitation sent to ${email}.`,
      });

      return true;
    } catch (error: any) {
      console.error("Error inviting member:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send invitation.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Update member role
  const updateMemberRole = async (memberId: string, newRole: "admin" | "member" | "viewer") => {
    if (!currentTeam) return false;

    try {
      const { error } = await supabase
        .from("team_members")
        .update({ role: newRole })
        .eq("id", memberId);

      if (error) throw error;

      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m))
      );

      toast({
        title: "Role Updated",
        description: "Team member role has been updated.",
      });

      return true;
    } catch (error: any) {
      console.error("Error updating role:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update role.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Remove member
  const removeMember = async (memberId: string) => {
    if (!currentTeam) return false;

    try {
      const { error } = await supabase
        .from("team_members")
        .delete()
        .eq("id", memberId);

      if (error) throw error;

      setMembers((prev) => prev.filter((m) => m.id !== memberId));

      toast({
        title: "Member Removed",
        description: "Team member has been removed.",
      });

      return true;
    } catch (error: any) {
      console.error("Error removing member:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to remove member.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Delete team
  const deleteTeam = async (teamId: string) => {
    try {
      const { error } = await supabase.from("teams").delete().eq("id", teamId);

      if (error) throw error;

      setTeams((prev) => prev.filter((t) => t.id !== teamId));
      if (currentTeam?.id === teamId) {
        setCurrentTeam(teams.find((t) => t.id !== teamId) || null);
      }

      toast({
        title: "Team Deleted",
        description: "Team has been deleted.",
      });

      return true;
    } catch (error: any) {
      console.error("Error deleting team:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete team.",
        variant: "destructive",
      });
      return false;
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchTeams().finally(() => setLoading(false));
  }, [fetchTeams]);

  useEffect(() => {
    if (currentTeam) {
      fetchMembers();
      fetchInvitations();
    }
  }, [currentTeam, fetchMembers, fetchInvitations]);

  return {
    teams,
    currentTeam,
    setCurrentTeam,
    members,
    invitations,
    loading,
    createTeam,
    inviteMember,
    updateMemberRole,
    removeMember,
    deleteTeam,
    refresh: () => {
      fetchTeams();
      fetchMembers();
      fetchInvitations();
    },
  };
}
