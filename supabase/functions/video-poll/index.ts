import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { job_id } = await req.json();
    if (!job_id) {
      return new Response(JSON.stringify({ error: "job_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get job - verify ownership
    const { data: job, error: jobError } = await supabase
      .from("video_jobs")
      .select("*")
      .eq("id", job_id)
      .eq("user_id", user.id)
      .single();

    if (jobError || !job) {
      return new Response(JSON.stringify({ error: "Job not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // If already completed or failed, return current status
    if (job.status === "completed" || job.status === "failed") {
      return new Response(
        JSON.stringify({ status: job.status, job }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Poll Runway
    const RUNWAY_API_KEY = Deno.env.get("RUNWAY_API_KEY");
    if (!RUNWAY_API_KEY) throw new Error("RUNWAY_API_KEY not configured");

    const pollResponse = await fetch(
      `https://api.dev.runwayml.com/v1/tasks/${job.provider_task_id}`,
      {
        headers: {
          Authorization: `Bearer ${RUNWAY_API_KEY}`,
          "X-Runway-Version": "2024-11-06",
        },
      }
    );

    if (!pollResponse.ok) {
      console.error("Runway poll error:", pollResponse.status);
      return new Response(
        JSON.stringify({ status: job.status, message: "Polling failed, will retry" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const taskData = await pollResponse.json();
    let newStatus = job.status;

    if (taskData.status === "SUCCEEDED") {
      newStatus = "completed";

      // Download video and upload to storage
      const videoUrl = taskData.output?.[0];
      if (videoUrl) {
        try {
          const videoResponse = await fetch(videoUrl);
          const videoBlob = await videoResponse.blob();
          const videoBuffer = await videoBlob.arrayBuffer();

          const storagePath = `${user.id}/${job.video_request_id}/${job.id}.mp4`;

          const { error: uploadError } = await supabaseAdmin.storage
            .from("video-assets")
            .upload(storagePath, videoBuffer, {
              contentType: "video/mp4",
              upsert: true,
            });

          if (uploadError) {
            console.error("Storage upload error:", uploadError);
          } else {
            // Update job with storage path
            await supabase.from("video_jobs").update({
              status: "completed",
              completed_at: new Date().toISOString(),
              output_url: storagePath,
              provider_response: { task_status: taskData.status },
            }).eq("id", job.id);

            // Update request status
            await supabase.from("video_requests").update({
              status: "completed",
              output_url: storagePath,
            }).eq("id", job.video_request_id);

            // Audit log
            await supabase.from("video_audit_log").insert({
              user_id: user.id,
              action: "generation_completed",
              video_request_id: job.video_request_id,
              video_job_id: job.id,
              details: { provider: "runway", storage_path: storagePath },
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
    } else if (taskData.status === "FAILED" || taskData.status === "CANCELLED") {
      newStatus = "failed";

      await supabase.from("video_jobs").update({
        status: "failed",
        error_message: taskData.failure || "Generation failed",
        provider_response: taskData,
      }).eq("id", job.id);

      await supabase.from("video_requests").update({
        status: "failed",
      }).eq("id", job.video_request_id);

      await supabase.from("video_audit_log").insert({
        user_id: user.id,
        action: "generation_failed",
        video_request_id: job.video_request_id,
        video_job_id: job.id,
        details: { provider: "runway", failure: taskData.failure },
      });
    } else if (taskData.status === "RUNNING") {
      newStatus = "running";
      if (job.status !== "running") {
        await supabase.from("video_jobs").update({
          status: "running",
          started_at: new Date().toISOString(),
        }).eq("id", job.id);

        await supabase.from("video_requests").update({
          status: "processing",
        }).eq("id", job.video_request_id);
      }
    }

    return new Response(
      JSON.stringify({
        status: newStatus,
        provider_status: taskData.status,
        progress: taskData.progress || null,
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
