import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";

function generateShareCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function usePageShareBroadcast() {
  const { user } = useAuth();
  const location = useLocation();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [shareCode, setShareCode] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const lastPathRef = useRef<string>("");

  // Update current path when presenter navigates
  useEffect(() => {
    if (!isActive || !sessionId) return;
    const currentPath = location.pathname + location.search + location.hash;
    if (currentPath === lastPathRef.current) return;
    lastPathRef.current = currentPath;

    supabase
      .from("page_share_sessions")
      .update({ current_path: currentPath })
      .eq("id", sessionId)
      .then(({ error }) => {
        if (error) console.error("Failed to update broadcast path:", error);
      });
  }, [location.pathname, location.search, location.hash, isActive, sessionId]);

  const startBroadcast = useCallback(async () => {
    if (!user) {
      toast.error("You must be signed in to start a broadcast.");
      return null;
    }

    const code = generateShareCode();
    const currentPath = location.pathname + location.search + location.hash;

    const { data, error } = await supabase
      .from("page_share_sessions")
      .insert({
        share_code: code,
        presenter_user_id: user.id,
        current_path: currentPath,
        is_active: true,
      })
      .select("id, share_code")
      .single();

    if (error) {
      toast.error("Failed to start broadcast session.");
      console.error(error);
      return null;
    }

    setSessionId(data.id);
    setShareCode(data.share_code);
    setIsActive(true);
    lastPathRef.current = currentPath;
    toast.success(`Broadcast started! Code: ${data.share_code}`);
    return data.share_code;
  }, [user, location]);

  const stopBroadcast = useCallback(async () => {
    if (!sessionId) return;

    await supabase
      .from("page_share_sessions")
      .update({ is_active: false })
      .eq("id", sessionId);

    setSessionId(null);
    setShareCode(null);
    setIsActive(false);
    lastPathRef.current = "";
    toast.info("Broadcast ended.");
  }, [sessionId]);

  return { isActive, shareCode, startBroadcast, stopBroadcast };
}

export function usePageShareAudience(code: string | null) {
  const [currentPath, setCurrentPath] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (!code) return;
    const normalizedCode = code.trim().toUpperCase();

    // Fetch initial session
    supabase
      .from("page_share_sessions")
      .select("id, current_path, is_active")
      .eq("share_code", normalizedCode)
      .eq("is_active", true)
      .maybeSingle()
      .then(({ data, error: fetchError }) => {
        if (fetchError || !data) {
          setError("Session not found or has ended.");
          setIsConnected(false);
          return;
        }
        setSessionId(data.id);
        setCurrentPath(data.current_path);
        setIsConnected(true);
        setError(null);
      });
  }, [code]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!sessionId) return;

    const channel = supabase
      .channel(`page-share-${sessionId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "page_share_sessions",
          filter: `id=eq.${sessionId}`,
        },
        (payload) => {
          const updated = payload.new as any;
          if (!updated.is_active) {
            setIsConnected(false);
            setError("The presenter ended the session.");
            return;
          }
          setCurrentPath(updated.current_path);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId]);

  return { currentPath, isConnected, error };
}
