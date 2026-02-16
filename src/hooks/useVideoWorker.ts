import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

export type VideoApp = "compass" | "sacred";
export type VideoJobStatus = "queued" | "running" | "completed" | "failed" | "cancelled";

export interface VideoRequest {
  id: string;
  user_id: string;
  app: VideoApp;
  template: string;
  title: string;
  script: string;
  scene_plan: any;
  duration_seconds: number;
  aspect_ratio: string;
  tone: string | null;
  audience: string | null;
  cta: string | null;
  notes: string | null;
  status: string;
  output_url: string | null;
  captions_url: string | null;
  transcript: string | null;
  version: number;
  created_at: string;
}

export interface VideoJob {
  id: string;
  video_request_id: string;
  provider: string;
  provider_task_id: string;
  status: VideoJobStatus;
  started_at: string | null;
  completed_at: string | null;
  output_url: string | null;
  error_message: string | null;
}

export interface ScriptResult {
  title: string;
  script: string;
  scene_plan: Array<{
    scene_number: number;
    duration_seconds: number;
    narration: string;
    visual_description: string;
  }>;
  cta: string;
  citations?: string[];
}

export function useVideoWorker() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<VideoRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [polling, setPolling] = useState(false);

  const fetchRequests = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("video_requests" as any)
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRequests((data || []) as unknown as VideoRequest[]);
    } catch (err) {
      console.error("Error fetching video requests:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const generateScript = useCallback(
    async (params: {
      app: VideoApp;
      template: string;
      topic: string;
      audience?: string;
      tone?: string;
      notes?: string;
      content_card_ids?: string[];
      scripture_refs?: string[];
    }): Promise<ScriptResult | null> => {
      setGenerating(true);
      try {
        const { data, error } = await supabase.functions.invoke("generate-video-script", {
          body: params,
        });

        if (error) throw error;
        if (data.error) {
          toast({
            title: data.error,
            description: data.message || "Please try again.",
            variant: "destructive",
          });
          return null;
        }

        toast({ title: "Script Generated! ✍️", description: "Review and edit your script below." });
        return data as ScriptResult;
      } catch (err: any) {
        console.error("Script generation error:", err);
        toast({
          title: "Script Generation Failed",
          description: "Please try again.",
          variant: "destructive",
        });
        return null;
      } finally {
        setGenerating(false);
      }
    },
    []
  );

  const submitVideoRequest = useCallback(
    async (params: {
      app: VideoApp;
      template: string;
      title: string;
      script: string;
      scene_plan?: any;
      duration_seconds?: number;
      aspect_ratio?: string;
      tone?: string;
      audience?: string;
      cta?: string;
      notes?: string;
      content_card_ids?: string[];
      scripture_refs?: string[];
    }) => {
      try {
        const { data, error } = await supabase.functions.invoke("video-generate", {
          body: params,
        });

        if (error) throw error;
        if (data.error) {
          toast({
            title: data.error,
            description: data.message || "Please try again.",
            variant: "destructive",
          });
          return null;
        }

        toast({ title: "Video Queued! 🎬", description: "Your video is being generated." });
        await fetchRequests();
        return data;
      } catch (err: any) {
        console.error("Video generation error:", err);
        toast({
          title: "Video Generation Failed",
          description: "Please try again.",
          variant: "destructive",
        });
        return null;
      }
    },
    [fetchRequests]
  );

  const pollJob = useCallback(
    async (jobId: string) => {
      setPolling(true);
      try {
        const { data, error } = await supabase.functions.invoke("video-poll", {
          body: { job_id: jobId },
        });

        if (error) throw error;
        if (data.status === "completed") {
          toast({ title: "Video Ready! 🎉", description: "Your video has been generated." });
          await fetchRequests();
        }
        return data;
      } catch (err) {
        console.error("Polling error:", err);
        return null;
      } finally {
        setPolling(false);
      }
    },
    [fetchRequests]
  );

  const getSignedUrl = useCallback(async (storagePath: string) => {
    const { data, error } = await supabase.storage
      .from("video-assets")
      .createSignedUrl(storagePath, 3600);

    if (error) {
      console.error("Signed URL error:", error);
      return null;
    }
    return data.signedUrl;
  }, []);

  return {
    requests,
    loading,
    generating,
    polling,
    fetchRequests,
    generateScript,
    submitVideoRequest,
    pollJob,
    getSignedUrl,
  };
}
