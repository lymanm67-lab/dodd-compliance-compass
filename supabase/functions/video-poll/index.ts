import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// ── Provider polling adapters ──────────────────────────────────────────

interface PollResult {
  status: "queued" | "running" | "completed" | "failed";
  videoUrl?: string;
  progress?: number;
  failure?: string;
  raw?: Record<string, unknown>;
}

async function pollRunway(taskId: string): Promise<PollResult> {
  const RUNWAY_API_KEY = Deno.env.get("RUNWAY_API_KEY");
  if (!RUNWAY_API_KEY) throw new Error("RUNWAY_API_KEY not configured");

  const response = await fetch(`https://api.dev.runwayml.com/v1/tasks/${taskId}`, {
    headers: {
      Authorization: `Bearer ${RUNWAY_API_KEY}`,
      "X-Runway-Version": "2024-11-06",
    },
  });

  if (!response.ok) {
    console.error("Runway poll error:", response.status);
    return { status: "queued" };
  }

  const data = await response.json();
  if (data.status === "SUCCEEDED") {
    return { status: "completed", videoUrl: data.output?.[0], raw: data };
  } else if (data.status === "FAILED" || data.status === "CANCELLED") {
    return { status: "failed", failure: data.failure || "Generation failed", raw: data };
  } else if (data.status === "RUNNING") {
    return { status: "running", progress: data.progress || null, raw: data };
  }
  return { status: "queued", raw: data };
}

async function pollReplicate(taskId: string): Promise<PollResult> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN not configured");

  const response = await fetch(`https://api.replicate.com/v1/predictions/${taskId}`, {
    headers: { Authorization: `Bearer ${REPLICATE_API_TOKEN}` },
  });

  if (!response.ok) {
    console.error("Replicate poll error:", response.status, await response.text());
    return { status: "queued" };
  }

  const data = await response.json();
  console.log("Replicate poll response:", JSON.stringify({ status: data.status, id: data.id }));
  
  if (data.status === "succeeded") {
    const videoUrl = Array.isArray(data.output) ? data.output[0] : data.output;
    return { status: "completed", videoUrl, raw: data };
  } else if (data.status === "failed" || data.status === "canceled") {
    return { status: "failed", failure: data.error || "Generation failed", raw: data };
  } else if (data.status === "processing") {
    return { status: "running", progress: null, raw: data };
  }
  return { status: "queued", raw: data };
}

async function pollInVideo(taskId: string): Promise<PollResult> {
  const INVIDEO_API_KEY = Deno.env.get("INVIDEO_API_KEY");
  if (!INVIDEO_API_KEY) throw new Error("INVIDEO_API_KEY not configured");

  const response = await fetch(`https://api.invideo.io/v1/videos/${taskId}`, {
    headers: { Authorization: `Bearer ${INVIDEO_API_KEY}` },
  });

  if (!response.ok) {
    console.error("InVideo poll error:", response.status);
    return { status: "queued" };
  }

  const data = await response.json();
  console.log("InVideo poll response:", JSON.stringify({ status: data.status, id: data.id }));

  if (data.status === "completed" || data.status === "done") {
    const videoUrl = data.download_url || data.video_url || data.output_url;
    return { status: "completed", videoUrl, raw: data };
  } else if (data.status === "failed" || data.status === "error") {
    return { status: "failed", failure: data.error || "InVideo generation failed", raw: data };
  } else if (data.status === "processing" || data.status === "rendering") {
    return { status: "running", progress: data.progress || null, raw: data };
  }
  return { status: "queued", raw: data };
}

async function pollShotstack(taskId: string): Promise<PollResult> {
  const SHOTSTACK_API_KEY = Deno.env.get("SHOTSTACK_API_KEY");
  if (!SHOTSTACK_API_KEY) throw new Error("SHOTSTACK_API_KEY not configured");

  const shotStackEnv = Deno.env.get("SHOTSTACK_ENV") || "stage";
  const response = await fetch(`https://api.shotstack.io/${shotStackEnv}/render/${taskId}`, {
    headers: { "x-api-key": SHOTSTACK_API_KEY },
  });

  if (!response.ok) {
    console.error("ShotStack poll error:", response.status);
    return { status: "queued" };
  }

  const data = await response.json();
  const renderStatus = data.response?.status;

  if (renderStatus === "done" && data.response?.url) {
    return { status: "completed", videoUrl: data.response.url, raw: data };
  }
  if (renderStatus === "failed") {
    return { status: "failed", failure: data.response?.error || "Render failed", raw: data };
  }
  return { status: renderStatus === "rendering" ? "running" : "queued", progress: renderStatus === "rendering" ? 0.5 : 0.2, raw: data };
}

// ── Main handler ──────────────────────────────────────────────────────

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { job_id } = await req.json();
    if (!job_id) {
      return new Response(JSON.stringify({ error: "job_id is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Polling job:", job_id, "for user:", user.id);

    // Get job - verify ownership
    const { data: job, error: jobError } = await supabase
      .from("video_jobs")
      .select("*")
      .eq("id", job_id)
      .eq("user_id", user.id)
      .single();

    if (jobError || !job) {
      console.error("Job lookup error:", jobError, "job_id:", job_id);
      return new Response(JSON.stringify({ error: "Job not found" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (job.status === "completed" || job.status === "failed") {
      return new Response(
        JSON.stringify({ status: job.status, job }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Poll the correct provider
    const provider = (job as any).provider || "replicate";
    let pollResult: PollResult;
    if (provider === "invideo") {
      pollResult = await pollInVideo((job as any).provider_task_id);
    } else if (provider === "shotstack") {
      pollResult = await pollShotstack((job as any).provider_task_id);
    } else if (provider === "replicate") {
      pollResult = await pollReplicate((job as any).provider_task_id);
    } else {
      pollResult = await pollRunway((job as any).provider_task_id);
    }

    console.log("Poll result:", JSON.stringify(pollResult));

    // Handle completed
    if (pollResult.status === "completed" && pollResult.videoUrl) {
      try {
        const videoResponse = await fetch(pollResult.videoUrl);
        const videoBlob = await videoResponse.blob();
        const videoBuffer = await videoBlob.arrayBuffer();
        const storagePath = `${user.id}/${(job as any).request_id}/${job.id}.mp4`;

        const { error: uploadError } = await supabaseAdmin.storage
          .from("video-assets")
          .upload(storagePath, videoBuffer, { contentType: "video/mp4", upsert: true });

        if (uploadError) {
          console.error("Storage upload error:", uploadError);
        } else {
          await supabaseAdmin.from("video_jobs").update({
            status: "completed",
            completed_at: new Date().toISOString(),
            video_storage_path: storagePath,
            video_url: pollResult.videoUrl,
          }).eq("id", job.id);

          await supabaseAdmin.from("video_requests").update({
            status: "completed", output_url: storagePath,
          }).eq("id", (job as any).request_id);

          await supabaseAdmin.from("video_audit_log").insert({
            user_id: user.id, action: "generation_completed",
            request_id: (job as any).request_id,
            job_id: job.id,
            details: { provider, storage_path: storagePath },
          });

          return new Response(
            JSON.stringify({ status: "completed", storage_path: storagePath, job_id: job.id }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      } catch (dlError) {
        console.error("Video download error:", dlError);
      }
    }

    // Handle failed
    if (pollResult.status === "failed") {
      await supabaseAdmin.from("video_jobs").update({
        status: "failed",
        error_message: pollResult.failure || "Generation failed",
        failed_at: new Date().toISOString(),
      }).eq("id", job.id);

      await supabaseAdmin.from("video_requests").update({ status: "failed" })
        .eq("id", (job as any).request_id);

      await supabaseAdmin.from("video_audit_log").insert({
        user_id: user.id, action: "generation_failed",
        request_id: (job as any).request_id,
        job_id: job.id,
        details: { provider, failure: pollResult.failure },
      });
    }

    // Handle running
    if (pollResult.status === "running" && job.status !== "running") {
      await supabaseAdmin.from("video_jobs").update({
        status: "running", started_at: new Date().toISOString(),
      }).eq("id", job.id);

      await supabaseAdmin.from("video_requests").update({ status: "processing" })
        .eq("id", (job as any).request_id);
    }

    return new Response(
      JSON.stringify({
        status: pollResult.status,
        provider_status: pollResult.raw?.status || pollResult.status,
        progress: pollResult.progress || null,
        provider,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("video-poll error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to check video status" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
