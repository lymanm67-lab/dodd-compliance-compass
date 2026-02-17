import { useState, useCallback, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

export type VideoApp = "compass" | "focusos";
export type VideoProvider = "replicate" | "runway" | "shotstack" | "puter";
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
  parent_request_id: string | null;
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
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollingJobIdRef = useRef<string | null>(null);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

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
          toast({ title: data.error, description: data.message || "Please try again.", variant: "destructive" });
          return null;
        }
        toast({ title: "Script Generated! ✍️", description: "Review and edit your script below." });
        return data as ScriptResult;
      } catch (err: any) {
        console.error("Script generation error:", err);
        toast({ title: "Script Generation Failed", description: "Please try again.", variant: "destructive" });
        return null;
      } finally {
        setGenerating(false);
      }
    },
    []
  );

  const startAutoPolling = useCallback((jobId: string) => {
    // Stop any existing polling
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }
    pollingJobIdRef.current = jobId;
    setPolling(true);
    
    toast({ title: "Processing Video... ⏳", description: "Auto-checking status every 15 seconds." });

    const poll = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("video-poll", {
          body: { job_id: jobId },
        });
        if (error) throw error;
        
        if (data.status === "completed") {
          toast({ title: "Video Ready! 🎉", description: "Your video has been generated successfully." });
          if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
          pollingJobIdRef.current = null;
          setPolling(false);
          await fetchRequests();
        } else if (data.status === "failed") {
          toast({ title: "Video Failed", description: "Generation failed. Please try again.", variant: "destructive" });
          if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
          pollingJobIdRef.current = null;
          setPolling(false);
          await fetchRequests();
        }
        // If still queued/running, keep polling
      } catch (err) {
        console.error("Auto-poll error:", err);
      }
    };

    // Poll immediately, then every 15 seconds
    poll();
    pollingIntervalRef.current = setInterval(poll, 15000);
  }, [fetchRequests]);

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
      provider?: VideoProvider;
      model_id?: string;
      parent_request_id?: string;
      image_url?: string;
      image_storage_path?: string;
    }) => {
      // ── Puter (Wan AI) — client-side generation ──
      if (params.provider === "puter") {
        try {
          if (typeof puter === "undefined") {
            toast({ title: "Puter.js not loaded", description: "Please refresh the page and try again.", variant: "destructive" });
            return null;
          }

          toast({ title: "Generating with Wan AI... 🎬", description: "This may take 1-3 minutes. Please wait." });

          let videoElement: HTMLVideoElement;
          if (params.image_url) {
            videoElement = await puter.ai.img2vid(params.image_url, params.script, {
              model: "Wan-AI/Wan2.2-I2V-A14B",
            });
          } else {
            videoElement = await puter.ai.txt2vid(params.script, {
              model: "Wan-AI/Wan2.2-T2V-A14B",
            });
          }

          // Extract video blob from the HTMLVideoElement
          const videoSrc = videoElement.src;
          const response = await fetch(videoSrc);
          const videoBlob = await response.blob();
          const videoBuffer = await videoBlob.arrayBuffer();

          // Create video_request record
          const { data: videoRequest, error: reqError } = await supabase
            .from("video_requests" as any)
            .insert({
              user_id: user!.id,
              app: params.app,
              template: params.template,
              title: params.title,
              script: params.script,
              scene_plan: params.scene_plan || null,
              duration_seconds: params.duration_seconds || 60,
              aspect_ratio: params.aspect_ratio || "16:9",
              tone: params.tone || null,
              audience: params.audience || null,
              cta: params.cta || null,
              notes: params.notes || null,
              status: "completed",
              version: 1,
              parent_request_id: params.parent_request_id || null,
            })
            .select()
            .single();

          if (reqError) throw reqError;

          // Upload to storage
          const storagePath = `${user!.id}/puter/${(videoRequest as any).id}.mp4`;
          const { error: uploadError } = await supabase.storage
            .from("video-assets")
            .upload(storagePath, videoBuffer, { contentType: "video/mp4", upsert: true });

          if (uploadError) throw uploadError;

          // Update request with output path
          await supabase
            .from("video_requests" as any)
            .update({ output_url: storagePath })
            .eq("id", (videoRequest as any).id);

          // Create completed job record
          await supabase
            .from("video_jobs" as any)
            .insert({
              request_id: (videoRequest as any).id,
              user_id: user!.id,
              provider: "puter",
              provider_task_id: `puter-${Date.now()}`,
              status: "completed",
              completed_at: new Date().toISOString(),
              video_storage_path: storagePath,
              video_url: storagePath,
              metadata: { model: params.image_url ? "Wan-AI/Wan2.2-I2V-A14B" : "Wan-AI/Wan2.2-T2V-A14B", mode: params.image_url ? "image_to_video" : "text_to_video" },
            });

          toast({ title: "Video Ready! 🎉", description: "Generated with Wan AI (free & unlimited)." });
          await fetchRequests();
          return { success: true, video_request_id: (videoRequest as any).id, provider: "puter", status: "completed" };
        } catch (err: any) {
          console.error("Puter generation error:", err);
          toast({ title: "Wan AI Generation Failed", description: err.message || "Please try again.", variant: "destructive" });
          return null;
        }
      }

      // ── Other providers — edge function flow ──
      try {
        const { data, error } = await supabase.functions.invoke("video-generate", {
          body: params,
        });
        if (error) throw error;
        if (data.error) {
          toast({ title: data.error, description: data.message || "Please try again.", variant: "destructive" });
          return null;
        }
        toast({ title: "Video Queued! 🎬", description: `Using ${params.provider || "shotstack"} provider.` });
        await fetchRequests();

        // Start auto-polling if we got a job_id
        if (data.job_id) {
          startAutoPolling(data.job_id);
        }

        return data;
      } catch (err: any) {
        console.error("Video generation error:", err);
        toast({ title: "Video Generation Failed", description: "Please try again.", variant: "destructive" });
        return null;
      }
    },
    [fetchRequests, user, startAutoPolling]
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

  const generateTranscript = useCallback(
    async (videoRequestId: string) => {
      try {
        const { data, error } = await supabase.functions.invoke("generate-transcript", {
          body: { video_request_id: videoRequestId },
        });
        if (error) throw error;
        if (data.error) {
          toast({ title: "Transcript Error", description: data.error, variant: "destructive" });
          return null;
        }
        toast({ title: "Captions Generated! 📝" });
        await fetchRequests();
        return data;
      } catch (err) {
        console.error("Transcript error:", err);
        toast({ title: "Transcript Failed", description: "Please try again.", variant: "destructive" });
        return null;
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

  const deleteRequest = useCallback(async (requestId: string) => {
    try {
      // Delete associated audit log entries first
      await supabase
        .from("video_audit_log" as any)
        .delete()
        .eq("request_id", requestId);

      // Delete associated jobs
      await supabase
        .from("video_jobs" as any)
        .delete()
        .eq("request_id", requestId);

      // Delete the request
      const { error } = await supabase
        .from("video_requests" as any)
        .delete()
        .eq("id", requestId);

      if (error) throw error;
      toast({ title: "Video Deleted", description: "The video has been removed from your library." });
      await fetchRequests();
    } catch (err) {
      console.error("Delete error:", err);
      toast({ title: "Delete Failed", description: "Could not delete the video.", variant: "destructive" });
    }
  }, [fetchRequests]);

  return {
    requests,
    loading,
    generating,
    polling,
    fetchRequests,
    generateScript,
    submitVideoRequest,
    pollJob,
    generateTranscript,
    getSignedUrl,
    deleteRequest,
  };
}
