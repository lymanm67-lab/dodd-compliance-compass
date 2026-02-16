import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

export interface YouTubeConnection {
  connected: boolean;
  channel_id?: string;
  channel_title?: string;
}

export function useYouTubeUpload() {
  const { user } = useAuth();
  const [connection, setConnection] = useState<YouTubeConnection>({ connected: false });
  const [connecting, setConnecting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [checkingConnection, setCheckingConnection] = useState(false);

  const checkConnection = useCallback(async () => {
    if (!user) return;
    setCheckingConnection(true);
    try {
      const { data, error } = await supabase.functions.invoke("youtube-auth", {
        body: { action: "check_connection" },
      });
      if (!error && data) {
        setConnection(data);
      }
    } catch (err) {
      console.error("Check YouTube connection error:", err);
    } finally {
      setCheckingConnection(false);
    }
  }, [user]);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  // Listen for OAuth callback messages
  useEffect(() => {
    const handler = async (event: MessageEvent) => {
      if (event.data?.type === "youtube-oauth-callback" && event.data?.code) {
        setConnecting(true);
        try {
          const { data, error } = await supabase.functions.invoke("youtube-auth", {
            body: {
              action: "exchange_code",
              code: event.data.code,
              redirect_uri: `${window.location.origin}/youtube-callback`,
            },
          });
          if (error) throw error;
          if (data.error) {
            toast({ title: "YouTube Connection Failed", description: data.error, variant: "destructive" });
          } else {
            toast({ title: "YouTube Connected! 🎬", description: `Connected to ${data.channel_title || "your channel"}` });
            setConnection({
              connected: true,
              channel_id: data.channel_id,
              channel_title: data.channel_title,
            });
          }
        } catch (err: any) {
          console.error("OAuth exchange error:", err);
          toast({ title: "Connection Failed", description: "Could not connect YouTube account.", variant: "destructive" });
        } finally {
          setConnecting(false);
        }
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const connectYouTube = useCallback(async () => {
    if (!user) return;
    setConnecting(true);
    try {
      const redirectUri = `${window.location.origin}/youtube-callback`;
      const { data, error } = await supabase.functions.invoke("youtube-auth", {
        body: { action: "get_auth_url", redirect_uri: redirectUri },
      });
      if (error) throw error;
      if (data.url) {
        // Open OAuth popup
        const popup = window.open(data.url, "youtube-oauth", "width=600,height=700,scrollbars=yes");
        if (!popup) {
          toast({ title: "Popup Blocked", description: "Please allow popups for YouTube authorization.", variant: "destructive" });
        }
      }
    } catch (err: any) {
      console.error("YouTube connect error:", err);
      toast({ title: "Connection Failed", description: "Could not start YouTube authorization.", variant: "destructive" });
    } finally {
      setConnecting(false);
    }
  }, [user]);

  const disconnectYouTube = useCallback(async () => {
    if (!user) return;
    try {
      await supabase.functions.invoke("youtube-auth", {
        body: { action: "disconnect" },
      });
      setConnection({ connected: false });
      toast({ title: "YouTube Disconnected" });
    } catch (err) {
      console.error("Disconnect error:", err);
    }
  }, [user]);

  const uploadToYouTube = useCallback(async (params: {
    video_url: string;
    title: string;
    description?: string;
    privacy_status?: "private" | "unlisted" | "public";
    tags?: string[];
    video_request_id?: string;
    playlist_name?: string;
  }) => {
    if (!user) return null;
    setUploading(true);
    try {
      const { data, error } = await supabase.functions.invoke("youtube-upload", {
        body: params,
      });
      if (error) throw error;
      if (data.error) {
        toast({ title: "Upload Failed", description: data.error, variant: "destructive" });
        return null;
      }
      toast({
        title: "Uploaded to YouTube! 🎉",
        description: `Video is now ${params.privacy_status || "private"} on YouTube.`,
      });
      return data;
    } catch (err: any) {
      console.error("YouTube upload error:", err);
      toast({ title: "Upload Failed", description: "Could not upload to YouTube.", variant: "destructive" });
      return null;
    } finally {
      setUploading(false);
    }
  }, [user]);

  return {
    connection,
    connecting,
    uploading,
    checkingConnection,
    connectYouTube,
    disconnectYouTube,
    uploadToYouTube,
    checkConnection,
  };
}
