import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "./use-toast";

export type ConnectionStatus = "pending" | "accepted" | "declined";

export interface MemberConnection {
  id: string;
  requester_id: string;
  recipient_id: string;
  status: ConnectionStatus;
  message: string | null;
  connected_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConnectionWithCard extends MemberConnection {
  requester_card?: {
    full_name: string;
    title: string | null;
    company: string | null;
  } | null;
  recipient_card?: {
    full_name: string;
    title: string | null;
    company: string | null;
  } | null;
}

export function useMemberConnections() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get all connections for current user
  const { data: connections = [], isLoading, error } = useQuery({
    queryKey: ["memberConnections", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from("member_connections")
        .select("*")
        .or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as MemberConnection[];
    },
    enabled: !!user?.id,
  });

  // Get pending requests received
  const pendingReceived = connections.filter(
    (c) => c.recipient_id === user?.id && c.status === "pending"
  );

  // Get pending requests sent
  const pendingSent = connections.filter(
    (c) => c.requester_id === user?.id && c.status === "pending"
  );

  // Get accepted connections
  const acceptedConnections = connections.filter(
    (c) => c.status === "accepted"
  );

  // Send connection request
  const sendRequest = useMutation({
    mutationFn: async ({ recipientId, message }: { recipientId: string; message?: string }) => {
      if (!user?.id) throw new Error("Not authenticated");
      if (recipientId === user.id) throw new Error("Cannot connect with yourself");

      // Check if connection already exists
      const existingConnection = connections.find(
        (c) =>
          (c.requester_id === user.id && c.recipient_id === recipientId) ||
          (c.requester_id === recipientId && c.recipient_id === user.id)
      );

      if (existingConnection) {
        throw new Error("Connection already exists");
      }

      const { data, error } = await supabase
        .from("member_connections")
        .insert({
          requester_id: user.id,
          recipient_id: recipientId,
          message,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memberConnections", user?.id] });
      toast({
        title: "Request sent",
        description: "Your connection request has been sent.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Accept connection request
  const acceptRequest = useMutation({
    mutationFn: async (connectionId: string) => {
      const { data, error } = await supabase
        .from("member_connections")
        .update({
          status: "accepted" as ConnectionStatus,
          connected_at: new Date().toISOString(),
        })
        .eq("id", connectionId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memberConnections", user?.id] });
      toast({
        title: "Connection accepted",
        description: "You are now connected!",
      });
    },
  });

  // Decline connection request
  const declineRequest = useMutation({
    mutationFn: async (connectionId: string) => {
      const { data, error } = await supabase
        .from("member_connections")
        .update({ status: "declined" as ConnectionStatus })
        .eq("id", connectionId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memberConnections", user?.id] });
      toast({
        title: "Request declined",
        description: "The connection request has been declined.",
      });
    },
  });

  // Remove connection
  const removeConnection = useMutation({
    mutationFn: async (connectionId: string) => {
      const { error } = await supabase
        .from("member_connections")
        .delete()
        .eq("id", connectionId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memberConnections", user?.id] });
      toast({
        title: "Connection removed",
        description: "The connection has been removed.",
      });
    },
  });

  // Check if connected with a specific user
  const isConnectedWith = (otherUserId: string) => {
    return connections.some(
      (c) =>
        c.status === "accepted" &&
        ((c.requester_id === user?.id && c.recipient_id === otherUserId) ||
          (c.requester_id === otherUserId && c.recipient_id === user?.id))
    );
  };

  // Check if there's a pending request with a user
  const hasPendingWith = (otherUserId: string) => {
    return connections.some(
      (c) =>
        c.status === "pending" &&
        ((c.requester_id === user?.id && c.recipient_id === otherUserId) ||
          (c.requester_id === otherUserId && c.recipient_id === user?.id))
    );
  };

  return {
    connections,
    pendingReceived,
    pendingSent,
    acceptedConnections,
    isLoading,
    error,
    sendRequest: sendRequest.mutate,
    acceptRequest: acceptRequest.mutate,
    declineRequest: declineRequest.mutate,
    removeConnection: removeConnection.mutate,
    isConnectedWith,
    hasPendingWith,
    isSending: sendRequest.isPending,
  };
}
